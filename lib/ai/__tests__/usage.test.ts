import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/lib/types/database'

/**
 * Shape of the profile row requireUsageAvailable reads. Mirrors the
 * .select('subscription_tier, subscription_status, subscription_period_end')
 * call inside the helper.
 */
interface ProfileRow {
  subscription_tier: string | null
  subscription_status: string | null
  subscription_period_end: string | null
}

/**
 * Build a SupabaseClient stand-in whose
 * `.from('profiles').select(...).eq('id', userId).single()` chain returns
 * the supplied profile row.
 */
function makeUserClient(profile: ProfileRow | null): SupabaseClient<Database> {
  const single = async () => ({ data: profile, error: null })
  const eq = () => ({ single })
  const select = () => ({ eq })
  const from = () => ({ select })
  return { from } as unknown as SupabaseClient<Database>
}

/**
 * Reusable stub for the admin client's usage_tracking count query. The
 * chain that requireUsageAvailable runs is:
 *   .from('usage_tracking')
 *   .select('*', { count: 'exact', head: true })
 *   .eq('user_id', ...)
 *   .eq('action_type', 'lesson_plan')
 *   .gte('created_at', ...)
 *
 * Only the terminal `gte` returns the count. We return the supplied count
 * and capture the periodStart string the helper passed in so a test can
 * assert on the period-window math if it cares.
 */
let capturedPeriodStart: string | null = null

function makeAdminClient(returnCount: number) {
  capturedPeriodStart = null
  const gte = async (_col: string, value: string) => {
    capturedPeriodStart = value
    return { count: returnCount, error: null }
  }
  const eq2 = () => ({ gte })
  const eq1 = () => ({ eq: eq2 })
  const select = () => ({ eq: eq1 })
  const from = () => ({ select })
  return { from }
}

// Module-level mock of the admin client factory. Each test installs the
// count it wants returned via mockAdminCount.
let mockAdminCount = 0
vi.mock('@/lib/supabase/admin', () => ({
  createAdminClient: () => makeAdminClient(mockAdminCount),
}))

// Late import so the vi.mock above is applied before the helper resolves
// its admin-client dependency. Top-level await is OK in Vitest test files.
const { requireUsageAvailable } = await import('@/lib/ai/usage')

beforeEach(() => {
  mockAdminCount = 0
  capturedPeriodStart = null
})

