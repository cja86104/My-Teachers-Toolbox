import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateWithClaude } from "@/lib/ai/anthropic";
import { handleAPIError, parseAIResponse } from "@/lib/api-utils";

const SYSTEM_PROMPT = `You are an assessment design expert helping teachers create clear, fair, and useful rubrics.

Your role is to create rubrics that:
1. Have clear, specific criteria students can understand
2. Include multiple performance levels with distinct descriptions
3. Align to learning objectives and standards
4. Are easy for teachers to use when grading
5. Provide meaningful feedback to students

Output format: Return ONLY valid JSON with this structure:
{
  "rubricTitle": "Name of the rubric",
  "assignmentType": "Type of assignment this assesses",
  "totalPoints": "Maximum points possible",
  "criteria": [
    {
      "name": "Criterion name (e.g., 'Content')",
      "weight": "Percentage or points",
      "levels": [
        {
          "level": 4,
          "label": "Exceeds Expectations",
          "points": "Points for this level",
          "description": "Specific, observable criteria for this level"
        },
        {
          "level": 3,
          "label": "Meets Expectations",
          "points": "Points for this level",
          "description": "Specific, observable criteria for this level"
        },
        {
          "level": 2,
          "label": "Approaching Expectations",
          "points": "Points for this level",
          "description": "Specific, observable criteria for this level"
        },
        {
          "level": 1,
          "label": "Below Expectations",
          "points": "Points for this level",
          "description": "Specific, observable criteria for this level"
        }
      ]
    }
  ],
  "studentFriendlyVersion": {
    "iCanStatements": ["I can statement 1", "I can statement 2"],
    "successCriteria": ["What success looks like 1", "What success looks like 2"]
  },
  "gradingTips": ["Tip for consistent grading"],
  "commonMistakes": ["What to watch for that indicates lower performance"]
}

Be SPECIFIC and AGE-APPROPRIATE. Descriptions should be clear enough that different graders would score similarly.`;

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
      grade_level,
      subject,
      assignment_type,
      learning_objectives,
      standards,
      point_scale,
    } = body;

    if (!assignment_type) {
      return NextResponse.json(
        { error: "Assignment type is required" },
        { status: 400 },
      );
    }

    const userMessage = `Create a rubric for:

Grade Level: ${grade_level}
Subject: ${subject || "General"}
Assignment Type: ${assignment_type}
${learning_objectives ? `Learning Objectives: ${learning_objectives}` : ""}
${standards ? `Standards Addressed: ${standards}` : ""}
${point_scale ? `Point Scale: ${point_scale}` : "Use 4-point scale"}

Create a complete, teacher-ready rubric.`;

    const response = await generateWithClaude(SYSTEM_PROMPT, userMessage, 3500);
    const rubric = parseAIResponse(response.content);

    return NextResponse.json({
      rubric,
      usage: response.usage,
    });
  } catch (error) {
    return handleAPIError(error);
  }
}
