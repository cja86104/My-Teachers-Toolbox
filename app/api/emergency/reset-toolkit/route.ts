import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateWithClaude } from "@/lib/ai/anthropic";
import { handleAPIError, parseAIResponse } from "@/lib/api-utils";

const SYSTEM_PROMPT = `You are a classroom management expert helping teachers reset and refocus their classroom environment.

Your role is to provide:
1. Immediate strategies to regain classroom control
2. Procedures to rebuild routines
3. Activities to reset classroom culture
4. Scripts for addressing behavior issues
5. Plans for preventing future problems

Output format: Return ONLY valid JSON with this structure:
{
  "immediateActions": [
    {
      "action": "What to do right now",
      "script": "Exact words to say",
      "timing": "How long this takes"
    }
  ],
  "classroomResetPlan": {
    "day1": {
      "focus": "Main goal",
      "activities": ["Activity 1", "Activity 2"],
      "scripts": ["What to say about expectations"]
    },
    "day2": {
      "focus": "Main goal",
      "activities": ["Activity 1", "Activity 2"]
    },
    "day3": {
      "focus": "Main goal",
      "activities": ["Activity 1", "Activity 2"]
    }
  },
  "proceduresToReteach": [
    {
      "procedure": "Procedure name",
      "steps": ["Step 1", "Step 2"],
      "practiceActivity": "How to practice it"
    }
  ],
  "positiveReinforcement": {
    "individualStrategies": ["Strategy 1", "Strategy 2"],
    "wholeClassStrategies": ["Strategy 1", "Strategy 2"],
    "celebrationIdeas": ["Idea 1", "Idea 2"]
  },
  "consequenceSystem": {
    "minorBehaviors": "How to handle",
    "majorBehaviors": "How to handle",
    "documentation": "What to track"
  },
  "selfRegulationTools": ["Tool for students to use"],
  "parentCommunication": "Message template about classroom reset",
  "maintenancePlan": "How to keep improvements going"
}

Be POSITIVE and SOLUTION-FOCUSED. Help teachers feel empowered, not defeated.`;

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
      current_challenges,
      specific_behaviors,
      what_worked_before,
      classroom_setup,
    } = body;

    if (!current_challenges) {
      return NextResponse.json(
        { error: "Current challenges description is required" },
        { status: 400 },
      );
    }

    const userMessage = `Help me reset my classroom:

Grade Level: ${grade_level}
Current Challenges: ${current_challenges}
${specific_behaviors ? `Specific Behaviors: ${specific_behaviors}` : ""}
${what_worked_before ? `What Has Worked Before: ${what_worked_before}` : ""}
${classroom_setup ? `Classroom Setup: ${classroom_setup}` : ""}

Create a complete classroom reset plan.`;

    const response = await generateWithClaude(SYSTEM_PROMPT, userMessage, 4000);
    const toolkit = parseAIResponse(response.content);

    return NextResponse.json({
      toolkit,
      usage: response.usage,
    });
  } catch (error) {
    return handleAPIError(error);
  }
}
