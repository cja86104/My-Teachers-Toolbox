import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getLessonLimit } from '@/lib/stripe/config'
import { isActionType, type ActionType } from '@/lib/ai/usage'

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
