'use server'

import { createClient } from '@/lib/supabase/server'

export async function checkGenerationLimit(userId: string): Promise<{ allowed: boolean; message?: string }> {
  const supabase = await createClient()
  
  // Get user's subscription status
  const { data: profile } = await supabase
    .from('profiles')
    .select('subscription_status')
    .eq('id', userId)
    .single()
  
  // Paid users have unlimited generations
  if (profile?.subscription_status === 'teacher' || profile?.subscription_status === 'premium') {
    return { allowed: true }
  }
  
  // Count generations this month for free users
  const startOfMonth = new Date()
  startOfMonth.setDate(1)
  startOfMonth.setHours(0, 0, 0, 0)
  
  const { count } = await supabase
    .from('lesson_plans')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .gte('created_at', startOfMonth.toISOString())
  
  // Free tier: 5 plans per month
  const FREE_TIER_LIMIT = 5
  const plansThisMonth = count || 0
  
  if (plansThisMonth >= FREE_TIER_LIMIT) {
    return {
      allowed: false,
      message: `Free tier limit reached (${plansThisMonth}/${FREE_TIER_LIMIT} this month). Upgrade for unlimited lesson plans.`
    }
  }
  
  return {
    allowed: true,
    message: `${FREE_TIER_LIMIT - plansThisMonth} free plans remaining this month`
  }
}

export async function logApiUsage(
  userId: string,
  action: string,
  inputTokens: number,
  outputTokens: number,
  cacheReadTokens: number = 0,
  cacheCreationTokens: number = 0
) {
  const supabase = await createClient()
  
  // Calculate cost based on Claude Sonnet 4 pricing
  // Input: $3 per million tokens
  // Output: $15 per million tokens
  // Cache writes: $3.75 per million tokens
  // Cache reads: $0.30 per million tokens (90% discount)
  
  const inputCost = (inputTokens / 1_000_000) * 3.0
  const outputCost = (outputTokens / 1_000_000) * 15.0
  const cacheWriteCost = (cacheCreationTokens / 1_000_000) * 3.75
  const cacheReadCost = (cacheReadTokens / 1_000_000) * 0.30
  
  const totalCost = inputCost + outputCost + cacheWriteCost + cacheReadCost
  
  const { error } = await supabase.from('api_usage').insert({
    user_id: userId,
    action,
    input_tokens: inputTokens,
    output_tokens: outputTokens,
    cache_read_tokens: cacheReadTokens,
    cache_creation_tokens: cacheCreationTokens,
    cost_usd: totalCost.toFixed(6),
  })
  
  if (error) {
    console.error('Error logging API usage:', error)
  }
  
  return totalCost
}

export async function getMonthlyUsage(userId: string) {
  const supabase = await createClient()
  
  const startOfMonth = new Date()
  startOfMonth.setDate(1)
  startOfMonth.setHours(0, 0, 0, 0)
  
  const { data, error } = await supabase
    .from('api_usage')
    .select('*')
    .eq('user_id', userId)
    .gte('created_at', startOfMonth.toISOString())
  
  if (error) {
    console.error('Error fetching usage:', error)
    return {
      totalCost: 0,
      totalGenerations: 0,
      totalTokens: 0,
    }
  }
  
  const totalCost = data.reduce((sum, row) => sum + parseFloat(row.cost_usd), 0)
  const totalTokens = data.reduce((sum, row) => sum + row.input_tokens + row.output_tokens, 0)
  
  return {
    totalCost: totalCost.toFixed(2),
    totalGenerations: data.length,
    totalTokens,
    details: data,
  }
}

export async function getGenerationCount(userId: string): Promise<number> {
  const supabase = await createClient()
  
  const startOfMonth = new Date()
  startOfMonth.setDate(1)
  startOfMonth.setHours(0, 0, 0, 0)
  
  const { count } = await supabase
    .from('lesson_plans')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .gte('created_at', startOfMonth.toISOString())
  
  return count || 0
}