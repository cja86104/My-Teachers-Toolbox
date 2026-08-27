import 'server-only'
import { createAdminClient } from '@/lib/supabase/admin'
import type { Json } from '@/lib/types/database'
import type { AIUsage } from '@/lib/ai/deepseek'
import { resolveCostUsd, type TokenUsage } from '@/lib/utils/cost-calculator'

/**
 * Single source of truth for the action_type column's allowed values.
 * Imported by the stripe/usage GET handler (for read-side aggregation)
 * and by every AI route (for write-side logging).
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
 *   usage_tracking    → per-period counters shown on the subscription page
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
 * `model` is required, with no default.
 *
 * It used to default to DeepSeek, which was safe only while every route shared
 * one hardcoded model. Now that routes span three tiers priced up to 23x apart
 * — deepseek-v4-flash at $0.078/Mtok input against qwen3.8-max at $2.00 — a
 * default would silently misprice whichever tier it guessed wrong, and the
 * under-report would look exactly like a correct row. Callers pass
 * `response.model` (or the streaming reporter's second argument), so the value
 * is the id that actually served the call rather than the one intended.
 */
export async function recordAIUsage(params: {
  userId: string
  actionType: ActionType
  usage: AIUsage
  route: string
  model: string
}): Promise<void> {
  const tokens = toTokenUsage(params.usage)
  const model = params.model

  await logApiUsage(
    params.userId,
    params.actionType,
    tokens,
    resolveCostUsd(tokens, model),
    { route: params.route, model },
  )
}
