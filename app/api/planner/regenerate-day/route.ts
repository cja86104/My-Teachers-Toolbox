import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateWithClaude } from "@/lib/ai/deepseek";
import { getCurriculumContext } from "@/lib/database/curriculum";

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

    const body = await request.json();
    const { day_id, day_of_week, date, grade_level } = body;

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
        console.log(
          `Curriculum context loaded for regenerate: ${curriculumContext.stats.totalMaps} maps, ${curriculumContext.stats.totalDocuments} documents`
        );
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

    console.log("Regenerating day:", day_of_week);
    console.log("Curriculum context included:", curriculumSection.length > 0);

    const response = await generateWithClaude(REGENERATE_SYSTEM_PROMPT, prompt, 8000);

    let dayData;
    try {
      const textContent = response.content || "";
      let jsonText = textContent.trim();
      if (jsonText.startsWith("```json")) {
        jsonText = jsonText.replace(/^```json\n?/, "").replace(/\n?```$/, "");
      } else if (jsonText.startsWith("```")) {
        jsonText = jsonText.replace(/^```\n?/, "").replace(/\n?```$/, "");
      }
      dayData = JSON.parse(jsonText);
    } catch (parseError) {
      console.error("Failed to parse:", parseError);
      return NextResponse.json(
        { error: "Failed to parse AI response" },
        { status: 500 },
      );
    }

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

    return NextResponse.json({ 
      success: true,
      curriculum_used: curriculumSection.length > 0,
    });
  } catch (error) {
    console.error("Regenerate day error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
