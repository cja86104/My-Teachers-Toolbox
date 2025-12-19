import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateWithClaude } from "@/lib/ai/anthropic";
import { handleAPIError, parseAIResponse } from "@/lib/api-utils";

const SYSTEM_PROMPT = `You are an expert curriculum pacing specialist helping teachers who are behind on their curriculum.

Your role is to create detailed, actionable recovery plans that:
1. Analyze the current pacing situation realistically
2. Identify what can be combined, cut, or condensed
3. Provide week-by-week recovery plans
4. Include differentiation shortcuts
5. Offer teacher self-care reminders

Output format: Return ONLY valid JSON with this structure:
{
  "analysis": {
    "pace_assessment": "fast|moderate|manageable",
    "lessons_per_day": number,
    "difficulty_level": "critical|challenging|achievable",
    "key_concern": "Brief statement of the main issue"
  },
  "strategy": {
    "name": "Strategy name (e.g., 'Combine & Condense')",
    "overview": "2-3 sentence explanation of the approach"
  },
  "lessons_to_combine": [
    {
      "original_lessons": "Description of which lessons to merge",
      "combined_approach": "How to teach them together",
      "time_saved": "X minutes"
    }
  ],
  "what_to_cut": ["Specific activity or element to remove with brief reason"],
  "what_to_keep": ["Essential element that must stay with brief reason"],
  "daily_schedule": {
    "warm_up": "X min - specific activity",
    "direct_instruction": "X min - specific focus",
    "guided_practice": "X min - specific activity",
    "independent_practice": "X min - specific activity",
    "assessment": "X min - specific method"
  },
  "differentiation_shortcuts": ["Quick strategy for struggling learners", "Quick strategy for advanced learners"],
  "week_by_week_plan": [
    {
      "week": 1,
      "focus": "What to cover",
      "lessons": "Which lessons",
      "key_assessment": "How to check understanding"
    }
  ],
  "emergency_options": ["If even more behind, do this...", "Alternative approach if students struggle"],
  "teacher_self_care": "Brief encouraging note about managing stress during crunch time"
}

Be SPECIFIC to the subject and grade level. This teacher needs real help, not generic advice.`;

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
      days_remaining,
      current_lesson,
      lessons_left,
      challenges,
    } = body;

    if (!grade_level || !subject || !days_remaining || !lessons_left) {
      return NextResponse.json(
        {
          error:
            "Missing required fields: grade_level, subject, days_remaining, lessons_left",
        },
        { status: 400 },
      );
    }

    const userMessage = `Create a pacing recovery plan:

Grade Level: ${grade_level}
Subject: ${subject}
Unit/Topic: ${unit || "Not specified"}
Current Lesson: ${current_lesson || "Not specified"}
Lessons Remaining: ${lessons_left}
Days Available: ${days_remaining}
Lessons per day needed: ${(lessons_left / days_remaining).toFixed(1)}
${challenges ? `Teacher's Challenges: ${challenges}` : ""}

Generate a detailed, realistic pacing recovery plan.`;

    const response = await generateWithClaude(SYSTEM_PROMPT, userMessage, 3000);
    const pacingPlan = parseAIResponse(response.content);

    // Generate formatted text version
    let suggestions = `PACING RECOVERY PLAN\n${"=".repeat(50)}\n\n`;
    suggestions += `📊 ANALYSIS\nPace: ${pacingPlan.analysis.pace_assessment.toUpperCase()}\n`;
    suggestions += `Difficulty: ${pacingPlan.analysis.difficulty_level}\n`;
    suggestions += `Key Concern: ${pacingPlan.analysis.key_concern}\n\n`;
    suggestions += `🎯 STRATEGY: ${pacingPlan.strategy.name}\n${pacingPlan.strategy.overview}\n\n`;

    suggestions += `📚 LESSONS TO COMBINE:\n`;
    pacingPlan.lessons_to_combine.forEach((item: any, i: number) => {
      suggestions += `${i + 1}. ${item.original_lessons}\n   → ${item.combined_approach} (saves ${item.time_saved})\n`;
    });

    suggestions += `\n✂️ WHAT TO CUT:\n`;
    pacingPlan.what_to_cut.forEach(
      (item: string) => (suggestions += `• ${item}\n`),
    );

    suggestions += `\n✅ WHAT TO KEEP:\n`;
    pacingPlan.what_to_keep.forEach(
      (item: string) => (suggestions += `• ${item}\n`),
    );

    suggestions += `\n📅 DAILY SCHEDULE:\n`;
    Object.entries(pacingPlan.daily_schedule).forEach(([key, value]) => {
      suggestions += `• ${key.replace(/_/g, " ").toUpperCase()}: ${value}\n`;
    });

    suggestions += `\n📆 WEEK-BY-WEEK PLAN:\n`;
    pacingPlan.week_by_week_plan.forEach((week: any) => {
      suggestions += `Week ${week.week}: ${week.focus}\n   Lessons: ${week.lessons}\n   Check: ${week.key_assessment}\n`;
    });

    suggestions += `\n💚 ${pacingPlan.teacher_self_care}\n`;

    return NextResponse.json({
      suggestions,
      structured_plan: pacingPlan,
      usage: response.usage,
    });
  } catch (error) {
    return handleAPIError(error);
  }
}
