import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { generateWithClaude } from "@/lib/ai/deepseek";
import {
  RUNSHEET_SYSTEM_PROMPT,
  buildRunsheetPrompt,
} from "@/lib/ai/prompts/runsheet-generation";
import { calculateCost } from "@/lib/utils/cost-calculator";
import { logApiUsage } from "@/lib/database/mutations";
import { requireActiveSubscription } from '@/lib/supabase/subscription'
import { parseRequestBody } from '@/lib/validation/request'

const POSTRequestSchema = z.object({
  daily_lesson_id: z.string().min(1).max(100),
})

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    const { data: body, response: invalid } = await parseRequestBody(
      request,
      POSTRequestSchema,
    );
    if (invalid) return invalid;
    const { daily_lesson_id } = body;

    const { data: dailyLesson } = await supabase
      .from("daily_lessons")
      .select(
        `
        *,
        bell_ringers (*),
        morning_circle_activities (*),
        closing_circle_activities (*),
        subject_lessons (*),
        brain_breaks (*),
        transition_activities (*),
        lesson_plans!inner (user_id, school_schedule)
      `,
      )
      .eq("id", daily_lesson_id)
      .single();

    if (!dailyLesson) {
      return NextResponse.json(
        { error: "Daily lesson not found" },
        { status: 404 },
      );
    }

    // Verify ownership — the lesson plan this daily_lesson belongs to must
    // belong to the authenticated user. Without this check any authenticated
    // user can feed another teacher's lesson data into the AI (IDOR + credit abuse).
    const lp = dailyLesson.lesson_plans as unknown as
      | { user_id: string; school_schedule: unknown }
      | { user_id: string; school_schedule: unknown }[];
    const lessonPlan = Array.isArray(lp) ? lp[0] : lp;
    if (lessonPlan?.user_id !== user.id) {
      return NextResponse.json(
        { error: "Not found" },
        { status: 404 },
      );
    }

    const schoolSchedule = (lessonPlan?.school_schedule as Record<string, string> | null) ?? {
      start_time: "08:00",
      end_time: "15:00",
      lunch_start: "11:30",
      lunch_end: "12:00",
      recess_start: "10:30",
      recess_end: "10:45",
    };

    const userPrompt = buildRunsheetPrompt(dailyLesson, schoolSchedule);

    const response = await generateWithClaude(
      RUNSHEET_SYSTEM_PROMPT,
      userPrompt,
      4000,
    );

    const costBreakdown = calculateCost({
      input_tokens: response.usage.input_tokens,
      output_tokens: response.usage.output_tokens,
      cache_creation_tokens: response.usage.cache_creation_input_tokens,
      cache_read_tokens: response.usage.cache_read_input_tokens,
    });

    await logApiUsage(
      user.id,
      "runsheet_generation",
      response.usage.input_tokens,
      response.usage.output_tokens,
      response.usage.cache_read_input_tokens || 0,
      response.usage.cache_creation_input_tokens || 0,
      costBreakdown.total_cost,
    );

    return NextResponse.json({
      success: true,
      runsheet: response.content,
    });
  } catch (error) {
    console.error("Error generating runsheet:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
