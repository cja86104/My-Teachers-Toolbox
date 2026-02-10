import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateWithClaude } from "@/lib/ai/deepseek";
import { buildWeekPlannerPrompt } from "@/lib/ai/prompts/week-planner";
import { getCurriculumContext } from "@/lib/database/curriculum";

const WEEK_PLANNER_SYSTEM_PROMPT = `You are an expert elementary school curriculum designer and lesson planner. Your task is to create detailed, standards-aligned, and engaging weekly lesson plans.

CRITICAL: You must respond with ONLY valid JSON. No markdown, no code blocks, no explanations before or after. Just the raw JSON object.

Your lesson plans should:
- Be developmentally appropriate for the specified grade level
- Include clear learning objectives aligned to standards
- Provide detailed lesson flows with timing
- Include differentiation strategies for diverse learners
- Suggest meaningful assessments
- List all required materials
- Be practical and immediately usable by teachers

IMPORTANT: If the teacher has provided curriculum documents, pacing guides, or curriculum maps, you MUST use those as your PRIMARY source for standards, objectives, and content sequencing. The teacher's district curriculum takes priority over generic standards.`;

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { week_start_date, grade_level, days } = body;

    if (!week_start_date || !grade_level || !days || !Array.isArray(days)) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    // Validate that at least one day has subjects
    const hasSubjects = days.some(
      (day) => day.subjects && day.subjects.length > 0,
    );
    if (!hasSubjects) {
      return NextResponse.json(
        { error: "At least one day must have subjects" },
        { status: 400 },
      );
    }

    // Get user profile
    const { data: profile } = await supabase
      .from("profiles")
      .select("subscription_status")
      .eq("id", user.id)
      .single();

    const subscriptionStatus = profile?.subscription_status || "free";
    const isAdmin = subscriptionStatus === "admin";
    const isPaid =
      subscriptionStatus === "paid" || subscriptionStatus === "premium";
    const isFree = subscriptionStatus === "free";

    // Check rate limits (skip for admin)
    if (!isAdmin) {
      const { count } = await supabase
        .from("lesson_plans")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id)
        .gte(
          "created_at",
          new Date(
            new Date().getFullYear(),
            new Date().getMonth(),
            1,
          ).toISOString(),
        );

      if (isFree && (count || 0) >= 2) {
        return NextResponse.json(
          {
            error:
              "Free tier limit reached (2 plans per month). Upgrade to create unlimited plans!",
          },
          { status: 403 },
        );
      }

      if (isPaid && (count || 0) >= 50) {
        return NextResponse.json(
          {
            error:
              "Monthly plan limit reached (50 plans). Contact support for enterprise pricing.",
          },
          { status: 403 },
        );
      }
    }

    // Extract unique subjects from the days for filtering curriculum
    const uniqueSubjects = new Set<string>();
    days.forEach((day: { subjects?: Array<{ name: string }> }) => {
      if (day.subjects) {
        day.subjects.forEach((subject) => {
          if (subject.name) {
            uniqueSubjects.add(subject.name);
          }
        });
      }
    });

    // Fetch curriculum context for this user, grade, and subjects
    console.log("Fetching curriculum context for user...");
    let curriculumPromptText = "";
    
    try {
      // Fetch curriculum for the grade level (subjects will vary, so we get all for the grade)
      const curriculumContext = await getCurriculumContext({
        userId: user.id,
        gradeLevel: grade_level,
        maxDocumentTextLength: 40000, // Limit to avoid token overflow
      });

      if (curriculumContext.stats.hasContent) {
        curriculumPromptText = curriculumContext.promptText;
        console.log(
          `Curriculum context loaded: ${curriculumContext.stats.totalMaps} maps, ${curriculumContext.stats.totalDocuments} documents, ${curriculumContext.stats.totalStandards} standards`
        );
      } else {
        console.log("No curriculum context found for user");
      }
    } catch (curriculumError) {
      console.error("Error fetching curriculum context:", curriculumError);
      // Continue without curriculum context - don't fail the whole request
    }

    const prompt = buildWeekPlannerPrompt({
      grade_level,
      week_start_date,
      days,
      curriculumContext: curriculumPromptText,
    });

    console.log("Generating lesson plan with Claude API...");
    console.log(
      "Days with subjects:",
      days.filter((d: { subjects?: unknown[] }) => d.subjects && d.subjects.length > 0).length,
    );
    console.log("Curriculum context included:", curriculumPromptText.length > 0);

    const response = await generateWithClaude(WEEK_PLANNER_SYSTEM_PROMPT, prompt, 25000);

    console.log("Claude API response received:", {
      inputTokens: response.usage.input_tokens,
      outputTokens: response.usage.output_tokens,
      cacheTokens: response.usage.cache_read_input_tokens,
    });

    let lessonPlanData;
    try {
      const textContent = response.content || "";

      console.log(
        "Raw Claude response (first 1000 chars):",
        textContent.substring(0, 1000),
      );

      let jsonText = textContent.trim();
      if (jsonText.startsWith("```json")) {
        jsonText = jsonText.replace(/^```json\n?/, "").replace(/\n?```$/, "");
      } else if (jsonText.startsWith("```")) {
        jsonText = jsonText.replace(/^```\n?/, "").replace(/\n?```$/, "");
      }

      lessonPlanData = JSON.parse(jsonText);
      console.log(
        "Successfully parsed JSON. Days count:",
        lessonPlanData.days?.length,
      );
    } catch (parseError) {
      console.error("Failed to parse Claude response:", parseError);
      return NextResponse.json(
        { error: "Failed to parse AI response" },
        { status: 500 },
      );
    }

    console.log("Parsed lesson plan data, saving to database...");

    const { data: lessonPlan, error: lessonPlanError } = await supabase
      .from("lesson_plans")
      .insert({
        user_id: user.id,
        week_start_date,
        grade_level,
        status: "draft",
      })
      .select()
      .single();

    if (lessonPlanError) {
      console.error("Error creating lesson plan:", lessonPlanError);
      return NextResponse.json(
        { error: "Failed to save lesson plan" },
        { status: 500 },
      );
    }

    const dailyLessonsPromises = lessonPlanData.days.map((day: { day_of_week: string; date: string; morning_routine?: string; closing_routine?: string }) =>
      supabase
        .from("daily_lessons")
        .insert({
          lesson_plan_id: lessonPlan.id,
          day_of_week: day.day_of_week,
          date: day.date,
          morning_routine: day.morning_routine || null,
          closing_routine: day.closing_routine || null,
        })
        .select()
        .single(),
    );

    const dailyLessonsResults = await Promise.all(dailyLessonsPromises);

    const dailyError = dailyLessonsResults.find((r) => r.error);
    if (dailyError) {
      console.error("Error creating daily lessons:", dailyError.error);
      await supabase.from("lesson_plans").delete().eq("id", lessonPlan.id);
      return NextResponse.json(
        { error: "Failed to save daily lessons" },
        { status: 500 },
      );
    }

    const dailyLessons = dailyLessonsResults.map((r) => r.data!);

    const subjectLessonsPromises: Promise<unknown>[] = [];

    console.log("Days in response:", lessonPlanData.days.length);
    lessonPlanData.days.forEach((day: { day_of_week: string; subjects?: Array<{ subject: string; duration_minutes: number; standards?: string[]; objectives?: string[]; materials?: string[]; lesson_flow?: unknown[]; differentiation?: unknown; assessment?: string; homework?: string; notes?: string }> }, dayIndex: number) => {
      console.log(
        `Day ${dayIndex} (${day.day_of_week}): ${day.subjects?.length || 0} subjects`,
      );

      if (day.subjects && Array.isArray(day.subjects)) {
        day.subjects.forEach((subject) => {
          subjectLessonsPromises.push(
            Promise.resolve(supabase.from("subject_lessons").insert({
              daily_lesson_id: dailyLessons[dayIndex].id,
              subject: subject.subject,
              duration_minutes: subject.duration_minutes,
              standards: subject.standards || null,
              objectives: subject.objectives || [],
              materials: subject.materials || [],
              lesson_flow: subject.lesson_flow || [],
              differentiation: subject.differentiation || null,
              assessment: subject.assessment || null,
              homework: subject.homework || null,
              notes: subject.notes || null,
            })),
          );
        });
      }
    });

    console.log(
      "Total subject lessons to save:",
      subjectLessonsPromises.length,
    );

    if (subjectLessonsPromises.length > 0) {
      const subjectResults = await Promise.all(subjectLessonsPromises);
      const subjectError = subjectResults.find((r: unknown) => (r as { error?: unknown }).error);
      if (subjectError) {
        console.error("Error saving subject lessons:", (subjectError as { error: unknown }).error);
      }
    } else {
      console.warn("WARNING: No subject lessons to save!");
    }

    console.log("Lesson plan saved successfully:", lessonPlan.id);

    return NextResponse.json({
      success: true,
      lesson_plan_id: lessonPlan.id,
      curriculum_used: curriculumPromptText.length > 0,
      usage: response.usage,
    });
  } catch (error) {
    console.error("Generation error:", error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 },
    );
  }
}
