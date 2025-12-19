import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateWithClaude } from "@/lib/ai/anthropic";
import { handleAPIError, parseAIResponse } from "@/lib/api-utils";

const SYSTEM_PROMPT = `You are an expert curriculum pacing specialist for elementary education.

Your role is to create detailed pacing guides that help teachers:
1. Map out curriculum over available time
2. Identify key standards and priorities
3. Build in assessment checkpoints
4. Allow flexibility for reteaching
5. Align with school calendars and testing windows

Output format: Return ONLY valid JSON with this structure:
{
  "pacingOverview": {
    "subject": "Subject area",
    "unit": "Unit/topic name",
    "totalDays": "Number of instructional days",
    "startDate": "When to begin",
    "endDate": "Target completion"
  },
  "weekByWeek": [
    {
      "week": 1,
      "dates": "Date range",
      "focus": "Main topic/standard",
      "lessons": ["Lesson 1", "Lesson 2"],
      "assessment": "How to check understanding",
      "materials": ["Material 1", "Material 2"],
      "flexDay": "Built-in catch-up day if needed"
    }
  ],
  "keyStandards": [
    {
      "standard": "Standard code/name",
      "priority": "essential|important|supplemental",
      "daysNeeded": "Estimated days"
    }
  ],
  "assessmentSchedule": [
    {
      "type": "formative|summative",
      "timing": "When",
      "purpose": "What it measures"
    }
  ],
  "differentiationNotes": {
    "struggling": "Accommodations for below-level",
    "advanced": "Extensions for above-level"
  },
  "contingencyPlan": "What to do if behind schedule"
}

Be REALISTIC about timing. Include buffer days for the unexpected.`;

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
      unit,
      start_date,
      end_date,
      standards,
      constraints,
    } = body;

    if (!subject) {
      return NextResponse.json(
        { error: "Subject is required" },
        { status: 400 },
      );
    }

    const userMessage = `Create a pacing guide for:

Grade Level: ${grade_level}
Subject: ${subject}
${unit ? `Unit/Topic: ${unit}` : ""}
${start_date ? `Start Date: ${start_date}` : ""}
${end_date ? `End Date: ${end_date}` : ""}
${standards ? `Standards to Cover: ${standards}` : ""}
${constraints ? `Constraints/Notes: ${constraints}` : ""}

Generate a detailed, realistic pacing guide.`;

    const response = await generateWithClaude(SYSTEM_PROMPT, userMessage, 4000);
    const guide = parseAIResponse(response.content);

    return NextResponse.json({
      guide,
      usage: response.usage,
    });
  } catch (error) {
    return handleAPIError(error);
  }
}
