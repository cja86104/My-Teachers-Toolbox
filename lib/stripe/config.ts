import Stripe from 'stripe'
import {
  BILLING_OPTIONS,
  type BillingInterval,
} from '@/lib/stripe/plan'

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('Missing STRIPE_SECRET_KEY environment variable')
}

if (!process.env.NEXT_PUBLIC_APP_URL) {
  throw new Error('Missing NEXT_PUBLIC_APP_URL environment variable')
}

// Captured into locals so the narrowing below is unambiguous to TypeScript
// and so a missing price ID fails at boot with a named error rather than
// surfacing as a confusing Stripe "No such price" at checkout time.
const monthlyPriceId = process.env.STRIPE_MTTMONTHLY_PRICE_ID
const yearlyPriceId = process.env.STRIPE_MTTYEARLY_PRICE_ID

if (!monthlyPriceId) {
  throw new Error('Missing STRIPE_MTTMONTHLY_PRICE_ID environment variable')
}

if (!yearlyPriceId) {
  throw new Error('Missing STRIPE_MTTYEARLY_PRICE_ID environment variable')
}

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2025-02-24.acacia',
  typescript: true,
})

/**
 * Live Stripe price IDs for the one product, keyed by billing interval.
 *
 * Display data (amounts, labels, feature list) lives in lib/stripe/plan.ts
 * so client components can read it; only the price IDs are server-side.
 */
export const PRICE_IDS: Record<BillingInterval, string> = {
  monthly: monthlyPriceId,
  yearly: yearlyPriceId,
}

/**
 * Resolve a Stripe price ID back to its billing interval.
 *
 * Returns null for any price ID this deployment doesn't sell — most often an
 * archived price from the retired two-tier model, still attached to a
 * subscription that predates the pricing change. Callers must NOT read that
 * null as "unpaid": access is decided by subscription status, never by
 * whether we still recognise the price the customer is on.
 */
export function getIntervalByPriceId(priceId: string): BillingInterval | null {
  for (const interval of Object.keys(PRICE_IDS) as BillingInterval[]) {
    if (PRICE_IDS[interval] === priceId) {
      return interval
    }
  }
  return null
}

/** Amount charged for one billing period, in cents. */
export function getAmountCents(interval: BillingInterval): number {
  return BILLING_OPTIONS[interval].amountCents
}
