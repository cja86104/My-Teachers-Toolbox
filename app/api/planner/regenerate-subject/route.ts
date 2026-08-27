export const maxDuration = 300

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { generateWithAI } from "@/lib/ai/deepseek";
import { recordAIUsage } from "@/lib/ai/usage";
import { toSSEResponse } from "@/lib/ai/sse";
import { getCurriculumContext } from "@/lib/database/curriculum";
import { requireActiveSubscription } from "@/lib/supabase/subscription";
import { parseRequestBody } from "@/lib/validation/request";
import { parseAndValidateAIResponse, JsonSchema } from "@/lib/validation/ai-response";
import { normalizeSubjectContent } from "@/lib/validation/subject-lesson";

const POSTRequestSchema = z.object({
  subject_id: z.string().min(1).max(100),
  day_of_week: z.string().max(100).optional(),
  subject_name: z.string().max(500).optional(),
  duration_minutes: z.number().finite().optional(),
  grade_level: z.string().max(100).optional(),
})

/**
 * The model's answer for one subject.
 *
 * Permissive on purpose: the jsonb fields are whatever the model produced, and
 * `normalizeSubjectContent` below is what turns them into the shape
 * POST /api/planner/update-subject accepts. This route previously did a bare
 * `JSON.parse` with no validation at all and wrote the result straight to the
 * database — which is why a regenerated subject could no longer be saved.
 */
const RegeneratedSubjectSchema = z
  .object({
    subject: z.string().optional(),
    duration_minutes: z.number().optional(),
    standards: JsonSchema.optional(),
    objectives: JsonSchema.optional(),
    materials: JsonSchema.optional(),
    lesson_flow: JsonSchema.optional(),
    differentiation: JsonSchema.optional(),
    assessment: JsonSchema.optional(),
    homework: JsonSchema.optional(),
    notes: JsonSchema.optional(),
  })
  .passthrough()

const REGENERATE_SYSTEM_PROMPT = `You are an expert elementary school curriculum designer. Your task is to regenerate lesson content while maintaining quality and standards alignment.

CRITICAL: You must respond with ONLY valid JSON. No markdown, no code blocks, no explanations before or after. Just the raw JSON object.

IMPORTANT: If the teacher has provided curriculum documents, pacing guides, or curriculum maps, you MUST use those as your PRIMARY source for standards, objectives, and content. The teacher's district curriculum takes priority over generic standards.`;

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const subscriptionBlock = await requireActiveSubscription(supabase, user.id);
    if (subscriptionBlock) return subscriptionBlock;

    const { data: body, response: invalid } = await parseRequestBody(
      request,
      POSTRequestSchema,
    );
    if (invalid) return invalid;
    const {
      subject_id,
      day_of_week,
      subject_name,
      duration_minutes,
      grade_level,
    } = body;

    // Verify ownership: subject_lessons → daily_lessons → lesson_plans.user_id
    // Without this check any authenticated user can overwrite another teacher's
    // subject lesson and burn AI credits against their account (IDOR).
    const { data: ownerCheck, error: ownerError } = await supabase
      .from("subject_lessons")
      .select("daily_lessons!inner(lesson_plans!inner(user_id))")
      .eq("id", subject_id)
      .single();

    if (ownerError || !ownerCheck) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const dl = ownerCheck.daily_lessons as unknown as
      | { lesson_plans: { user_id: string } | { user_id: string }[] }
      | { lesson_plans: { user_id: string } | { user_id: string }[] }[];
    const dlRow = Array.isArray(dl) ? dl[0] : dl;
    const lp = Array.isArray(dlRow?.lesson_plans) ? dlRow.lesson_plans[0] : dlRow?.lesson_plans;
    if ((lp as { user_id: string } | undefined)?.user_id !== user.id) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    // Fetch curriculum context for this user, grade, and subject
    let curriculumSection = "";
    try {
      const curriculumContext = await getCurriculumContext({
        userId: user.id,
        gradeLevel: grade_level,
        subject: subject_name,
        maxDocumentTextLength: 25000,
      });

      if (curriculumContext.stats.hasContent) {
        curriculumSection = `
${curriculumContext.promptText}

**USE THE CURRICULUM CONTEXT ABOVE** when generating this lesson. Prioritize standards and content from the teacher's uploaded documents.

`;
      }
    } catch (curriculumError) {
      console.error("Error fetching curriculum context:", curriculumError);
    }

    const prompt = `Generate a detailed lesson plan for ${subject_name} on ${day_of_week} for Grade ${grade_level}.

**Duration:** ${duration_minutes} minutes
${curriculumSection}
Create a complete, classroom-ready lesson with:
- Standards alignment ${curriculumSection ? "(USE STANDARDS FROM CURRICULUM CONTEXT ABOVE)" : ""}
- Clear learning objectives
- Materials list
- Detailed lesson flow (opening, mini-lesson, guided practice, independent practice, closing) with specific timing
- Differentiation for all levels
- Assessment strategy
- Homework assignment
- Teacher notes

Return ONLY valid JSON (no markdown):
{
  "subject": "${subject_name}",
  "duration_minutes": ${duration_minutes},
  "standards": ["..."],
  "objectives": ["..."],
  "materials": ["..."],
  "lesson_flow": [
    {
      "section": "Opening/Hook",
      "duration_minutes": X,
      "description": "...",
      "teacher_actions": "...",
      "student_actions": "...",
      "management_tips": "..."
    }
  ],
  "differentiation": {
    "below_grade_level": "...",
    "on_grade_level": "...",
    "above_grade_level": "...",
    "ell_support": "...",
    "special_needs": "..."
  },
  "assessment": "...",
  "homework": "...",
  "notes": "..."
}`;


    const response = await generateWithAI(REGENERATE_SYSTEM_PROMPT, prompt, 4000, undefined, { tier: 'pro', json: true });

    // Cost/usage audit trail. Recorded immediately after the call because
    // the OpenRouter bill is incurred here — a parse failure further down
    // does not make the spend disappear, and must not hide it from
    // api_usage. recordAIUsage never throws.
    await recordAIUsage({
      userId: user.id,
      actionType: "document_generation",
      usage: response.usage,
      model: response.model,
      route: "/api/planner/regenerate-subject",
    });

    // Was a hand-rolled fence-strip plus a bare JSON.parse. parseAndValidateAIResponse
    // does the same fence handling, validates, and answers a malformed response
    // with a retryable 502 rather than a 500 that reads like our bug.
    const { data: subjectData, response: aiInvalid } = parseAndValidateAIResponse(
      response.content || "",
      RegeneratedSubjectSchema,
      "planner/regenerate-subject",
    );
    if (aiInvalid) return aiInvalid;

    // Coerced into the shape POST /api/planner/update-subject accepts, so the
    // teacher can still edit and save what comes back. Only fields the model
    // actually returned are written — an omitted homework leaves hers alone
    // instead of blanking it.
    const content = normalizeSubjectContent(subjectData);

    if (Object.keys(content).length === 0) {
      return NextResponse.json(
        { error: "The AI returned no lesson content. Please try again." },
        { status: 502 },
      );
    }

    const { error } = await supabase
      .from("subject_lessons")
      .update({ ...content, updated_at: new Date().toISOString() })
      .eq("id", subject_id);

    if (error) {
      console.error("Error updating subject:", error);
      return NextResponse.json({ error: "Failed to update" }, { status: 500 });
    }

    return toSSEResponse(JSON.stringify({
      success: true,
      curriculum_used: curriculumSection.length > 0,
    }));
  } catch (error) {
    console.error("Regenerate subject error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
