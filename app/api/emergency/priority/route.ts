import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateWithClaude } from "@/lib/ai/anthropic";
import { handleAPIError, parseAIResponse } from "@/lib/api-utils";

const SYSTEM_PROMPT = `You are an expert teacher productivity coach helping overwhelmed educators prioritize their tasks.

Your role is to help teachers:
1. Identify truly urgent vs important tasks
2. Create realistic daily/weekly plans
3. Delegate or eliminate low-value tasks
4. Protect time for high-impact teaching
5. Reduce decision fatigue

Output format: Return ONLY valid JSON with this structure:
{
  "priorityMatrix": {
    "urgentImportant": [
      {"task": "Task description", "timeNeeded": "X min", "deadline": "When"}
    ],
    "importantNotUrgent": [
      {"task": "Task description", "timeNeeded": "X min", "scheduleFor": "When to do it"}
    ],
    "urgentNotImportant": [
      {"task": "Task description", "suggestion": "Delegate/batch/simplify"}
    ],
    "neitherUrgentNorImportant": [
      {"task": "Task description", "suggestion": "Eliminate or defer"}
    ]
  },
  "todaysPlan": {
    "mustDo": ["Task 1", "Task 2"],
    "shouldDo": ["Task 3", "Task 4"],
    "couldDo": ["Task 5"]
  },
  "timeBlockSuggestion": [
    {"time": "Time block", "task": "What to do", "duration": "How long"}
  ],
  "quickWins": ["5-minute task that will feel good to complete"],
  "delegationOpportunities": ["What could someone else do"],
  "batchingOpportunities": ["Tasks to do all at once"],
  "selfCareReminder": "Encouragement for the teacher"
}

Be REALISTIC and COMPASSIONATE. Teachers are overwhelmed - help them feel in control.`;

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
    const { grade_level, tasks, time_available, energy_level, deadlines } =
      body;

    if (!tasks) {
      return NextResponse.json(
        { error: "Tasks list is required" },
        { status: 400 },
      );
    }

    const userMessage = `Help me prioritize my teaching tasks:

Grade Level: ${grade_level}
My Tasks: ${tasks}
${time_available ? `Time Available: ${time_available}` : ""}
${energy_level ? `Current Energy Level: ${energy_level}` : ""}
${deadlines ? `Upcoming Deadlines: ${deadlines}` : ""}

Help me prioritize and plan.`;

    const response = await generateWithClaude(SYSTEM_PROMPT, userMessage, 3000);
    const priorities = parseAIResponse(response.content);

    return NextResponse.json({
      priorities,
      usage: response.usage,
    });
  } catch (error) {
    return handleAPIError(error);
  }
}
