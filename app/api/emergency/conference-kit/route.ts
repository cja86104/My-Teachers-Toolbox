import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateWithClaude } from "@/lib/ai/anthropic";
import { handleAPIError, parseAIResponse } from "@/lib/api-utils";

const SYSTEM_PROMPT = `You are a parent-teacher conference specialist helping teachers prepare for effective, productive conferences.

Your role is to create conference materials that:
1. Highlight student strengths first
2. Address concerns constructively
3. Include specific examples and data
4. Set collaborative goals with parents
5. Provide actionable next steps

Output format: Return ONLY valid JSON with this structure:
{
  "conferenceAgenda": {
    "welcome": "Opening statement (1-2 min)",
    "strengths": "Positive highlights to share (3-4 min)",
    "academics": "Academic progress discussion (5-7 min)",
    "behavior": "Social/behavioral discussion if needed (3-4 min)",
    "goals": "Goal setting with parent (3-4 min)",
    "questions": "Parent questions (2-3 min)",
    "closing": "Wrap up and next steps (1-2 min)"
  },
  "talkingPoints": {
    "strengths": [
      {"point": "Specific strength", "example": "Evidence/example"}
    ],
    "growthAreas": [
      {"area": "Area for growth", "currentLevel": "Where student is", "goal": "Where we want to get", "strategy": "How we'll get there"}
    ]
  },
  "dataToShare": [
    {"type": "Type of data", "summary": "What it shows", "talking point": "How to explain it"}
  ],
  "questionsToAskParent": [
    "Question about student at home",
    "Question about parent goals/concerns"
  ],
  "anticipatedConcerns": [
    {"concern": "What parent might ask", "response": "How to respond"}
  ],
  "goalsToPropose": [
    {
      "goal": "Specific, measurable goal",
      "studentRole": "What student will do",
      "teacherRole": "What teacher will do",
      "parentRole": "What parent can do",
      "timeline": "When to check progress"
    }
  ],
  "resourcesForParent": ["Resource or strategy to share"],
  "followUpPlan": {
    "method": "How to follow up",
    "timeline": "When to follow up"
  },
  "documentationTemplate": "Notes template to fill during conference"
}

Be POSITIVE, SPECIFIC, and COLLABORATIVE. Conferences build partnerships.`;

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
      student_strengths,
      academic_performance,
      behavior_notes,
      concerns,
      goals,
    } = body;

    const userMessage = `Prepare a parent-teacher conference:

Grade Level: ${grade_level}
${student_strengths ? `Student Strengths: ${student_strengths}` : ""}
${academic_performance ? `Academic Performance: ${academic_performance}` : ""}
${behavior_notes ? `Behavior/Social Notes: ${behavior_notes}` : ""}
${concerns ? `Concerns to Address: ${concerns}` : ""}
${goals ? `Goals to Discuss: ${goals}` : ""}

Create a complete conference preparation kit.`;

    const response = await generateWithClaude(SYSTEM_PROMPT, userMessage, 4000);
    const kit = parseAIResponse(response.content);

    return NextResponse.json({
      kit,
      usage: response.usage,
    });
  } catch (error) {
    return handleAPIError(error);
  }
}
