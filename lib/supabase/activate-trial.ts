import 'server-only'
import { createAdminClient } from '@/lib/supabase/admin'
import { PAID_TIER } from '@/lib/stripe/plan'

/**
 * Idempotently activates a 14-day free trial for a user.
 *
 * Returns:
 *  { activated: true, trial_ends_at }  — trial was activated
 *  { activated: false, reason }        — skipped (already has subscription/trial)
 *
 * Safe to call multiple times — only writes when the user has no
 * existing subscription lifecycle and no trial_ends_at already set.
 */
export async function activateTrialForUser(
  userId: string
): Promise<{ activated: boolean; trial_ends_at?: string; reason?: string }> {
  const adminClient = createAdminClient()

  // Fetch current profile state
  const { data: profile, error: profileError } = await adminClient
    .from('profiles')
    .select('subscription_status, trial_ends_at')
    .eq('id', userId)
    .single()

  if (profileError) {
    console.error('[activate-trial] Failed to fetch profile:', profileError)
    throw new Error('Failed to fetch profile')
  }

  // Guard: skip if user already has a subscription lifecycle
  const status = profile?.subscription_status
  if (
    status === 'active' ||
    status === 'trialing' ||
    status === 'past_due'
  ) {
    return { activated: false, reason: 'existing_subscription' }
  }

  // Guard: skip if trial_ends_at was already set (e.g. by a DB trigger)
  if (profile?.trial_ends_at) {
    return { activated: false, reason: 'trial_already_set' }
  }

  // Activate 14-day trial
  const trialEndsAt = new Date(
    Date.now() + 14 * 24 * 60 * 60 * 1000
  ).toISOString()

  const { error: updateError } = await adminClient
    .from('profiles')
    .update({
      subscription_status: 'trialing',
      subscription_tier: PAID_TIER,
      trial_ends_at: trialEndsAt,
      updated_at: new Date().toISOString(),
    })
    .eq('id', userId)

  if (updateError) {
    console.error('[activate-trial] Failed to activate trial:', updateError)
    throw new Error('Failed to activate trial')
  }

  return { activated: true, trial_ends_at: trialEndsAt }
}
