export const maxDuration = 300

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { generateWithAI } from "@/lib/ai/deepseek";
import { recordAIUsage } from "@/lib/ai/usage";
import { toSSEResponse } from "@/lib/ai/sse";
import { handleAPIError, parseAIResponse } from "@/lib/api-utils";
import { getCurriculumContext } from "@/lib/database/curriculum";
import { requireActiveSubscription } from '@/lib/supabase/subscription'
import { parseRequestBody } from '@/lib/validation/request'

const POSTRequestSchema = z.object({
  grade_level: z.string().min(1).max(100),
  subject: z.string().min(1).max(500),
  standard: z.string().max(500).optional(),
  standard_description: z.string().max(5_000).optional(),
  time_available: z.string().min(1).max(100),
  constraints: z.string().max(5_000).optional(),
  materials_available: z.string().max(5_000).optional(),
})

interface ActivityPlan {
  suggestions: Array<{
    title: string;
    type: string;
    time: string;
    materials: string[];
    procedure: string[];
    differentiation: string;
  }>;
  standard_alignment: string;
  quick_formative_assessments: string[];
  if_extra_time: string;
  if_short_on_time: string;
}

const SYSTEM_PROMPT = `You are an expert curriculum specialist helping teachers quickly fill gaps in their instruction with standards-aligned activities.

Your activities should be:
1. Directly aligned to specific standards
2. Varied in type (not all worksheets!)
3. Complete with full procedures and timing
4. Include differentiation built in
5. Require minimal preparation

IMPORTANT: If the teacher has provided curriculum documents or curriculum maps, you MUST use the standards from those documents. The teacher's district curriculum takes priority over generic standards.

Output format: Return ONLY valid JSON with this structure:
{
  "standard_alignment": "Brief explanation of how activities address the standard",
  "suggestions": [
    {
      "title": "Activity Name",
      "type": "direct instruction|guided practice|independent practice|collaborative|hands-on|game-based|discussion",
      "description": "2-3 sentence overview",
      "duration": "X min",
      "prep_time": "X minutes",
      "materials": ["specific item 1", "specific item 2"],
      "procedure": [
        {"time": "0-5 min", "action": "Specific step with details"},
        {"time": "5-15 min", "action": "Specific step with details"}
      ],
      "differentiation": {
        "struggling": "Specific support strategy",
        "on_level": "Standard expectations",
        "advanced": "Extension or challenge"
      },
      "assessment": "How to know students understood",
      "alignment": "Specific connection to the standard",
      "teacher_tips": ["Practical tip 1", "Practical tip 2"],
      "student_engagement": "high|medium",
      "prep_required": "none|minimal|moderate"
    }
  ],
  "quick_formative_assessments": [
    {
      "name": "Assessment type",
      "description": "How to use it",
      "time": "X minutes"
    }
  ],
  "if_extra_time": "What to do if you finish early",
  "if_short_on_time": "What to cut if running behind"
}

Generate 4 DIFFERENT activity options. Vary the types - include at least one that requires NO materials/prep.`;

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
      subject,
      standard,
      standard_description,
      time_available,
      constraints,
      materials_available,
    } = body;

    // Fetch curriculum context for this user, grade, and subject
    let curriculumSection = "";
    try {
      const curriculumContext = await getCurriculumContext({
        userId: user.id,
        gradeLevel: grade_level,
        subject: subject,
        maxDocumentTextLength: 25000,
      });

      if (curriculumContext.stats.hasContent) {
        curriculumSection = `
${curriculumContext.promptText}

**USE THE CURRICULUM CONTEXT ABOVE!**
- Use standards from the teacher's curriculum maps
- Align activities to their specific curriculum
- Reference their unit content when relevant

`;
      }
    } catch (curriculumError) {
      console.error("Error fetching curriculum context:", curriculumError);
    }

    const userMessage = `Generate activities for:

Grade Level: ${grade_level}
Subject: ${subject}
Standard: ${standard || "General review/practice"}
${standard_description ? `Standard Description: ${standard_description}` : ""}
Time Available: ${time_available} minutes
${constraints ? `Constraints: ${constraints}` : ""}
${materials_available ? `Materials Available: ${materials_available}` : ""}
${curriculumSection}
Create 4 different, ready-to-use activities.${curriculumSection ? " Use standards from the teacher's curriculum context above." : ""}`;


    const response = await generateWithAI(SYSTEM_PROMPT, userMessage, 4000, undefined, { tier: 'pro', json: true });

    // Cost/usage audit trail. Recorded immediately after the call because
    // the OpenRouter bill is incurred here — a parse failure further down
    // does not make the spend disappear, and must not hide it from
    // api_usage. recordAIUsage never throws.
    await recordAIUsage({
      userId: user.id,
      actionType: "document_generation",
      usage: response.usage,
      model: response.model,
      route: "/api/emergency/standards-filler",
    });
    const activityPlan = parseAIResponse<ActivityPlan>(response.content);

    return toSSEResponse(JSON.stringify({
      suggestions: activityPlan.suggestions,
      standard_alignment: activityPlan.standard_alignment,
      quick_assessments: activityPlan.quick_formative_assessments,
      time_adjustments: {
        extra_time: activityPlan.if_extra_time,
        short_on_time: activityPlan.if_short_on_time,
      },
      curriculum_used: curriculumSection.length > 0,
      usage: response.usage,
      model: response.model,
    }));
  } catch (error) {
    return handleAPIError(error);
  }
}
