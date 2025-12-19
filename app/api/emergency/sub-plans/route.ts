import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateWithClaude } from "@/lib/ai/anthropic";
import { handleAPIError, parseAIResponse } from "@/lib/api-utils";

const SYSTEM_PROMPT = `You are an expert substitute teacher plan creator for elementary classrooms.

Your role is to create DETAILED, ACTIONABLE substitute teacher plans that allow any substitute to successfully run a classroom without additional guidance.

Your plans must include:
1. Morning Routine - detailed step-by-step for first 30 minutes
2. Lesson Plans - for each subject with objectives, instructions, materials, timing, and assessment
3. Transitions - tips for moving between activities
4. Afternoon Routine - detailed end-of-day procedures
5. Sub Tips - helpful information about the grade level

Output format: Return ONLY valid JSON with this structure:
{
  "morningRoutine": "detailed text",
  "lessonPlans": [
    {
      "subject": "subject name",
      "objective": "what students will learn/do",
      "instructions": "step by step detailed instructions",
      "materials": "list of materials",
      "duration": "time needed",
      "assessment": "how to know students completed it"
    }
  ],
  "transitions": "tips for moving between activities",
  "afternoonRoutine": "detailed text",
  "subTips": "helpful information for the substitute"
}

Be SPECIFIC and PRACTICAL. Include actual activities, real time estimates, and concrete instructions.`;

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
    const { grade_level, subjects, notes } = body;

    if (!subjects) {
      return NextResponse.json(
        { error: "Subjects are required" },
        { status: 400 },
      );
    }

    const userMessage = `Create substitute teacher plans for:

Grade Level: ${grade_level}
Subjects to Cover: ${subjects}
${notes ? `Additional Context: ${notes}` : ""}

Generate complete, ready-to-use plans.`;

    const response = await generateWithClaude(SYSTEM_PROMPT, userMessage, 4000);
    const plans = parseAIResponse(response.content);

    return NextResponse.json({
      plans,
      usage: response.usage,
    });
  } catch (error) {
    return handleAPIError(error);
  }
}
