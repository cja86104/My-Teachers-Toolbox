import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateWithClaude } from "@/lib/ai/anthropic";
import { handleAPIError, parseAIResponse } from "@/lib/api-utils";

const SYSTEM_PROMPT = `You are a teacher productivity expert helping educators batch similar tasks for maximum efficiency.

Your role is to help teachers:
1. Group similar tasks to reduce context-switching
2. Create efficient workflows for repetitive work
3. Build templates for common tasks
4. Schedule batched work sessions
5. Automate or delegate where possible

Output format: Return ONLY valid JSON with this structure:
{
  "batchAnalysis": {
    "totalTasks": "Number of tasks analyzed",
    "estimatedTimeSaved": "Time saved by batching",
    "efficiency": "Efficiency improvement percentage"
  },
  "taskBatches": [
    {
      "batchName": "Name for this batch (e.g., 'Grading Batch')",
      "tasks": ["Task 1", "Task 2", "Task 3"],
      "totalTime": "Combined time estimate",
      "bestTimeToComplete": "When to do this batch",
      "toolsNeeded": ["Tool or resource needed"],
      "workflow": [
        "Step 1 of efficient workflow",
        "Step 2 of efficient workflow"
      ],
      "template": "Template or checklist for this batch"
    }
  ],
  "automationOpportunities": [
    {
      "task": "Task that could be automated",
      "tool": "Tool or method to automate",
      "setupTime": "One-time setup time",
      "timeSavedWeekly": "Time saved per week"
    }
  ],
  "delegationOpportunities": [
    {
      "task": "Task that could be delegated",
      "toWhom": "Who could do this",
      "howToDelegate": "How to hand it off"
    }
  ],
  "weeklySchedule": {
    "monday": ["Batch to complete Monday"],
    "tuesday": ["Batch to complete Tuesday"],
    "wednesday": ["Batch to complete Wednesday"],
    "thursday": ["Batch to complete Thursday"],
    "friday": ["Batch to complete Friday"]
  },
  "timeBlocking": [
    {
      "block": "Time block description",
      "duration": "How long",
      "tasks": "What to complete",
      "environment": "Best setting for this work"
    }
  ],
  "quickTips": ["Efficiency tip"],
  "templatesCreated": [
    {
      "name": "Template name",
      "content": "Template content or structure",
      "useCase": "When to use"
    }
  ]
}

Be PRACTICAL and REALISTIC. Help teachers work smarter, not harder.`;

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
      tasks_list,
      time_available,
      biggest_time_sinks,
      current_workflow,
    } = body;

    if (!tasks_list) {
      return NextResponse.json(
        { error: "Tasks list is required" },
        { status: 400 },
      );
    }

    const userMessage = `Help me batch and streamline my tasks:

Grade Level: ${grade_level}
Tasks to Organize: ${tasks_list}
${time_available ? `Time Available: ${time_available}` : ""}
${biggest_time_sinks ? `Biggest Time Sinks: ${biggest_time_sinks}` : ""}
${current_workflow ? `Current Workflow: ${current_workflow}` : ""}

Create an efficient batching plan and workflow.`;

    const response = await generateWithClaude(SYSTEM_PROMPT, userMessage, 4000);
    const batches = parseAIResponse(response.content);

    return NextResponse.json({
      batches,
      usage: response.usage,
    });
  } catch (error) {
    return handleAPIError(error);
  }
}
