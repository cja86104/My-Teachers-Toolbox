export const maxDuration = 120

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server"
import { requireActiveSubscription } from "@/lib/supabase/subscription";
import { parseRequestBody } from "@/lib/validation/request";
import { generateStreamSimple } from "@/lib/ai/deepseek";
import { recordAIUsage } from "@/lib/ai/usage";
import { toSSEStreamResponse } from "@/lib/ai/sse";

const POSTRequestSchema = z.object({
  grade_level: z.string().min(1).max(100),
  subject: z.string().min(1).max(500),
  duration: z.string().min(1).max(100),
  activity_type: z.string().min(1).max(100),
  materials: z.string().max(5_000).optional().default(''),
  topic: z.string().max(500).optional(),
});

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
    const { grade_level, subject, duration, activity_type, materials, topic } =
      body;

    const prompt = `You are an experienced elementary teacher creating engaging classroom activities.

Generate a ${duration}-minute ${activity_type} activity for grade ${grade_level} ${subject}.
${topic ? `Focus on: ${topic}` : ""}
Materials available: ${materials}

Provide:
1. Activity Title (creative and engaging)
2. Step-by-step Instructions (clear and detailed)
3. Materials List (specific items needed)
4. Assessment Strategy (how to check understanding)
5. Differentiation Ideas (support for struggling students and extensions for advanced)

Format as JSON:
{
  "title": "...",
  "subject": "${subject}",
  "duration": "${duration} min",
  "activity_type": "${activity_type}",
  "instructions": "...",
  "materials": "...",
  "assessment": "...",
  "differentiation": "..."
}

Keep it practical, classroom-tested, and age-appropriate for grade ${grade_level}.`;

    // Streamed generations report usage in OpenRouter's final SSE chunk,
    // which generateStreamWithAI awaits before closing the stream. Passing
    // this callback is the only way these four routes get into api_usage at
    // all — until usage accounting was enabled they had no token data to
    // log. The explicit undefined is the unset temperature argument.
    const textStream = await generateStreamSimple(prompt, 1500, undefined, (usage) =>
      recordAIUsage({
        userId: user.id,
        actionType: "activity",
        usage,
        route: "/api/activities/generate",
      }),
    );

    return toSSEStreamResponse(textStream);
  } catch (error) {
    console.error("Activity generation error:", error);
    return NextResponse.json(
      { error: "Failed to generate activity" },
      { status: 500 },
    );
  }
}
