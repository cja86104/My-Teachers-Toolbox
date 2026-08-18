import { NextResponse } from 'next/server'
import type { SupabaseClient } from '@supabase/supabase-js'
import { DEMO_PER_IP, DEMO_WEEKLY_LIMIT } from '@/lib/supabase/rate-limit-policy'

/**
 * Usage caps for the public live demo (§7).
 *
 * Two ceilings, evaluated by one RPC (supabase/migrations/010_demo_usage_caps.sql):
 *
 *   - Per-IP short window, checked first. Every demo visitor shares one
 *     account, so without this a single scripted client would drain the weekly
 *     budget in minutes and every later visitor would meet a capacity screen.
 *   - Account-wide rolling 7-day budget. This is what actually bounds the
 *     OpenRouter bill; per-IP limits do nothing against rotating IPs.
 *
 * ── Why this is Edge-safe and lib/supabase/anon-rate-limit.ts is not ─────────
 * That module is the same idea for anonymous traffic, but it imports
 * `server-only` and `node:crypto` and runs inside a route handler. This one is
 * called from lib/supabase/middleware.ts, which Next.js runs on the Edge
 * runtime — no Node built-ins. So the HMAC here uses Web Crypto, and the RPC
 * goes through the visitor's own Supabase client rather than the service-role
 * admin client, which is unavailable for the same reason.
 *
 * That is safe because check_demo_usage() derives its identity from auth.uid()
 * inside the function and never from an argument. See the migration header.
 *
 * ── Fails closed ─────────────────────────────────────────────────────────────
 * An unavailable check denies, matching lib/supabase/anon-rate-limit.ts rather
 * than the authenticated limiter in middleware.ts, which logs and allows so the
 * app keeps working before its migrations land. That trade-off is wrong here:
 * this is the only thing standing between a public endpoint and metered spend.
 *
 * The operational consequence is real — migration 010 must be applied before
 * the code that calls this is deployed, or the demo refuses all generation.
 */

/**
 * Outcome of a cap check.
 *
 *   allow           — under both ceilings; proceed.
 *   ip_limited      — this client is going too fast. Transient; try later.
 *   weekly_limited  — the demo's budget for this week is spent. Not transient.
 *   unavailable     — the check itself could not be completed.
 *
 * `weekly_limited` is kept distinct from `ip_limited` because the visitor is
 * told two genuinely different things: "slow down" versus "come back next week,
 * or start a trial now".
 */
export type DemoUsageVerdict =
  | 'allow'
  | 'ip_limited'
  | 'weekly_limited'
  | 'unavailable'

const VERDICTS: ReadonlySet<string> = new Set([
  'allow',
  'ip_limited',
  'weekly_limited',
])

/**
 * Domain separation. The same salt signs the planner ownership cookie
 * (lib/demo/plan-ownership.ts) and pseudonymises IPs for the anonymous limiter;
 * prefixing keeps the three sets of digests from being interchangeable.
 */
const HASH_CONTEXT = 'mtt-demo-usage:v1:'

/**
 * Salted HMAC-SHA256 of a client address, via Web Crypto so it runs on Edge.
 *
 * HMAC rather than a bare digest: the IPv4 space is small enough to enumerate,
 * so a plain hash of an address is trivially reversible. The keyed construction
 * is what makes a stored row non-identifying.
 *
 * Returns null when the salt is missing. Callers translate that into a denial —
 * a missing salt must never degrade into storing something weaker or skipping
 * the cap.
 */
async function hashClientIp(clientIp: string): Promise<string | null> {
  const salt = process.env.DEMO_IP_HASH_SALT
  if (!salt) {
    console.error(
      '[demo/usage-caps] DEMO_IP_HASH_SALT is not set. It pseudonymises ' +
        'client addresses for the demo usage caps. Denying rather than ' +
        'storing a raw address or skipping the cap.',
    )
    return null
  }

  const encoder = new TextEncoder()

  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(salt),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )

  const signature = await crypto.subtle.sign(
    'HMAC',
    key,
    encoder.encode(`${HASH_CONTEXT}${clientIp}`),
  )

  return Array.from(new Uint8Array(signature))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
}

/**
 * Checks and, when allowed, records one metered demo request.
 *
 * The RPC both counts and inserts, so calling this consumes budget. Call it
 * once per request, only for requests that actually reach a metered route.
 */
export async function checkDemoUsage(params: {
  supabase: SupabaseClient
  clientIp: string
  route: string
}): Promise<DemoUsageVerdict> {
  const { supabase, clientIp, route } = params

  let ipHash: string | null
  try {
    ipHash = await hashClientIp(clientIp)
  } catch (err) {
    console.error('[demo/usage-caps] cannot hash client address:', err)
    return 'unavailable'
  }

  if (ipHash === null) return 'unavailable'

  try {
    const { data, error } = await supabase.rpc('check_demo_usage', {
      p_ip_hash: ipHash,
      p_route: route,
      p_ip_limit: DEMO_PER_IP.limit,
      p_ip_window_seconds: DEMO_PER_IP.windowSeconds,
      p_weekly_limit: DEMO_WEEKLY_LIMIT,
    })

    if (error) {
      console.error('[demo/usage-caps] RPC error (denying):', error.message)
      return 'unavailable'
    }

    // 'invalid' means the function rejected our arguments — a bug on this side,
    // not a visitor problem. Same for any value it should never emit.
    if (typeof data !== 'string' || !VERDICTS.has(data)) {
      console.error('[demo/usage-caps] unexpected RPC result (denying):', data)
      return 'unavailable'
    }

    return data as DemoUsageVerdict
  } catch (err) {
    console.error('[demo/usage-caps] unexpected failure (denying):', err)
    return 'unavailable'
  }
}

/** Machine-readable code on every capped response. */
export const DEMO_CAPACITY_CODE = 'demo_capacity' as const

/**
 * The 429 returned when a demo request is over one of the ceilings.
 *
 * Two different situations, two different messages, because the visitor's next
 * move differs: `ip_limited` clears on its own in minutes, while
 * `weekly_limited` does not clear today at all. Telling someone to "try again
 * shortly" when the budget is spent for the week would be a lie they discover
 * by waiting.
 *
 * The §7 wording is deliberate about what it does NOT do: it never hides the
 * tool catalog. Someone who hits the cap still came to see what the product
 * does, and the trial is still open to them right now.
 *
 * `Retry-After` is set only for the per-IP case, where a wait genuinely helps.
 */
export function demoCapacityResponse(verdict: DemoUsageVerdict): NextResponse {
  const message =
    verdict === 'ip_limited'
      ? 'That is a lot of requests in a short time. Give it a few minutes, or ' +
        'start your free trial to use the tools without limits.'
      : 'Live demo capacity has been reached for this week. You can still ' +
        'explore all the tools, or start your free trial to create, save, and ' +
        'use the full Teacher Toolbox.'

  const response = NextResponse.json(
    { error: DEMO_CAPACITY_CODE, reason: verdict, message },
    { status: 429 },
  )

  if (verdict === 'ip_limited') {
    response.headers.set('Retry-After', String(DEMO_PER_IP.windowSeconds))
  }

  return response
}
