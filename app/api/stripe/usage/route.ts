import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getLessonLimit } from '@/lib/stripe/config'
import { parseRequestBody } from '@/lib/validation/request'
import type { Json } from '@/lib/types/database'

// Single source of truth for the action_type column's allowed values.
// Both the Zod enum below and the isActionType type predicate are derived
// from this tuple, so adding a new action only requires one edit.
const ACTION_TYPES = [
  'lesson_plan',
  'newsletter',
  'activity',
  'ai_refinement',
  'document_generation',
] as const

type ActionType = (typeof ACTION_TYPES)[number]

/** Narrows an arbitrary string to ActionType. The readonly-widening cast on
 *  ACTION_TYPES is needed only so Array.includes will accept a string
 *  argument; it is not a type-narrowing cast, it is the standard idiom for
 *  working around includes's invariant parameter type. */
function isActionType(v: string): v is ActionType {
  return (ACTION_TYPES as readonly string[]).includes(v)
}

const jsonSchema: z.ZodType<Json> = z.lazy(() =>
  z.union([
    z.string().max(10_000),
    z.number(),
    z.boolean(),
    z.null(),
    z.array(jsonSchema).max(500),
    z
      .record(z.string().max(200), jsonSchema)
      .refine((r) => Object.keys(r).length <= 100, {
        message: 'nested JSON object has too many keys (max 100)',
      }),
  ])
)

const POSTSchema = z
  .object({
    actionType: z.enum(ACTION_TYPES),
    metadata: z
      .record(z.string().max(200), jsonSchema)
      .refine((r) => Object.keys(r).length <= 50, {
        message: 'metadata has too many keys (max 50)',
      })
      .optional(),
  })
  .strict()

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const adminClient = createAdminClient()

    const { data: profile } = await adminClient
      .from('profiles')
      .select('subscription_tier, subscription_status, subscription_period_end, trial_ends_at')
      .eq('id', user.id)
      .single()

    const tier = profile?.subscription_tier || 'free'
    const limit = getLessonLimit(tier)

    const periodStart = profile?.subscription_period_end
      ? new Date(new Date(profile.subscription_period_end).getTime() - 30 * 24 * 60 * 60 * 1000)
      : new Date(new Date().getFullYear(), new Date().getMonth(), 1)

    const { data: usageData } = await adminClient
      .from('usage_tracking')
      .select('action_type')
      .eq('user_id', user.id)
      .gte('created_at', periodStart.toISOString())

    const usage: Record<ActionType, number> = {
      lesson_plan: 0,
      newsletter: 0,
      activity: 0,
      ai_refinement: 0,
      document_generation: 0,
    }

    for (const item of usageData || []) {
      if (isActionType(item.action_type)) {
        usage[item.action_type]++
      }
    }

    const isTrialing = profile?.subscription_status === 'trialing'
    const trialEndsAt = profile?.trial_ends_at
    const trialDaysLeft = trialEndsAt
      ? Math.max(0, Math.ceil((new Date(trialEndsAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
      : 0

    // A user has already trialed if trial_ends_at was ever set (even if now expired/cancelled)
    const alreadyTrialed = !!profile?.trial_ends_at

    // Fetch the 10 most recent billing records for the history section
    const { data: billingData } = await adminClient
      .from('subscription_history')
      .select('id, amount_cents, status, tier, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(10)

    return NextResponse.json({
      tier,
      status: profile?.subscription_status || 'trialing',
      usage,
      limits: {
        lesson_plan: limit,
        newsletter: -1,
        activity: -1,
        ai_refinement: -1,
        document_generation: -1,
      },
      periodStart: periodStart.toISOString(),
      periodEnd: profile?.subscription_period_end || null,
      isTrialing,
      trialEndsAt,
      trialDaysLeft,
      alreadyTrialed,
      canCreateLessonPlan: limit === -1 || usage.lesson_plan < limit,
      lessonPlansRemaining: limit === -1 ? -1 : Math.max(0, limit - usage.lesson_plan),
      billingHistory: billingData || [],
    })
  } catch (error) {
    console.error('Usage GET error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: body, response: invalid } = await parseRequestBody(request, POSTSchema)
    if (invalid) return invalid
    const { actionType, metadata } = body

    const adminClient = createAdminClient()

    if (actionType === 'lesson_plan') {
      const { data: profile } = await adminClient
        .from('profiles')
        .select('subscription_tier, subscription_period_end')
        .eq('id', user.id)
        .single()

      const tier = profile?.subscription_tier || 'free'
      const limit = getLessonLimit(tier)

      if (limit !== -1) {
        const periodStart = profile?.subscription_period_end
          ? new Date(new Date(profile.subscription_period_end).getTime() - 30 * 24 * 60 * 60 * 1000)
          : new Date(new Date().getFullYear(), new Date().getMonth(), 1)

        const { count } = await adminClient
          .from('usage_tracking')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', user.id)
          .eq('action_type', 'lesson_plan')
          .gte('created_at', periodStart.toISOString())

        if ((count || 0) >= limit) {
          return NextResponse.json(
            {
              error: 'Lesson plan limit reached',
              message: `You've used all ${limit} lesson plans for this period. Upgrade to Professional for unlimited.`,
              limitReached: true,
            },
            { status: 403 }
          )
        }
      }
    }

    const { data: usage, error } = await adminClient
      .from('usage_tracking')
      .insert({
        user_id: user.id,
        action_type: actionType,
        metadata: metadata || {},
      })
      .select()
      .single()

    if (error) {
      console.error('Error tracking usage:', error)
      return NextResponse.json({ error: 'Failed to track usage' }, { status: 500 })
    }

    return NextResponse.json({ success: true, usage })
  } catch (error) {
    console.error('Usage POST error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
