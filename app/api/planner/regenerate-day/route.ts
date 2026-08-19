export const maxDuration = 120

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

const POSTRequestSchema = z.object({
  day_id: z.string().min(1).max(100),
  day_of_week: z.string().max(100).optional(),
  date: z.string().max(100).optional(),
  grade_level: z.string().max(100).optional(),
})

// Shape returned by the regenerate-day prompt (see prompt below for the
// template). All subject fields are .optional() because the downstream
// DB writes all use `|| null` / `|| []` fallbacks, but we still validate
// the type when the field IS present so we never push e.g. a string
// into a column that expects an array.
const SubjectRegenerationSchema = z
  .object({
    subject: z.string().optional(),
    duration_minutes: z.number().optional(),
    standards: z.array(z.string()).nullable().optional(),
    objectives: z.array(z.string()).optional(),
    materials: z.array(z.string()).optional(),
    lesson_flow: z.array(JsonSchema).optional(),
    differentiation: JsonSchema.optional(),
    assessment: z.string().nullable().optional(),
    homework: z.string().nullable().optional(),
    notes: z.string().nullable().optional(),
  })
  .passthrough()

const RegeneratedDaySchema = z
  .object({
    morning_routine: z.string(),
    closing_routine: z.string(),
    subjects: z.array(SubjectRegenerationSchema),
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
    const { day_id, day_of_week, date, grade_level } = body;

    // Verify ownership and fetch subjects in one query.
    // daily_lessons → lesson_plans!inner(user_id) ensures the row belongs to
    // the authenticated user before any read or write proceeds (IDOR guard).
    const { data: dailyLessonOwner, error: ownerError } = await supabase
      .from("daily_lessons")
      .select("id, lesson_plans!inner(user_id)")
      .eq("id", day_id)
      .single();

    if (ownerError || !dailyLessonOwner) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const ownerLp = dailyLessonOwner.lesson_plans as unknown as
      | { user_id: string }
      | { user_id: string }[];
    const ownerUserId = Array.isArray(ownerLp) ? ownerLp[0]?.user_id : ownerLp?.user_id;
    if (ownerUserId !== user.id) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    // Get existing subjects for this day
    const { data: existingSubjects } = await supabase
      .from("subject_lessons")
      .select("*")
      .eq("daily_lesson_id", day_id);

    if (!existingSubjects || existingSubjects.length === 0) {
      return NextResponse.json({ error: "No subjects found" }, { status: 400 });
    }

    // Fetch curriculum context for this user and grade
    let curriculumSection = "";
    try {
      const curriculumContext = await getCurriculumContext({
        userId: user.id,
        gradeLevel: grade_level,
        maxDocumentTextLength: 30000,
      });

      if (curriculumContext.stats.hasContent) {
        curriculumSection = `
${curriculumContext.promptText}

**USE THE CURRICULUM CONTEXT ABOVE** when regenerating this lesson. Prioritize standards and content from the teacher's uploaded documents.

`;
      }
    } catch (curriculumError) {
      console.error("Error fetching curriculum context:", curriculumError);
    }

    // Build prompt for single day
    const subjectsText = existingSubjects
      .map((s) => `- ${s.subject} (${s.duration_minutes} minutes)`)
      .join("\n");

    const prompt = `Generate a complete lesson plan for ${day_of_week} for Grade ${grade_level}.

**Date:** ${date}
${curriculumSection}
**Subjects to teach:**
${subjectsText}

Generate detailed lesson plans for each subject with the exact same JSON structure as before.

Return ONLY valid JSON (no markdown):
{
  "morning_routine": "...",
  "subjects": [
    {
      "subject": "Math",
      "duration_minutes": 60,
      "standards": ["..."],
      "objectives": ["..."],
      "materials": ["..."],
      "lesson_flow": [...],
      "differentiation": {...},
      "assessment": "...",
      "homework": "...",
      "notes": "..."
    }
  ],
  "closing_routine": "..."
}`;


    const response = await generateWithAI(REGENERATE_SYSTEM_PROMPT, prompt, 8000);

    // Cost/usage audit trail. Recorded immediately after the call because
    // the OpenRouter bill is incurred here — a parse failure further down
    // does not make the spend disappear, and must not hide it from
    // api_usage. recordAIUsage never throws.
    await recordAIUsage({
      userId: user.id,
      actionType: "document_generation",
      usage: response.usage,
      route: "/api/planner/regenerate-day",
    });

    const { data: dayData, response: aiInvalid } = parseAndValidateAIResponse(
      response.content || "",
      RegeneratedDaySchema,
      "planner/regenerate-day",
    );
    if (aiInvalid) return aiInvalid;

    // Update daily lesson
    await supabase
      .from("daily_lessons")
      .update({
        morning_routine: dayData.morning_routine,
        closing_routine: dayData.closing_routine,
        updated_at: new Date().toISOString(),
      })
      .eq("id", day_id);

    // Update each subject
    for (let i = 0; i < existingSubjects.length; i++) {
      const existingSubject = existingSubjects[i];
      const newSubject = dayData.subjects[i];

      if (newSubject) {
        await supabase
          .from("subject_lessons")
          .update({
            standards: newSubject.standards || null,
            objectives: newSubject.objectives || [],
            materials: newSubject.materials || [],
            lesson_flow: newSubject.lesson_flow || [],
            differentiation: newSubject.differentiation || null,
            assessment: newSubject.assessment || null,
            homework: newSubject.homework || null,
            notes: newSubject.notes || null,
            updated_at: new Date().toISOString(),
          })
          .eq("id", existingSubject.id);
      }
    }

    return toSSEResponse(JSON.stringify({
      success: true,
      curriculum_used: curriculumSection.length > 0,
    }));
  } catch (error) {
    console.error("Regenerate day error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
