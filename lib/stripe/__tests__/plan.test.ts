import { describe, it, expect } from 'vitest'
import {
  BILLING_INTERVALS,
  BILLING_OPTIONS,
  PAID_TIER,
  PLAN_FEATURES,
  YEARLY_SAVINGS_CENTS,
  formatCents,
  hasFullAccess,
  isBillingInterval,
  isPaidTier,
} from '@/lib/stripe/plan'
import { getIntervalByPriceId, PRICE_IDS } from '@/lib/stripe/config'

describe('billing options', () => {
  it('offers exactly two intervals', () => {
    expect(BILLING_INTERVALS).toEqual(['monthly', 'yearly'])
  })

  it('prices monthly at $10 and yearly at $69', () => {
    expect(BILLING_OPTIONS.monthly.amountCents).toBe(1000)
    expect(BILLING_OPTIONS.yearly.amountCents).toBe(6900)
    expect(BILLING_OPTIONS.monthly.price).toBe('$10')
    expect(BILLING_OPTIONS.yearly.price).toBe('$69')
  })

  it('derives yearly savings from the two prices rather than hardcoding them', () => {
    expect(YEARLY_SAVINGS_CENTS).toBe(1000 * 12 - 6900)
    expect(formatCents(YEARLY_SAVINGS_CENTS)).toBe('$51')
  })

  it('formats non-round amounts to two decimal places', () => {
    expect(formatCents(1999)).toBe('$19.99')
    expect(formatCents(1000)).toBe('$10')
  })

  it('narrows billing interval strings', () => {
    expect(isBillingInterval('monthly')).toBe(true)
    expect(isBillingInterval('yearly')).toBe(true)
    expect(isBillingInterval('professional')).toBe(false)
    expect(isBillingInterval('')).toBe(false)
  })
})

describe('one plan, no levels', () => {
  it('ships a single feature list with no "everything in X plus" upsell line', () => {
    expect(PLAN_FEATURES.length).toBeGreaterThan(0)
    for (const feature of PLAN_FEATURES) {
      expect(feature.toLowerCase()).not.toContain('everything in')
    }
  })

  it('exposes exactly one paid tier value', () => {
    expect(PAID_TIER).toBe('professional')
  })
})

describe('isPaidTier', () => {
  it('accepts the current paid tier', () => {
    expect(isPaidTier(PAID_TIER)).toBe(true)
  })

  it('accepts the legacy "essential" tier so pre-change customers keep access', () => {
    expect(isPaidTier('essential')).toBe(true)
  })

  it('rejects free and empty tiers', () => {
    expect(isPaidTier('free')).toBe(false)
    expect(isPaidTier(null)).toBe(false)
    expect(isPaidTier(undefined)).toBe(false)
    expect(isPaidTier('')).toBe(false)
  })
})

describe('hasFullAccess', () => {
  const future = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
  const past = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()

  it('allows active subscriptions', () => {
    expect(hasFullAccess('active')).toBe(true)
  })

  it('allows past_due (the API layer owns the grace window)', () => {
    expect(hasFullAccess('past_due')).toBe(true)
  })

  it('allows legacy status values from the old billing system', () => {
    expect(hasFullAccess('paid')).toBe(true)
    expect(hasFullAccess('premium')).toBe(true)
    expect(hasFullAccess('admin')).toBe(true)
  })

  it('allows a trial that has not expired', () => {
    expect(hasFullAccess('trialing', future)).toBe(true)
  })

  it('allows trialing with no trial_ends_at written yet (webhook lag)', () => {
    expect(hasFullAccess('trialing', null)).toBe(true)
    expect(hasFullAccess('trialing')).toBe(true)
  })

  it('blocks an expired trial', () => {
    expect(hasFullAccess('trialing', past)).toBe(false)
  })

  it('blocks canceled, unknown and missing statuses', () => {
    expect(hasFullAccess('canceled')).toBe(false)
    expect(hasFullAccess('incomplete_expired')).toBe(false)
    expect(hasFullAccess(null)).toBe(false)
    expect(hasFullAccess(undefined)).toBe(false)
  })
})

describe('getIntervalByPriceId', () => {
  it('resolves each configured price ID back to its interval', () => {
    expect(getIntervalByPriceId(PRICE_IDS.monthly)).toBe('monthly')
    expect(getIntervalByPriceId(PRICE_IDS.yearly)).toBe('yearly')
  })

  it('returns null for an unknown (e.g. archived) price ID', () => {
    expect(getIntervalByPriceId('price_archived_two_tier_model')).toBeNull()
  })
})
