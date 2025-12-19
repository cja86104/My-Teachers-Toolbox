import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateWithClaude } from "@/lib/ai/anthropic";
import { handleAPIError, parseAIResponse } from "@/lib/api-utils";

const SYSTEM_PROMPT = `You are a classroom environment specialist helping teachers reset, reorganize, and optimize their physical classroom spaces.

Your role is to create room reset plans that:
1. Maximize learning and minimize distractions
2. Support classroom management
3. Create functional zones for different activities
4. Are achievable within time constraints
5. Consider student needs and traffic flow

Output format: Return ONLY valid JSON with this structure:
{
  "resetPlan": {
    "scope": "Quick tidy|Deep clean|Full reorganization",
    "estimatedTime": "How long this will take",
    "helpNeeded": "Can do alone|Need help"
  },
  "immediateActions": [
    {
      "task": "What to do",
      "time": "How long",
      "priority": 1,
      "tip": "Helpful hint"
    }
  ],
  "zoneOptimization": [
    {
      "zone": "Zone name (whole group, small group, independent, etc.)",
      "currentIssue": "What's not working",
      "solution": "How to improve it",
      "materials": "What's needed"
    }
  ],
  "deskArrangement": {
    "recommended": "Suggested arrangement",
    "rationale": "Why this works",
    "alternatives": ["Other options to consider"],
    "trafficFlow": "How students move through space"
  },
  "organizationSystems": [
    {
      "area": "What to organize",
      "system": "How to organize it",
      "maintenance": "How to keep it organized"
    }
  ],
  "studentInvolvement": {
    "jobsToAssign": ["Task students can help with"],
    "procedures": ["Procedure to teach for maintenance"],
    "accountability": "How to hold students responsible"
  },
  "cleaningChecklist": {
    "daily": ["Daily task"],
    "weekly": ["Weekly task"],
    "monthly": ["Monthly task"]
  },
  "ambiance": {
    "lighting": "Lighting suggestions",
    "noise": "Sound management",
    "visuals": "What to display/remove"
  },
  "budgetFriendlyUpgrades": [
    {
      "upgrade": "Improvement idea",
      "cost": "Estimated cost",
      "impact": "How it helps"
    }
  ],
  "maintenancePlan": "How to keep the reset going"
}

Be PRACTICAL and TIME-CONSCIOUS. Teachers have limited time for room setup.`;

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
      current_issues,
      time_available,
      goals,
      room_size,
      student_count,
    } = body;

    if (!current_issues && !goals) {
      return NextResponse.json(
        { error: "Current issues or goals required" },
        { status: 400 },
      );
    }

    const userMessage = `Create a classroom room reset plan:

Grade Level: ${grade_level}
${current_issues ? `Current Issues: ${current_issues}` : ""}
${goals ? `Goals: ${goals}` : ""}
${time_available ? `Time Available: ${time_available}` : ""}
${room_size ? `Room Size: ${room_size}` : ""}
${student_count ? `Number of Students: ${student_count}` : ""}

Create a practical room reset and optimization plan.`;

    const response = await generateWithClaude(SYSTEM_PROMPT, userMessage, 3500);
    const plan = parseAIResponse(response.content);

    return NextResponse.json({
      plan,
      usage: response.usage,
    });
  } catch (error) {
    return handleAPIError(error);
  }
}
