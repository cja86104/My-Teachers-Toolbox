"use server";

import { createClient } from "@/lib/supabase/server";

export async function checkGenerationLimit(
  userId: string,
): Promise<{ allowed: boolean; message?: string }> {
  const supabase = await createClient();

  const { data: profile } = await supabase
    .from("profiles")
    .select("subscription_status, trial_ends_at")
    .eq("id", userId)
    .single();

  // Active subscription - always allowed
  if (
    profile?.subscription_status === "teacher" ||
    profile?.subscription_status === "premium" ||
    profile?.subscription_status === "active"
  ) {
    return { allowed: true };
  }

  // Check if still in trial period
  if (profile?.trial_ends_at) {
    const trialEndsAt = new Date(profile.trial_ends_at);
    const now = new Date();
    
    if (trialEndsAt > now) {
      // Still in trial - full access
      const daysLeft = Math.ceil((trialEndsAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      return { 
        allowed: true,
        message: `${daysLeft} days left in your free trial`
      };
    }
  }

  // Trial expired and no subscription
  return {
    allowed: false,
    message: "Your free trial has ended. Subscribe to continue using My Teachers Toolbox.",
  };
}

export async function logApiUsage(
  userId: string,
  action: string,
  inputTokens: number,
  outputTokens: number,
  cacheReadTokens: number = 0,
  cacheCreationTokens: number = 0,
) {
  const supabase = await createClient();

  const inputCost = (inputTokens / 1_000_000) * 3.0;
  const outputCost = (outputTokens / 1_000_000) * 15.0;
  const cacheWriteCost = (cacheCreationTokens / 1_000_000) * 3.75;
  const cacheReadCost = (cacheReadTokens / 1_000_000) * 0.3;

  const totalCost = inputCost + outputCost + cacheWriteCost + cacheReadCost;

  const { error } = await supabase.from("api_usage").insert({
    user_id: userId,
    action,
    input_tokens: inputTokens,
    output_tokens: outputTokens,
    cache_read_tokens: cacheReadTokens,
    cache_creation_tokens: cacheCreationTokens,
    cost_usd: parseFloat(totalCost.toFixed(6)),
  });

  if (error) {
    console.error("Error logging API usage:", error);
  }

  return totalCost;
}

export async function getGenerationCount(userId: string): Promise<number> {
  const supabase = await createClient();

  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const { count } = await supabase
    .from("lesson_plans")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId)
    .gte("created_at", startOfMonth.toISOString());

  return count || 0;
}
