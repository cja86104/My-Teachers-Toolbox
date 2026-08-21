/**
 * My Teachers Toolbox sells ONE product: Full Access.
 *
 * It is offered at two billing intervals — monthly and yearly — that unlock
 * exactly the same features. There are no tiers and no feature gating between
 * paying customers. The yearly price exists purely as a churn answer: teachers
 * who don't want to pay through the summer months can buy the whole year up
 * front for less than seven months of monthly billing.
 *
 * This module is deliberately free of the Stripe SDK and of any environment
 * variable reads, so client components (pricing cards, the settings page) can
 * import it without pulling server-only code into the browser bundle.
 * Server-side price IDs live in lib/stripe/config.ts.
 */

export const BILLING_INTERVALS = ['monthly', 'yearly'] as const

export type BillingInterval = (typeof BILLING_INTERVALS)[number]

export const PLAN_NAME = 'Full Access'

interface BillingOptionDisplay {
  interval: BillingInterval
  /** Amount charged per billing period, in cents. */
  amountCents: number
  /** Price as rendered in pricing cards, e.g. "$10". */
  price: string
  /** Suffix rendered next to the price, e.g. "/month". */
  period: string
  /** Full-sentence description of the cadence. */
  description: string
}

export const BILLING_OPTIONS: Record<BillingInterval, BillingOptionDisplay> = {
  monthly: {
    interval: 'monthly',
    amountCents: 1000,
    price: '$10',
    period: '/month',
    description: 'Billed monthly. Cancel any time.',
  },
  yearly: {
    interval: 'yearly',
    amountCents: 6900,
    price: '$69',
    period: '/year',
    description: 'Billed once a year — the same access for less than six months of monthly billing.',
  },
}

/**
 * What a year of monthly billing costs minus the yearly price, in cents.
 * Derived rather than hardcoded so it can never drift from the two prices
 * above.
 */
export const YEARLY_SAVINGS_CENTS =
  BILLING_OPTIONS.monthly.amountCents * 12 - BILLING_OPTIONS.yearly.amountCents

/** Formats a cent amount as a plain dollar string, e.g. 5100 -> "$51". */
export function formatCents(cents: number): string {
  return cents % 100 === 0
    ? `$${cents / 100}`
    : `$${(cents / 100).toFixed(2)}`
}

/**
 * Every feature in the product. One plan means one list — there is no
 * "everything in X, plus" line to write any more.
 */
export const PLAN_FEATURES: readonly string[] = [
  'Unlimited AI lesson plans',
  'Full Emergency Toolkit access',
  'Standards search & alignment',
  'Newsletter & email builder',
  'Student team collaboration',
  'Grade team resource sharing',
  'Downloadable materials generation',
  'AI activity library',
  'Conference prep tools',
  'PDF exports',
  'Tech tutorials library',
  'Priority support',
]

/**
 * The subscription_tier value written to profiles for every paying customer.
 *
 * Kept as 'professional' from the retired two-tier model so that existing
 * rows — and the profiles of everyone currently subscribed or trialing —
 * stay valid without a data migration on a live product.
 */
export const PAID_TIER = 'professional'

/**
 * Tier values written by the retired two-tier model. Customers still carrying
 * one of these are paying customers and get the same Full Access as everyone
 * else, so they must never be treated as unpaid.
 */
const LEGACY_PAID_TIERS: readonly string[] = ['essential']

/** True when the stored tier belongs to a paying customer, legacy or current. */
export function isPaidTier(tier: string | null | undefined): boolean {
  if (!tier) return false
  return tier === PAID_TIER || LEGACY_PAID_TIERS.includes(tier)
}

/**
 * Whether a profile should be shown the product as unlocked.
 *
 * DISPLAY ONLY. This decides whether the UI renders a feature or renders a
 * subscribe prompt in its place; it is deliberately permissive at the edges
 * (past_due, a trialing row whose trial_ends_at hasn't been stamped yet) so a
 * paying teacher never sees a lock screen because of a webhook lag. The
 * authoritative check is requireActiveSubscription in
 * lib/supabase/subscription.ts, which every API route runs and which owns the
 * 3-day past_due grace window. Never use this function to protect data.
 *
 * There is one plan, so this is the ONLY access question the UI ever asks —
 * it is about whether someone is subscribed at all, never about which plan
 * they are on. Monthly and yearly customers are indistinguishable here.
 */
export function hasFullAccess(
  status: string | null | undefined,
  trialEndsAt?: string | null,
): boolean {
  // Current paid states.
  if (status === 'active' || status === 'past_due') return true

  // Legacy status values written by the old billing system.
  if (status === 'paid' || status === 'premium' || status === 'admin') return true

  if (status === 'trialing') {
    // Stripe flipped the subscription to trialing but the webhook hasn't
    // written trial_ends_at yet — allow rather than flash a lock screen.
    if (!trialEndsAt) return true
    return new Date(trialEndsAt) > new Date()
  }

  return false
}

/** Narrows an arbitrary string to a BillingInterval. */
export function isBillingInterval(value: string): value is BillingInterval {
  return (BILLING_INTERVALS as readonly string[]).includes(value)
}
