import 'server-only'
import { createHmac } from 'node:crypto'
import { createAdminClient } from '@/lib/supabase/admin'
import type { RateLimit } from '@/lib/supabase/rate-limit-policy'

/**
 * Rate limiting for unauthenticated routes.
 *
 * The authenticated limiter in lib/supabase/middleware.ts cannot serve this
 * purpose: it runs inside `if (user && request.method === 'POST')`, and its
 * check_rate_limit() RPC returns false whenever auth.uid() is NULL. Anonymous
 * traffic needs its own path — check_anon_rate_limit(), added in
 * supabase/migrations/009_anon_rate_limit.sql.
 */

/**
 * Outcome of a limit check.
 *
 *   allow          — under both ceilings; the caller may proceed.
 *   ip_limited     — this client exhausted its short sliding window.
 *   daily_limited  — the global 24h ceiling for the route is spent.
 *   unavailable    — the check itself could not be completed.
 *
 * Anything other than `allow` is a denial. `unavailable` is deliberately
 * distinct so the caller can return a 503 rather than implying the visitor
 * did something wrong.
 */
export type AnonRateLimitVerdict =
  | 'allow'
  | 'ip_limited'
  | 'daily_limited'
  | 'unavailable'

/**
 * Pseudonymises a client identifier before it reaches the database.
 *
 * HMAC-SHA256 rather than a bare digest: a plain hash of an IP is trivially
 * reversible by enumerating the (small) IPv4 space, so the keyed construction
 * is what actually makes this non-identifying. Nothing stored in
 * anon_rate_limit_log can be traced back to a visitor without the salt.
 *
 * Throws when DEMO_IP_HASH_SALT is unset. Callers translate that into a
 * denial — a missing salt must never silently degrade into storing something
 * weaker or skipping the limit.
 */
function hashClientIdentifier(identifier: string): string {
  const salt = process.env.DEMO_IP_HASH_SALT
  if (!salt) {
    throw new Error(
      'DEMO_IP_HASH_SALT is not set. It is required to pseudonymise client ' +
        'addresses for anonymous rate limiting. Generate one with: ' +
        'node -e "console.log(require(\'crypto\').randomBytes(32).toString(\'hex\'))"',
    )
  }
  return createHmac('sha256', salt).update(identifier).digest('hex')
}

const VERDICTS: ReadonlySet<string> = new Set([
  'allow',
  'ip_limited',
  'daily_limited',
])

/**
 * Checks a request against the per-IP window and the global daily ceiling.
 *
 * Fails CLOSED. This deliberately diverges from the authenticated limiter in
 * lib/supabase/middleware.ts, which logs and allows when its RPC errors so the
 * app keeps working before migrations land. That trade-off is wrong here: this
 * limiter is the only thing standing between a public, unauthenticated
 * endpoint and metered OpenRouter spend, so an unavailable check must deny.
 * The operational consequence is that migration 009 has to be live before any
 * caller of this function ships.
 */
export async function checkAnonRateLimit(params: {
  clientIp: string
  route: string
  perIp: RateLimit
  dailyLimit: number
}): Promise<AnonRateLimitVerdict> {
  const { clientIp, route, perIp, dailyLimit } = params

  let ipHash: string
  try {
    ipHash = hashClientIdentifier(clientIp)
  } catch (err) {
    console.error('[anon-rate-limit] cannot hash client identifier:', err)
    return 'unavailable'
  }

  try {
    const supabase = createAdminClient()
    const { data, error } = await supabase.rpc('check_anon_rate_limit', {
      p_ip_hash: ipHash,
      p_route: route,
      p_limit: perIp.limit,
      p_window_seconds: perIp.windowSeconds,
      p_daily_limit: dailyLimit,
    })

    if (error) {
      console.error('[anon-rate-limit] RPC error (denying):', error.message)
      return 'unavailable'
    }

    // 'invalid' means the RPC rejected our arguments — a bug on this side, not
    // a visitor problem. Same for any value the function should never emit.
    if (typeof data !== 'string' || !VERDICTS.has(data)) {
      console.error('[anon-rate-limit] unexpected RPC result (denying):', data)
      return 'unavailable'
    }

    return data as AnonRateLimitVerdict
  } catch (err) {
    console.error('[anon-rate-limit] unexpected failure (denying):', err)
    return 'unavailable'
  }
}
