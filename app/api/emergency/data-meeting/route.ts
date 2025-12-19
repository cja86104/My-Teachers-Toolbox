import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateWithClaude } from "@/lib/ai/anthropic";
import { handleAPIError, parseAIResponse } from "@/lib/api-utils";

const SYSTEM_PROMPT = `You are a data-driven instruction specialist helping teachers prepare for and lead effective data meetings.

Your role is to help teachers:
1. Analyze student performance data meaningfully
2. Identify patterns and trends
3. Create action plans based on data
4. Prepare talking points for data meetings
5. Set realistic, measurable goals

Output format: Return ONLY valid JSON with this structure:
{
  "dataSummary": {
    "assessmentName": "Name of assessment",
    "dateAdministered": "When given",
    "classOverview": "Overall class performance summary",
    "classAverage": "If applicable",
    "proficiencyRate": "Percentage meeting standard"
  },
  "strengthsIdentified": [
    {
      "area": "What students did well",
      "evidence": "Data supporting this",
      "celebration": "How to acknowledge this"
    }
  ],
  "areasForGrowth": [
    {
      "area": "What needs improvement",
      "evidence": "Data supporting this",
      "rootCause": "Possible reasons why",
      "priority": "high|medium|low"
    }
  ],
  "studentGroupings": {
    "intensive": {
      "description": "Students needing significant support",
      "count": "Number of students",
      "interventionNeeded": "Type of support"
    },
    "strategic": {
      "description": "Students needing some support",
      "count": "Number of students",
      "interventionNeeded": "Type of support"
    },
    "benchmark": {
      "description": "Students meeting expectations",
      "count": "Number of students",
      "enrichment": "How to extend learning"
    }
  },
  "actionPlan": [
    {
      "action": "Specific instructional change",
      "timeline": "When to implement",
      "resources": "What's needed",
      "successMeasure": "How we'll know it worked"
    }
  ],
  "discussionQuestions": ["Question to raise in data meeting"],
  "talkingPoints": ["Key point to make in meeting"],
  "nextSteps": ["Immediate action item"],
  "followUpDate": "When to reassess"
}

Be SPECIFIC and ACTIONABLE. Help teachers turn data into meaningful instruction changes.`;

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
      assessment_name,
      class_results,
      concerns,
      meeting_focus,
    } = body;

    if (!assessment_name && !class_results) {
      return NextResponse.json(
        { error: "Assessment name or class results required" },
        { status: 400 },
      );
    }

    const userMessage = `Help me prepare for a data meeting:

Grade Level: ${grade_level}
Subject: ${subject || "General"}
Assessment: ${assessment_name || "Recent assessment"}
${class_results ? `Results/Data: ${class_results}` : ""}
${concerns ? `My Concerns: ${concerns}` : ""}
${meeting_focus ? `Meeting Focus: ${meeting_focus}` : ""}

Create a comprehensive data meeting preparation guide.`;

    const response = await generateWithClaude(SYSTEM_PROMPT, userMessage, 3500);
    const prep = parseAIResponse(response.content);

    return NextResponse.json({
      prep,
      usage: response.usage,
    });
  } catch (error) {
    return handleAPIError(error);
  }
}
