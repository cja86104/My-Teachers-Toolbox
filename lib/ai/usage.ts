import 'server-only'
import { NextResponse } from 'next/server'
import type { SupabaseClient } from '@supabase/supabase-js'
import { createAdminClient } from '@/lib/supabase/admin'
import { getLessonLimit } from '@/lib/stripe/config'
import type { Database, Json } from '@/lib/types/database'
import type { AIUsage } from '@/lib/ai/deepseek'
import {
  DEFAULT_MODEL,
  resolveCostUsd,
  type TokenUsage,
} from '@/lib/utils/cost-calculator'

/**
 * Single source of truth for the action_type column's allowed values.
 * Imported by the stripe/usage GET handler (for read-side aggregation)
 * and by every AI route (for write-side logging + cap enforcement).
 * Adding a new action requires one edit here.
 */
export const ACTION_TYPES = [
  'lesson_plan',
  'newsletter',
  'activity',
  'ai_refinement',
  'document_generation',
] as const

export type ActionType = (typeof ACTION_TYPES)[number]

/**
 * Narrows an arbitrary string to ActionType. The readonly-widening cast is
 * the standard idiom for getting Array.includes to accept a string argument
 * — it is not a type-narrowing cast.
 */
export function isActionType(v: string): v is ActionType {
  return (ACTION_TYPES as readonly string[]).includes(v)
}

/**
 * Dual-write the usage of one AI call.
 *
 *   api_usage         → cost/billing audit trail (tokens + dollar amount)
 *   usage_tracking    → quota math the Essential-tier cap reads from
 *
 * Both writes happen concurrently. Failures are logged and SWALLOWED —
 * a log-write failure must not cascade into a failed AI response to the
 * user. The correct failure direction here is to lose a log row, not to
 * deny the user the work they already paid the OpenRouter bill for.
 *
 * The admin client is used because these tables are write-gated by RLS
 * and the AI route has already authenticated the user via the server
 * client at the top of the handler.
 */
export async function logApiUsage(
  userId: string,
  actionType: ActionType,
  usage: TokenUsage,
  costUsd: number,
  metadata?: Json,
): Promise<void> {
  try {
    const adminClient = createAdminClient()

    const [apiUsageResult, usageTrackingResult] = await Promise.allSettled([
      adminClient.from('api_usage').insert({
        user_id: userId,
        action: actionType,
        input_tokens: usage.input_tokens,
        output_tokens: usage.output_tokens,
        cache_read_tokens: usage.cache_read_tokens ?? 0,
        cache_creation_tokens: usage.cache_creation_tokens ?? 0,
        cost_usd: costUsd,
      }),
      adminClient.from('usage_tracking').insert({
        user_id: userId,
        action_type: actionType,
        metadata: metadata ?? null,
      }),
    ])

    if (apiUsageResult.status === 'fulfilled' && apiUsageResult.value.error) {
      console.error('logApiUsage: api_usage insert failed:', apiUsageResult.value.error)
    } else if (apiUsageResult.status === 'rejected') {
      console.error('logApiUsage: api_usage insert threw:', apiUsageResult.reason)
    }

    if (usageTrackingResult.status === 'fulfilled' && usageTrackingResult.value.error) {
      console.error('logApiUsage: usage_tracking insert failed:', usageTrackingResult.value.error)
    } else if (usageTrackingResult.status === 'rejected') {
      console.error('logApiUsage: usage_tracking insert threw:', usageTrackingResult.reason)
    }
  } catch (err) {
    console.error('logApiUsage: unexpected failure:', err)
  }
}

/**
 * Adapt the shape lib/ai/deepseek.ts returns to the shape the cost calculator
 * and the api_usage table expect. The two differ only in the cache field
 * names, which is exactly the kind of mismatch worth doing in one place
 * instead of in every route.
 */
export function toTokenUsage(usage: AIUsage): TokenUsage {
  return {
    input_tokens: usage.input_tokens,
    output_tokens: usage.output_tokens,
    cache_creation_tokens: usage.cache_creation_input_tokens,
    cache_read_tokens: usage.cache_read_input_tokens,
    cost_usd: usage.cost_usd,
  }
}

/**
 * Record one AI generation. This is the call every AI route should make.
 *
 * It exists because the alternative — repeating the token-mapping,
 * cost-calculation and logApiUsage sequence in each of 30+ route files — is
 * how the coverage gap happened in the first place: 8 routes had it, 27 did
 * not, and api_usage silently under-reported real spend for months.
 *
 * `route` is the API path, stored in usage_tracking.metadata. action_type is
 * deliberately kept to the five existing values so no CHECK constraint on
 * usage_tracking / api_usage can reject a row (those tables predate the repo's
 * migrations, so their constraints are not visible here, and logApiUsage
 * swallows write errors — a rejected insert would vanish silently). Per-tool
 * breakdown therefore comes from metadata->>'route', not from action_type.
 *
 * `model` defaults to DeepSeek. Pass it explicitly for any route on a
 * different model — /api/standards/search runs perplexity/sonar-pro at roughly
 * twenty times the cost per call, and recording it at DeepSeek rates would
 * understate the single most expensive route in the product.
 */
export async function recordAIUsage(params: {
  userId: string
  actionType: ActionType
  usage: AIUsage
  route: string
  model?: string
}): Promise<void> {
  const tokens = toTokenUsage(params.usage)
  const model = params.model ?? DEFAULT_MODEL

  await logApiUsage(
    params.userId,
    params.actionType,
    tokens,
    resolveCostUsd(tokens, model),
    { route: params.route, model },
  )
}

/**
 * Gate an AI request against the caller's usage cap for the given action.
 *
 * Returns null          → user is under their cap, continue the request.
 * Returns NextResponse  → user has hit their cap, return this response.
 *
 * Mirrors the shape of requireActiveSubscription so both checks compose
 * cleanly at the top of a route handler.
 *
 * Current cap enforcement:
 *   - Essential tier, lesson_plan action → 20 per billing period
 *   - All other tier × action combinations are unlimited
 *
 * The period-start calculation is identical to the dashboard read in
 * app/api/stripe/usage/route.ts GET handler — any change to either
 * side must change both.
 */
export async function requireUsageAvailable(
  supabase: SupabaseClient<Database>,
  userId: string,
  actionType: ActionType,
): Promise<NextResponse | null> {
  const { data: profile } = await supabase
    .from('profiles')
    .select('subscription_tier, subscription_status, subscription_period_end')
    .eq('id', userId)
    .single()

  if (profile?.subscription_status === 'trialing') return null

  if (actionType !== 'lesson_plan') return null

  const tier = profile?.subscription_tier ?? 'free'
  const limit = getLessonLimit(tier)
  if (limit === -1) return null

  const periodStart = profile?.subscription_period_end
    ? new Date(
        new Date(profile.subscription_period_end).getTime() -
          30 * 24 * 60 * 60 * 1000,
      )
    : new Date(new Date().getFullYear(), new Date().getMonth(), 1)

  const adminClient = createAdminClient()
  const { count } = await adminClient
    .from('usage_tracking')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('action_type', 'lesson_plan')
    .gte('created_at', periodStart.toISOString())

  if ((count ?? 0) >= limit) {
    return NextResponse.json(
      {
        error: 'Lesson plan limit reached',
        message: `You've used all ${limit} lesson plans for this period. Upgrade to Professional for unlimited.`,
        limitReached: true,
      },
      { status: 429 },
    )
  }

  return null
}
