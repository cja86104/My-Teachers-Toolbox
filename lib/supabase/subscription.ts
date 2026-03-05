import { NextResponse } from 'next/server'
import type { SupabaseClient } from '@supabase/supabase-js'

/**
 * Verifies the user has an active subscription or a valid (non-expired) trial.
 *
 * Returns null  → user is allowed, continue the request.
 * Returns NextResponse → user is blocked, return this response immediately.
 *
 * Usage in any API route after the !user check:
 *   const blocked = await requireActiveSubscription(supabase, user.id)
 *   if (blocked) return blocked
 */
export async function requireActiveSubscription(
  supabase: SupabaseClient,
  userId: string
): Promise<NextResponse | null> {
  const { data: profile } = await supabase
    .from('profiles')
    .select('subscription_status, trial_ends_at')
    .eq('id', userId)
    .single()

  const status = profile?.subscription_status

  // Active paid subscription — allow
  if (status === 'active') return null

  // Valid (non-expired) trial — allow
  if (
    status === 'trialing' &&
    profile?.trial_ends_at != null &&
    new Date(profile.trial_ends_at) > new Date()
  ) {
    return null
  }

  // Everything else (free, cancelled, past_due, expired trial) — block
  return NextResponse.json(
    {
      error:
        'An active subscription or free trial is required to use this feature. Visit /settings/subscription to get started.',
    },
    { status: 403 }
  )
}