describe('requireUsageAvailable', () => {
  describe('short-circuits', () => {
    it('returns null when subscription_status is "trialing", regardless of count', async () => {
      mockAdminCount = 999_999 // would otherwise blow past any cap
      const client = makeUserClient({
        subscription_tier: 'essential',
        subscription_status: 'trialing',
        subscription_period_end: null,
      })
      expect(await requireUsageAvailable(client, 'u1', 'lesson_plan')).toBeNull()
    })

    it('returns null for any non lesson_plan action (currently unmetered)', async () => {
      mockAdminCount = 999_999
      const client = makeUserClient({
        subscription_tier: 'essential',
        subscription_status: 'active',
        subscription_period_end: null,
      })
      expect(await requireUsageAvailable(client, 'u1', 'newsletter')).toBeNull()
      expect(await requireUsageAvailable(client, 'u1', 'activity')).toBeNull()
      expect(await requireUsageAvailable(client, 'u1', 'ai_refinement')).toBeNull()
      expect(await requireUsageAvailable(client, 'u1', 'document_generation')).toBeNull()
    })

    it('returns null for professional tier (limit = -1, unlimited)', async () => {
      mockAdminCount = 999_999
      const client = makeUserClient({
        subscription_tier: 'professional',
        subscription_status: 'active',
        subscription_period_end: null,
      })
      expect(await requireUsageAvailable(client, 'u1', 'lesson_plan')).toBeNull()
    })

    it('returns null when tier is missing (falls through getLessonLimit default of -1)', async () => {
      mockAdminCount = 999_999
      const client = makeUserClient({
        subscription_tier: null,
        subscription_status: 'active',
        subscription_period_end: null,
      })
      expect(await requireUsageAvailable(client, 'u1', 'lesson_plan')).toBeNull()
    })
  })

  describe('essential tier lesson_plan cap (limit = 20)', () => {
    it('allows count = 0', async () => {
      mockAdminCount = 0
      const client = makeUserClient({
        subscription_tier: 'essential',
        subscription_status: 'active',
        subscription_period_end: null,
      })
      expect(await requireUsageAvailable(client, 'u1', 'lesson_plan')).toBeNull()
    })

    it('allows count = 19 (just under limit)', async () => {
      mockAdminCount = 19
      const client = makeUserClient({
        subscription_tier: 'essential',
        subscription_status: 'active',
        subscription_period_end: null,
      })
      expect(await requireUsageAvailable(client, 'u1', 'lesson_plan')).toBeNull()
    })

    it('blocks count = 20 (at limit; helper uses >=)', async () => {
      mockAdminCount = 20
      const client = makeUserClient({
        subscription_tier: 'essential',
        subscription_status: 'active',
        subscription_period_end: null,
      })
      const result = await requireUsageAvailable(client, 'u1', 'lesson_plan')
      expect(result).not.toBeNull()
      expect(result?.status).toBe(429)
    })

    it('blocks count = 21 (over limit)', async () => {
      mockAdminCount = 21
      const client = makeUserClient({
        subscription_tier: 'essential',
        subscription_status: 'active',
        subscription_period_end: null,
      })
      const result = await requireUsageAvailable(client, 'u1', 'lesson_plan')
      expect(result).not.toBeNull()
      expect(result?.status).toBe(429)
    })

    it('treats a NULL count returned by the admin client as 0 (allows)', async () => {
      // Manually install a NULL-count chain to exercise the `count ?? 0` path.
      const gte = async () => ({ count: null, error: null })
      const eq2 = () => ({ gte })
      const eq1 = () => ({ eq: eq2 })
      const select = () => ({ eq: eq1 })
      const from = () => ({ select })
      vi.doMock('@/lib/supabase/admin', () => ({
        createAdminClient: () => ({ from }),
      }))
      vi.resetModules()
      const { requireUsageAvailable: localFn } = await import('@/lib/ai/usage')

      const client = makeUserClient({
        subscription_tier: 'essential',
        subscription_status: 'active',
        subscription_period_end: null,
      })
      expect(await localFn(client, 'u1', 'lesson_plan')).toBeNull()

      // Restore the module mock for any subsequent tests in this file.
      vi.doUnmock('@/lib/supabase/admin')
      vi.resetModules()
    })
  })

  describe('period window math', () => {
    it('uses (period_end - 30 days) as the period start when period_end is set', async () => {
      mockAdminCount = 5
      const periodEndIso = '2026-06-30T00:00:00.000Z'
      const expectedStartMs =
        new Date(periodEndIso).getTime() - 30 * 24 * 60 * 60 * 1000

      const client = makeUserClient({
        subscription_tier: 'essential',
        subscription_status: 'active',
        subscription_period_end: periodEndIso,
      })
      await requireUsageAvailable(client, 'u1', 'lesson_plan')

      expect(capturedPeriodStart).not.toBeNull()
      expect(new Date(capturedPeriodStart as string).getTime()).toBe(expectedStartMs)
    })

    it('falls back to the first of the current month when period_end is null', async () => {
      mockAdminCount = 5
      const expectedStart = new Date(
        new Date().getFullYear(),
        new Date().getMonth(),
        1,
      ).toISOString()

      const client = makeUserClient({
        subscription_tier: 'essential',
        subscription_status: 'active',
        subscription_period_end: null,
      })
      await requireUsageAvailable(client, 'u1', 'lesson_plan')

      expect(capturedPeriodStart).toBe(expectedStart)
    })
  })
})
