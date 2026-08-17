import { describe, it, expect, vi } from 'vitest'
import { requireActiveSubscription } from '@/lib/supabase/subscription'
import type { SupabaseClient } from '@supabase/supabase-js'

/**
 * Profile row shape that requireActiveSubscription reads. Mirrors the
 * .select('subscription_status, trial_ends_at, payment_failed_at') call
 * inside the production function.
 */
interface ProfileRow {
  subscription_status: string | null
  trial_ends_at: string | null
  payment_failed_at: string | null
}

/**
 * Build a minimal SupabaseClient stand-in whose
 * `.from('profiles').select(...).eq('id', userId).single()` chain returns
 * the supplied profile row. Anything else on the client is intentionally
 * left undefined — requireActiveSubscription only touches this chain.
 *
 * Cast through `unknown` to SupabaseClient because we are not implementing
 * the full surface area and we want the test to fail loudly if the
 * function ever starts touching a different method.
 */
function makeSupabaseStub(profile: ProfileRow | null): SupabaseClient {
  const single = async () => ({ data: profile, error: null })
  const eq = () => ({ single })
  const select = () => ({ eq })
  const from = () => ({ select })
  return { from } as unknown as SupabaseClient
}

const GRACE_MS = 3 * 24 * 60 * 60 * 1000

/**
 * Convenience: build an ISO timestamp for `now - ageMs` so each test can
 * pin the failed-payment timestamp at a known offset from current time.
 */
function isoAgo(ageMs: number): string {
  return new Date(Date.now() - ageMs).toISOString()
}

