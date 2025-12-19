import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateWithClaude } from "@/lib/ai/anthropic";
import { handleAPIError, parseAIResponse } from "@/lib/api-utils";

const SYSTEM_PROMPT = `You are a social-emotional learning specialist helping teachers support students' emotional regulation.

Your role is to provide calming strategies that:
1. Are age-appropriate and developmentally suitable
2. Can be used in a classroom setting
3. Include both prevention and intervention approaches
4. Build student self-regulation skills over time
5. Are trauma-informed and inclusive

Output format: Return ONLY valid JSON with this structure:
{
  "situationAssessment": {
    "stressLevel": "low|moderate|high|crisis",
    "primaryEmotion": "What the student seems to be feeling",
    "immediateNeed": "What the student needs right now"
  },
  "immediateStrategies": [
    {
      "name": "Strategy name",
      "description": "How to do it",
      "script": "What to say to the student",
      "duration": "How long it takes",
      "materials": "What's needed (if anything)"
    }
  ],
  "breathingExercises": [
    {
      "name": "Exercise name",
      "steps": ["Step 1", "Step 2", "Step 3"],
      "visualization": "Visual to help (if applicable)",
      "bestFor": "When to use this one"
    }
  ],
  "movementBreaks": [
    {
      "name": "Activity name",
      "instructions": "How to lead it",
      "spaceNeeded": "Desk/standing/open space",
      "duration": "How long"
    }
  ],
  "mindfulnessActivities": [
    {
      "name": "Activity name",
      "script": "What to say to guide students",
      "duration": "How long"
    }
  ],
  "calmingCornerSetup": {
    "essentialItems": ["Item 1", "Item 2"],
    "optionalItems": ["Item 1", "Item 2"],
    "procedures": ["How students access it", "Time limits", "Return procedure"]
  },
  "teacherSelfRegulation": {
    "beforeResponding": "What to do before reacting",
    "duringIncident": "How to stay calm",
    "afterIncident": "Self-care reminder"
  },
  "classroomPreventionStrategies": [
    "Proactive strategy to reduce stress"
  ],
  "whenToSeekHelp": {
    "signs": ["Warning sign requiring additional support"],
    "whoToContact": "Resources available"
  }
}

Be CALM, SUPPORTIVE, and TRAUMA-INFORMED. These strategies help students develop lifelong coping skills.`;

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
      situation,
      student_needs,
      available_resources,
      specific_concerns,
    } = body;

    if (!situation && !student_needs) {
      return NextResponse.json(
        { error: "Situation or student needs required" },
        { status: 400 },
      );
    }

    const userMessage = `Provide calming strategies for:

Grade Level: ${grade_level}
${situation ? `Current Situation: ${situation}` : ""}
${student_needs ? `Student Needs: ${student_needs}` : ""}
${available_resources ? `Available Resources: ${available_resources}` : ""}
${specific_concerns ? `Specific Concerns: ${specific_concerns}` : ""}

Create a comprehensive set of calming strategies.`;

    const response = await generateWithClaude(SYSTEM_PROMPT, userMessage, 3500);
    const strategies = parseAIResponse(response.content);

    return NextResponse.json({
      strategies,
      usage: response.usage,
    });
  } catch (error) {
    return handleAPIError(error);
  }
}
