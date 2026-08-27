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
import {
  normalizeSubjectContent,
  subjectKey,
} from "@/lib/validation/subject-lesson";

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

// Routines are optional and nullable. They were required strings, so a model
// that simply omitted `closing_routine` failed the whole day with a 502 even
// though every subject came back fine. Absent now means "leave what the
// teacher already had" rather than "throw the regeneration away".
const RegeneratedDaySchema = z
  .object({
    morning_routine: z.string().nullable().optional(),
    closing_routine: z.string().nullable().optional(),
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
    // Ordered by created_at to match app/(dashboard)/planner/[id]/page.tsx and
    // the edit page. Without an ORDER BY, Postgres is free to return any order
    // — and it does change, because an updated row moves in the heap. The
    // prompt below is built from this list, so an unstable order meant the
    // model was asked for the day's subjects in a different sequence on every
    // regeneration.
    const { data: existingSubjects } = await supabase
      .from("subject_lessons")
      .select("*")
      .eq("daily_lesson_id", day_id)
      .order("created_at", { ascending: true });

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

Generate detailed lesson plans for each subject listed above.

Return exactly ${existingSubjects.length} subject(s), in the same order, and set each
"subject" field to the subject name exactly as written above. Do not add,
drop, rename or reorder subjects.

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


    const response = await generateWithAI(REGENERATE_SYSTEM_PROMPT, prompt, 8000, undefined, { tier: 'pro', json: true });

    // Cost/usage audit trail. Recorded immediately after the call because
    // the OpenRouter bill is incurred here — a parse failure further down
    // does not make the spend disappear, and must not hide it from
    // api_usage. recordAIUsage never throws.
    await recordAIUsage({
      userId: user.id,
      actionType: "document_generation",
      usage: response.usage,
      model: response.model,
      route: "/api/planner/regenerate-day",
    });

    const { data: dayData, response: aiInvalid } = parseAndValidateAIResponse(
      response.content || "",
      RegeneratedDaySchema,
      "planner/regenerate-day",
    );
    if (aiInvalid) return aiInvalid;

    // Only the routines the model actually returned. Writing `undefined` here
    // would blank a routine the teacher wrote whenever the model left it out.
    const dayUpdate: {
      morning_routine?: string;
      closing_routine?: string;
      updated_at: string;
    } = { updated_at: new Date().toISOString() };
    if (typeof dayData.morning_routine === "string" && dayData.morning_routine.trim()) {
      dayUpdate.morning_routine = dayData.morning_routine;
    }
    if (typeof dayData.closing_routine === "string" && dayData.closing_routine.trim()) {
      dayUpdate.closing_routine = dayData.closing_routine;
    }

    await supabase.from("daily_lessons").update(dayUpdate).eq("id", day_id);

    // ── Match by subject name, never by array position ────────────────────
    // This loop used to pair dayData.subjects[i] with existingSubjects[i]. The
    // schema parses `subject` off every returned item and the code ignored it,
    // so a model that answered Reading-before-Math wrote Reading's lesson into
    // the Math row — and the heading stayed "Math", because the name is never
    // written back. That is the "all over the place" symptom.
    //
    // Names are matched case- and whitespace-insensitively. Each stored row is
    // claimed at most once, so two returned subjects with the same name cannot
    // both overwrite it.
    const unclaimed = new Map<string, { id: string; subject: string }>();
    for (const row of existingSubjects) {
      const key = subjectKey(row.subject);
      if (!unclaimed.has(key)) unclaimed.set(key, { id: row.id, subject: row.subject });
    }

    const updated: string[] = [];

    for (const returned of dayData.subjects) {
      const match = unclaimed.get(subjectKey(returned.subject));
      if (!match) continue;
      unclaimed.delete(subjectKey(returned.subject));

      // Coerced into the shape POST /api/planner/update-subject accepts, so a
      // regenerated lesson can still be edited and saved. Only fields the model
      // actually returned are written — an omitted homework leaves the
      // teacher's homework alone instead of blanking it.
      const content = normalizeSubjectContent(returned);
      const { error: updateError } = await supabase
        .from("subject_lessons")
        .update({ ...content, updated_at: new Date().toISOString() })
        .eq("id", match.id);

      if (updateError) {
        console.error(
          `[planner/regenerate-day] failed to update ${match.subject}:`,
          updateError.message,
        );
        continue;
      }

      updated.push(match.subject);
    }

    // Anything still unclaimed was not regenerated. Reported rather than
    // silently left stale, so the teacher knows which subjects to retry.
    const skipped = [...unclaimed.values()].map((row) => row.subject);
    if (skipped.length > 0) {
      console.warn(
        `[planner/regenerate-day] model did not return: ${skipped.join(", ")}`,
      );
    }

    return toSSEResponse(JSON.stringify({
      success: true,
      curriculum_used: curriculumSection.length > 0,
      updated,
      skipped,
    }));
  } catch (error) {
    console.error("Regenerate day error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