describe('requireActiveSubscription', () => {
  describe('paid / active', () => {
    it('returns null for status="active"', async () => {
      const client = makeSupabaseStub({
        subscription_status: 'active',
        trial_ends_at: null,
        payment_failed_at: null,
      })
      expect(await requireActiveSubscription(client, 'u1')).toBeNull()
    })

    it('returns null for legacy status="paid"', async () => {
      const client = makeSupabaseStub({
        subscription_status: 'paid',
        trial_ends_at: null,
        payment_failed_at: null,
      })
      expect(await requireActiveSubscription(client, 'u1')).toBeNull()
    })

    it('returns null for legacy status="premium"', async () => {
      const client = makeSupabaseStub({
        subscription_status: 'premium',
        trial_ends_at: null,
        payment_failed_at: null,
      })
      expect(await requireActiveSubscription(client, 'u1')).toBeNull()
    })

    it('returns null for legacy status="admin"', async () => {
      const client = makeSupabaseStub({
        subscription_status: 'admin',
        trial_ends_at: null,
        payment_failed_at: null,
      })
      expect(await requireActiveSubscription(client, 'u1')).toBeNull()
    })
  })

  describe('past_due grace window', () => {
    it('grandfathers past_due with NULL payment_failed_at (legacy rows)', async () => {
      const client = makeSupabaseStub({
        subscription_status: 'past_due',
        trial_ends_at: null,
        payment_failed_at: null,
      })
      expect(await requireActiveSubscription(client, 'u1')).toBeNull()
    })

    it('allows just inside the 3-day grace window', async () => {
      // The clock must be frozen for this case. `isoAgo(GRACE_MS - 1)` stamps
      // payment_failed_at at `now - GRACE_MS + 1`, and the production check is
      //   Date.now() - failedAt < GRACE_MS
      // which reduces to `elapsed < 1`, where `elapsed` is the real time
      // between building the fixture and the comparison inside the function.
      // Against a live clock that is a sub-millisecond race the test loses
      // whenever the machine is busy — and when it does pass, it passes by
      // luck rather than by asserting anything. Freezing time makes the 1 ms
      // boundary an actual boundary, which is what this case is here to check.
      // The neighbouring cases at exactly GRACE_MS and beyond do not need this:
      // elapsed time only pushes them further outside the window, so their
      // expected "blocked" result is stable either way.
      vi.useFakeTimers()
      try {
        vi.setSystemTime(new Date('2026-01-15T12:00:00.000Z'))
        const client = makeSupabaseStub({
          subscription_status: 'past_due',
          trial_ends_at: null,
          // 1 ms before the cutoff — still inside the window.
          payment_failed_at: isoAgo(GRACE_MS - 1),
        })
        expect(await requireActiveSubscription(client, 'u1')).toBeNull()
      } finally {
        vi.useRealTimers()
      }
    })

    it('blocks exactly at the 3-day cutoff (strict < comparison)', async () => {
      const client = makeSupabaseStub({
        subscription_status: 'past_due',
        trial_ends_at: null,
        // Exactly 3 days ago — the function uses `<` so this is OUT.
        payment_failed_at: isoAgo(GRACE_MS),
      })
      const result = await requireActiveSubscription(client, 'u1')
      expect(result).not.toBeNull()
      expect(result?.status).toBe(403)
    })

    it('blocks past the 3-day cutoff', async () => {
      const client = makeSupabaseStub({
        subscription_status: 'past_due',
        trial_ends_at: null,
        payment_failed_at: isoAgo(GRACE_MS + 60_000),
      })
      const result = await requireActiveSubscription(client, 'u1')
      expect(result).not.toBeNull()
      expect(result?.status).toBe(403)
    })
  })

  describe('trialing', () => {
    it('allows trialing with a future trial_ends_at', async () => {
      const client = makeSupabaseStub({
        subscription_status: 'trialing',
        trial_ends_at: new Date(Date.now() + 60_000).toISOString(),
        payment_failed_at: null,
      })
      expect(await requireActiveSubscription(client, 'u1')).toBeNull()
    })

    it('blocks trialing with an expired trial_ends_at', async () => {
      const client = makeSupabaseStub({
        subscription_status: 'trialing',
        trial_ends_at: new Date(Date.now() - 60_000).toISOString(),
        payment_failed_at: null,
      })
      const result = await requireActiveSubscription(client, 'u1')
      expect(result).not.toBeNull()
      expect(result?.status).toBe(403)
    })

    it('allows trialing with NULL trial_ends_at (Stripe-trialing pre-stamp)', async () => {
      const client = makeSupabaseStub({
        subscription_status: 'trialing',
        trial_ends_at: null,
        payment_failed_at: null,
      })
      expect(await requireActiveSubscription(client, 'u1')).toBeNull()
    })
  })

  describe('signup race', () => {
    it('allows status=NULL + trial_ends_at=NULL (activate-trial in flight)', async () => {
      const client = makeSupabaseStub({
        subscription_status: null,
        trial_ends_at: null,
        payment_failed_at: null,
      })
      expect(await requireActiveSubscription(client, 'u1')).toBeNull()
    })

    it('blocks a non-existent profile row (single() returns null data)', async () => {
      const client = makeSupabaseStub(null)
      const result = await requireActiveSubscription(client, 'u1')
      expect(result).not.toBeNull()
      expect(result?.status).toBe(403)
    })
  })

  describe('cancelled / unknown statuses', () => {
    it('blocks status="canceled" with no trial', async () => {
      const client = makeSupabaseStub({
        subscription_status: 'canceled',
        trial_ends_at: null,
        payment_failed_at: null,
      })
      const result = await requireActiveSubscription(client, 'u1')
      expect(result).not.toBeNull()
      expect(result?.status).toBe(403)
    })

    it('allows status="canceled" if trial_ends_at is still in the future', async () => {
      const client = makeSupabaseStub({
        subscription_status: 'canceled',
        trial_ends_at: new Date(Date.now() + 60_000).toISOString(),
        payment_failed_at: null,
      })
      expect(await requireActiveSubscription(client, 'u1')).toBeNull()
    })

    it('blocks an unknown status with no trial', async () => {
      const client = makeSupabaseStub({
        subscription_status: 'pending_payment',
        trial_ends_at: null,
        payment_failed_at: null,
      })
      const result = await requireActiveSubscription(client, 'u1')
      expect(result).not.toBeNull()
      expect(result?.status).toBe(403)
    })
  })
})
