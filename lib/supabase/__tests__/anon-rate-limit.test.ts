import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { DEMO_ANON, DEMO_ANON_DAILY_LIMIT } from '@/lib/supabase/rate-limit-policy'

const rpc = vi.fn()

vi.mock('@/lib/supabase/admin', () => ({
  createAdminClient: () => ({ rpc }),
}))

// Imported after the mock is registered so the module under test picks it up.
const { checkAnonRateLimit } = await import('@/lib/supabase/anon-rate-limit')

const PARAMS = {
  clientIp: '203.0.113.7',
  route: '/api/demo/generate',
  perIp: DEMO_ANON,
  dailyLimit: DEMO_ANON_DAILY_LIMIT,
} as const

let consoleError: ReturnType<typeof vi.spyOn>

beforeEach(() => {
  rpc.mockReset()
  // The module logs on every denial path; keep test output readable while
  // still asserting the calls happen.
  consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
  consoleError.mockRestore()
})

describe('checkAnonRateLimit — verdict passthrough', () => {
  it.each(['allow', 'ip_limited', 'daily_limited'] as const)(
    'returns %s when the RPC says so',
    async (verdict) => {
      rpc.mockResolvedValue({ data: verdict, error: null })
      await expect(checkAnonRateLimit(PARAMS)).resolves.toBe(verdict)
    },
  )
})

describe('checkAnonRateLimit — RPC arguments', () => {
  it('forwards the policy values and never the raw IP', async () => {
    rpc.mockResolvedValue({ data: 'allow', error: null })
    await checkAnonRateLimit(PARAMS)

    expect(rpc).toHaveBeenCalledTimes(1)
    const [fn, args] = rpc.mock.calls[0]
    expect(fn).toBe('check_anon_rate_limit')
    expect(args.p_route).toBe('/api/demo/generate')
    expect(args.p_limit).toBe(DEMO_ANON.limit)
    expect(args.p_window_seconds).toBe(DEMO_ANON.windowSeconds)
    expect(args.p_daily_limit).toBe(DEMO_ANON_DAILY_LIMIT)

    // The whole point of the HMAC: the address must not reach the database.
    expect(args.p_ip_hash).not.toContain('203.0.113.7')
    expect(args.p_ip_hash).toMatch(/^[0-9a-f]{64}$/)
  })

  it('is deterministic for the same IP and distinct across IPs', async () => {
    rpc.mockResolvedValue({ data: 'allow', error: null })

    await checkAnonRateLimit(PARAMS)
    await checkAnonRateLimit(PARAMS)
    await checkAnonRateLimit({ ...PARAMS, clientIp: '198.51.100.4' })

    const [a, b, c] = rpc.mock.calls.map((call) => call[1].p_ip_hash)
    expect(a).toBe(b) // same visitor must land in the same bucket
    expect(a).not.toBe(c) // different visitors must not share one
  })
})

describe('checkAnonRateLimit — fails closed', () => {
  it('denies when the RPC returns an error', async () => {
    rpc.mockResolvedValue({ data: null, error: { message: 'connection refused' } })
    await expect(checkAnonRateLimit(PARAMS)).resolves.toBe('unavailable')
    expect(consoleError).toHaveBeenCalled()
  })

  it('denies when the RPC throws', async () => {
    rpc.mockRejectedValue(new Error('network down'))
    await expect(checkAnonRateLimit(PARAMS)).resolves.toBe('unavailable')
  })

  it("denies on the RPC's own 'invalid' result", async () => {
    // check_anon_rate_limit() returns 'invalid' when it rejects our arguments.
    // That is a bug on this side and must never read as permission.
    rpc.mockResolvedValue({ data: 'invalid', error: null })
    await expect(checkAnonRateLimit(PARAMS)).resolves.toBe('unavailable')
  })

  it.each([null, undefined, '', 'yes', 42, {}])(
    'denies on unexpected RPC payload %o',
    async (data) => {
      rpc.mockResolvedValue({ data, error: null })
      await expect(checkAnonRateLimit(PARAMS)).resolves.toBe('unavailable')
    },
  )

  it('denies without calling the RPC when the salt is missing', async () => {
    const salt = process.env.DEMO_IP_HASH_SALT
    delete process.env.DEMO_IP_HASH_SALT
    try {
      await expect(checkAnonRateLimit(PARAMS)).resolves.toBe('unavailable')
      expect(rpc).not.toHaveBeenCalled()
    } finally {
      process.env.DEMO_IP_HASH_SALT = salt
    }
  })
})
