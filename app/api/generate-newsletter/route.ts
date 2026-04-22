import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { generateWithClaude } from "@/lib/ai/deepseek";
import {
  NEWSLETTER_SYSTEM_PROMPT,
  buildNewsletterPrompt,
} from "@/lib/ai/prompts/newsletter-generation";
import { calculateCost } from "@/lib/utils/cost-calculator";
import { logApiUsage } from "@/lib/database/mutations";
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

    const response = await generateWithClaude(
      NEWSLETTER_SYSTEM_PROMPT,
      userPrompt,
      2000,
    );

    const costBreakdown = calculateCost({
      input_tokens: response.usage.input_tokens,
      output_tokens: response.usage.output_tokens,
      cache_creation_tokens: response.usage.cache_creation_input_tokens,
      cache_read_tokens: response.usage.cache_read_input_tokens,
    });

    await logApiUsage(
      user.id,
      "newsletter_generation",
      response.usage.input_tokens,
      response.usage.output_tokens,
      response.usage.cache_read_input_tokens || 0,
      response.usage.cache_creation_input_tokens || 0,
      costBreakdown.total_cost,
    );

    return NextResponse.json({
      success: true,
      newsletter: response.content,
    });
  } catch (error) {
    console.error("Error generating newsletter:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
