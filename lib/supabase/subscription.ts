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
    .select('subscription_status, trial_ends_at, payment_failed_at')
    .eq('id', userId)
    .single()

  const status = profile?.subscription_status

  // ── Paid / active ────────────────────────────────────────────────────────
  if (status === 'active') return null

  // ── past_due: 3-day grace window from payment_failed_at ──────────────────
  // Stripe flags a subscription 'past_due' on the first failed invoice and
  // retries for several days. We allow full access for 3 days from the
  // first failure (payment_failed_at, stamped once in the webhook — retries
  // do NOT reset the clock). Beyond that, we fall through to the 403 block
  // below. Legacy past_due rows with a NULL payment_failed_at are
  // grandfathered through so the migration rollout doesn't lock anyone out.
  if (status === 'past_due') {
    const failedAt = profile?.payment_failed_at
    if (failedAt == null) return null
    const GRACE_MS = 3 * 24 * 60 * 60 * 1000
    if (Date.now() - new Date(failedAt).getTime() < GRACE_MS) return null
    // Else: past_due beyond the 3-day grace — fall through to the 403.
  }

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
  // NOTE: `profile != null` is required. Without it, a missing profile row
  // (single() → data:null) also satisfies this branch and silently bypasses
  // the gate. The race condition only applies when the row EXISTS but the
  // trial fields haven't been stamped yet.
  if (profile != null && status == null && profile.trial_ends_at == null) return null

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
