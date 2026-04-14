import { NextResponse } from 'next/server'
import type { SupabaseClient } from '@supabase/supabase-js'

/**
 * Verifies the user has an active subscription or a valid (non-expired) trial.
 *
 * Returns null          → user is allowed, continue the request.
 * Returns NextResponse  → user is blocked, return this response immediately.
 *
 * Status values in the wild:
 *   Current:  'active', 'trialing', 'past_due', 'canceled'  (written by Stripe webhook)
 *   Current:  'trialing' + trial_ends_at                    (written by activate-trial on signup)
 *   Legacy:   'paid', 'premium', 'admin'                    (written by old system)
 *   Race:     null + null                                    (activate-trial not yet completed)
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

  // ── Paid / active ────────────────────────────────────────────────────────
  if (status === 'active') return null
  if (status === 'past_due') return null  // failed payment grace period

  // ── Legacy status values from old billing system ─────────────────────────
  if (status === 'paid') return null
  if (status === 'premium') return null
  if (status === 'admin') return null

  // ── Active trial (Stripe trialing or activate-trial path) ────────────────
  if (status === 'trialing') {
    // trial_ends_at present and not yet expired
    if (
      profile?.trial_ends_at != null &&
      new Date(profile.trial_ends_at) > new Date()
    ) {
      return null
    }
    // Stripe 'trialing' with no trial_ends_at written yet — allow (Stripe
    // will flip to 'active' once payment processes)
    if (profile?.trial_ends_at == null) return null
  }

  // ── Race condition: activate-trial fired but hasn't completed yet ─────────
  // Status is null and no trial_ends_at — brand new user. Allow through so
  // the first page load doesn't fail while the background call resolves.
  if (status == null && profile?.trial_ends_at == null) return null

  // ── trial_ends_at set but status is something unexpected ─────────────────
  if (
    profile?.trial_ends_at != null &&
    new Date(profile.trial_ends_at) > new Date()
  ) {
    return null
  }

  // ── Everything else: canceled, expired trial, unknown ────────────────────
  return NextResponse.json(
    {
      error:
        'An active subscription or free trial is required to use this feature. Visit /settings/subscription to get started.',
    },
    { status: 403 }
  )
}
