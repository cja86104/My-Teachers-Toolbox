export const maxDuration = 300

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { generateWithAI } from "@/lib/ai/deepseek";
import { recordAIUsage } from "@/lib/ai/usage";
import { toSSEResponse } from "@/lib/ai/sse";
import { handleAPIError, parseAIResponse } from "@/lib/api-utils";
import { requireActiveSubscription } from '@/lib/supabase/subscription'
import { parseRequestBody } from '@/lib/validation/request'

const POSTRequestSchema = z.object({
  grade_level: z.string().min(1).max(100),
  date: z.string().min(1).max(100),
  subjects: z.string().max(5_000).optional(),
  topics: z.string().max(5_000).optional(),
  school_start: z.string().max(100).optional(),
  school_end: z.string().max(100).optional(),
  lunch_time: z.string().max(100).optional(),
  recess_time: z.string().max(100).optional(),
  specials_time: z.string().max(100).optional(),
  specials_type: z.string().max(500).optional(),
  materials: z.string().max(5_000).optional(),
  special_instructions: z.string().max(5_000).optional(),
  behavior_system: z.string().max(5_000).optional(),
  attention_signal: z.string().max(500).optional(),
})

interface SubPlan {
  header: {
    date: string;
    grade: string;
    teacher_name: string;
    room_number: string;
  };
  quick_reference: {
    attention_signal: string;
    bathroom_procedure: string;
    voice_levels: string;
    emergency_contacts: Array<{ role: string; extension: string }>;
  };
  schedule: Array<{
    time: string;
    activity: string;
    detailed_instructions: string[];
    materials_needed: string[];
    tips: string;
  }>;
  lesson_plans: Array<{
    subject: string;
    time: string;
    objective: string;
    procedure: Array<{
      step: number;
      duration: string;
      instruction: string;
    }>;
  }>;
  thank_you_note: string;
}

