export const maxDuration = 120

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { generateWithAI } from "@/lib/ai/deepseek";
import { toSSEResponse } from "@/lib/ai/sse";
import {
  NEWSLETTER_SYSTEM_PROMPT,
  buildNewsletterPrompt,
} from "@/lib/ai/prompts/newsletter-generation";
import { calculateCost, type TokenUsage } from "@/lib/utils/cost-calculator";
import { logApiUsage } from "@/lib/ai/usage";
import { requireActiveSubscription } from '@/lib/supabase/subscription'
import { parseRequestBody } from '@/lib/validation/request'

const POSTRequestSchema = z.object({
  week_start_date: z.string().min(1).max(100),
  grade_level: z.string().min(1).max(100),
  what_we_learned: z.array(z.string().max(5_000)).max(50).optional().default([]),
  upcoming_events: z.array(z.string().max(5_000)).max(50).optional().default([]),
  reminders: z.array(z.string().max(5_000)).max(50).optional().default([]),
})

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
      week_start_date,
      grade_level,
      what_we_learned,
      upcoming_events,
      reminders,
    } = body;

    const userPrompt = buildNewsletterPrompt(
      week_start_date,
      grade_level,
      what_we_learned,
      upcoming_events,
      reminders,
    );

    const response = await generateWithAI(
      NEWSLETTER_SYSTEM_PROMPT,
      userPrompt,
      2000,
    );

    const tokens: TokenUsage = {
      input_tokens: response.usage.input_tokens,
      output_tokens: response.usage.output_tokens,
      cache_creation_tokens: response.usage.cache_creation_input_tokens,
      cache_read_tokens: response.usage.cache_read_input_tokens,
    };
    const costBreakdown = calculateCost(tokens);

    await logApiUsage(user.id, "newsletter", tokens, costBreakdown.total_cost);

    return toSSEResponse(JSON.stringify({
      success: true,
      newsletter: response.content,
    }));
  } catch (error) {
    console.error("Error generating newsletter:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
