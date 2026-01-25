import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateWithClaude } from "@/lib/ai/deepseek";

const REGENERATE_SYSTEM_PROMPT = `You are an expert elementary school curriculum designer. Your task is to regenerate lesson content while maintaining quality and standards alignment.

CRITICAL: You must respond with ONLY valid JSON. No markdown, no code blocks, no explanations before or after. Just the raw JSON object.`;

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
    const {
      subject_id,
      day_of_week,
      subject_name,
      duration_minutes,
      grade_level,
    } = body;

    const prompt = `Generate a detailed lesson plan for ${subject_name} on ${day_of_week} for Grade ${grade_level}.

**Duration:** ${duration_minutes} minutes

Create a complete, classroom-ready lesson with:
- Standards alignment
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

    console.log("Regenerating subject:", subject_name, "on", day_of_week);

    const response = await generateWithClaude(REGENERATE_SYSTEM_PROMPT, prompt, 4000);

    let subjectData;
    try {
      const textContent = response.content || "";
      let jsonText = textContent.trim();
      if (jsonText.startsWith("```json")) {
        jsonText = jsonText.replace(/^```json\n?/, "").replace(/\n?```$/, "");
      } else if (jsonText.startsWith("```")) {
        jsonText = jsonText.replace(/^```\n?/, "").replace(/\n?```$/, "");
      }
      subjectData = JSON.parse(jsonText);
    } catch (parseError) {
      console.error("Failed to parse:", parseError);
      return NextResponse.json(
        { error: "Failed to parse AI response" },
        { status: 500 },
      );
    }

    // Update subject lesson
    const { error } = await supabase
      .from("subject_lessons")
      .update({
        standards: subjectData.standards || null,
        objectives: subjectData.objectives || [],
        materials: subjectData.materials || [],
        lesson_flow: subjectData.lesson_flow || [],
        differentiation: subjectData.differentiation || null,
        assessment: subjectData.assessment || null,
        homework: subjectData.homework || null,
        notes: subjectData.notes || null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", subject_id);

    if (error) {
      console.error("Error updating subject:", error);
      return NextResponse.json({ error: "Failed to update" }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Regenerate subject error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