const SYSTEM_PROMPT = `You are an expert substitute teacher plan creator. Create COMPLETE, DETAILED sub plans that a substitute teacher can follow minute-by-minute without any confusion.

Your plans must include:
1. Quick reference information (attention signal, bathroom procedure, contacts)
2. Detailed schedule with step-by-step instructions
3. Complete lesson plans with procedures and timing
4. Classroom management strategies
5. Backup activities for extra time
6. End of day procedures

Output format: Return ONLY valid JSON with this structure:
{
  "header": {
    "date": "formatted date",
    "grade": "grade level",
    "teacher_name": "[Teacher Name]",
    "room_number": "[Room #]"
  },
  "quick_reference": {
    "attention_signal": "Specific signal to use",
    "bathroom_procedure": "How students request bathroom",
    "voice_levels": "0-3 scale explanation",
    "emergency_contacts": [
      {"role": "Office", "extension": "100"},
      {"role": "Nurse", "extension": "105"}
    ]
  },
  "schedule": [
    {
      "time": "8:00 - 8:30",
      "activity": "Morning Arrival",
      "detailed_instructions": ["Step 1", "Step 2"],
      "materials_needed": ["item1"],
      "tips": "Helpful hint"
    }
  ],
  "lesson_plans": [
    {
      "subject": "Subject Name",
      "time": "Time block",
      "objective": "What students will learn",
      "materials": ["materials"],
      "procedure": [
        {"step": 1, "duration": "5 min", "instruction": "Detailed instruction"}
      ],
      "early_finishers": "What to do if students finish early",
      "struggling_students": "How to help",
      "assessment": "How to check understanding"
    }
  ],
  "classroom_management": {
    "positive_reinforcement": "How to reward",
    "redirection_strategies": ["Strategy 1"],
    "if_behavior_escalates": "What to do"
  },
  "end_of_day": {
    "pack_up_procedure": ["Step 1"],
    "dismissal_groups": ["Bus riders", "Car riders"],
    "dismissal_procedure": "How dismissal works"
  },
  "backup_activities": [
    {
      "name": "Activity name",
      "duration": "15-20 min",
      "materials": "What's needed",
      "instructions": "How to run it"
    }
  ],
  "sub_feedback_request": ["Question for sub to answer"],
  "thank_you_note": "Personalized thank you"
}

Make plans EXTREMELY DETAILED. A substitute should run the entire day successfully using only this document.`;

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    const { data: body, response: invalid } = await parseRequestBody(
      request,
      POSTRequestSchema,
    );
    if (invalid) return invalid;
    const {
      grade_level,
      date,
      subjects,
      topics,
      school_start,
      school_end,
      lunch_time,
      recess_time,
      specials_time,
      specials_type,
      materials,
      special_instructions,
      behavior_system,
      attention_signal,
    } = body;

    const userMessage = `Create substitute teacher plans:

Grade Level: ${grade_level}
Date: ${new Date(date).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
School Hours: ${school_start || "8:00 AM"} to ${school_end || "3:00 PM"}
Lunch: ${lunch_time || "11:30 AM - 12:00 PM"}
Recess: ${recess_time || "10:15 AM - 10:30 AM"}
Specials: ${specials_time || "1:00 PM - 1:45 PM"} (${specials_type || "Check schedule"})
${subjects ? `Subjects: ${subjects}` : ""}
${topics ? `Topics: ${topics}` : ""}
${materials ? `Materials: ${materials}` : ""}
${special_instructions ? `Special Instructions: ${special_instructions}` : ""}
${behavior_system ? `Behavior System: ${behavior_system}` : ""}
${attention_signal ? `Attention Signal: ${attention_signal}` : ""}

Create a complete, minute-by-minute sub plan.`;

    const response = await generateWithAI(SYSTEM_PROMPT, userMessage, 6000, undefined, { tier: 'pro', json: true });

    // Cost/usage audit trail. Recorded immediately after the call because
    // the OpenRouter bill is incurred here — a parse failure further down
    // does not make the spend disappear, and must not hide it from
    // api_usage. recordAIUsage never throws.
    await recordAIUsage({
      userId: user.id,
      actionType: "document_generation",
      usage: response.usage,
      model: response.model,
      route: "/api/emergency/sub-bundle",
    });
    const subPlan = parseAIResponse<SubPlan>(response.content);

    // Generate formatted text version
    let bundle = `SUBSTITUTE TEACHER PLANS\n${"=".repeat(60)}\n`;
    bundle += `Date: ${subPlan.header.date}\nGrade: ${subPlan.header.grade}\n`;
    bundle += `${"=".repeat(60)}\n\n`;

    bundle += `⚡ QUICK REFERENCE\n${"─".repeat(40)}\n`;
    bundle += `Attention Signal: ${subPlan.quick_reference.attention_signal}\n`;
    bundle += `Bathroom: ${subPlan.quick_reference.bathroom_procedure}\n`;
    bundle += `Voice Levels: ${subPlan.quick_reference.voice_levels}\n\n`;

    bundle += `📅 DAILY SCHEDULE\n${"─".repeat(40)}\n`;
    subPlan.schedule.forEach((block) => {
      bundle += `\n${block.time} - ${block.activity}\n`;
      block.detailed_instructions.forEach((instruction, i) => {
        bundle += `  ${i + 1}. ${instruction}\n`;
      });
    });

    bundle += `\n📚 LESSON PLANS\n${"─".repeat(40)}\n`;
    subPlan.lesson_plans.forEach((lesson) => {
      bundle += `\n${lesson.subject} (${lesson.time})\nObjective: ${lesson.objective}\n`;
      lesson.procedure.forEach((step) => {
        bundle += `  ${step.step}. (${step.duration}) ${step.instruction}\n`;
      });
    });

    bundle += `\n${"=".repeat(60)}\n${subPlan.thank_you_note}\n`;

    return toSSEResponse(JSON.stringify({
      bundle,
      structured_plan: subPlan,
      usage: response.usage,
      model: response.model,
    }));
  } catch (error) {
    return handleAPIError(error);
  }
}
