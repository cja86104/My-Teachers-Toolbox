import { NextResponse } from 'next/server'

/**
 * Shared identity guard for the public live demo account.
 *
 * The public demo (`/demo`) does not run a forked copy of the product. Every
 * visitor is signed into ONE real Supabase account — the "Demo Teacher" — and
 * then uses the actual production pages and API routes. That design is only
 * safe because a single, shared answer to the question "is this request the
 * demo account?" is enforced server-side in three places:
 *
 *   1. lib/supabase/middleware.ts — default-deny path allowlist (§5).
 *   2. Every persisting / exporting API route — write + export block (§6).
 *   3. The demo usage caps — weekly budget and per-IP ceiling (§7).
 *
 * All three call `isDemoAccount()`. Nothing may re-derive this from an email
 * string, a cookie, or a client-supplied value; the only trusted input is the
 * `user.id` returned by `supabase.auth.getUser()`, which comes from a verified
 * session JWT.
 *
 * ── Runtime constraints ──────────────────────────────────────────────────────
 * This module is imported by `lib/supabase/middleware.ts`, which runs on the
 * Edge runtime. Two consequences, both load-bearing:
 *
 *   - No `server-only` import. That package throws when a module is reachable
 *     from the Edge/client graph, which middleware is. Confidentiality of the
 *     demo credentials is instead protected by never reading
 *     DEMO_ACCOUNT_PASSWORD here — see the note on that variable below.
 *   - `process.env.DEMO_ACCOUNT_ID` is read as a literal property access, never
 *     as `process.env[someVariable]`. Next.js inlines environment variables
 *     into the Edge bundle at build time by static analysis; a computed lookup
 *     is not inlined and resolves to `undefined` in production middleware.
 *
 * ── Configuration failure behaviour ──────────────────────────────────────────
 * `DEMO_ACCOUNT_ID` unset  → demo mode is OFF. `isDemoAccount()` returns false
 *   for everyone. This is safe because `requireDemoAccountId()` throws under
 *   the same condition, and the `/demo` entry route (§3) calls it before it is
 *   willing to mint a session — so when the fence is not configured, no demo
 *   session can be created in the first place.
 *
 * `DEMO_ACCOUNT_ID` set but malformed → treated as OFF for `isDemoAccount()`
 *   and logged once, but `requireDemoAccountId()` still throws. The same
 *   invariant holds: no fence, no session. Deliberately NOT a thrown error on
 *   the read path — `isDemoAccount()` is called from middleware on every
 *   request, and a throw there would take the whole application down for
 *   paying users over a demo misconfiguration.
 *
 * The residual exposure in both failure modes is someone who already knows the
 * demo password signing in manually at `/login`. That is a credential-handling
 * concern, not a fence concern, and is why DEMO_ACCOUNT_PASSWORD is a
 * server-only variable that appears in exactly one file (§3's entry route).
 */

/**
 * Accepts any RFC 4122 UUID layout rather than pinning to v4. Supabase issues
 * v4 user IDs today, but rejecting a valid ID because a future GoTrue release
 * changed versions would silently disable the security fence — the failure
 * mode this pattern exists to prevent.
 */
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/**
 * Resolved state of the demo configuration.
 *
 * `misconfigured` is kept distinct from `disabled` so the two can be logged
 * differently: "disabled" is a normal state for a preview deployment that has
 * no demo, whereas "misconfigured" always indicates a deployment mistake that
 * someone needs to fix.
 */
export type DemoConfig =
  | { readonly kind: 'disabled' }
  | { readonly kind: 'enabled'; readonly accountId: string }
  | { readonly kind: 'misconfigured'; readonly reason: string }

let cachedConfig: DemoConfig | null = null
let hasLoggedMisconfiguration = false

/**
 * Reads and validates `DEMO_ACCOUNT_ID` once per runtime instance.
 *
 * Memoised because `isDemoAccount()` runs in middleware on every request and
 * the value cannot change without a redeploy.
 */
export function getDemoConfig(): DemoConfig {
  if (cachedConfig !== null) return cachedConfig

  const raw = process.env.DEMO_ACCOUNT_ID

  if (raw === undefined || raw.trim() === '') {
    cachedConfig = { kind: 'disabled' }
    return cachedConfig
  }

  const accountId = raw.trim()

  if (!UUID_PATTERN.test(accountId)) {
    cachedConfig = {
      kind: 'misconfigured',
      reason:
        'DEMO_ACCOUNT_ID is set but is not a valid UUID. The public demo is ' +
        'disabled until it is corrected. Run scripts/create-demo-account.mjs ' +
        'to provision the account and print the correct value.',
    }
    return cachedConfig
  }

  cachedConfig = { kind: 'enabled', accountId: accountId.toLowerCase() }
  return cachedConfig
}

/**
 * True when the supplied user ID is the shared public demo account.
 *
 * Pass only a `user.id` taken from `supabase.auth.getUser()`. Never throws:
 * every caller sits on a request-serving hot path where a throw would be a
 * worse outcome than the demo being unfenced (see the module doc comment for
 * why an unfenced demo cannot actually occur).
 *
 * Comparison is case-insensitive on the environment side only — Supabase
 * emits lowercase UUIDs, and `getDemoConfig()` has already lowercased the
 * configured value, so a plain equality check here is correct and avoids
 * allocating on every request.
 */
export function isDemoAccount(userId: string | null | undefined): boolean {
  if (userId == null || userId === '') return false

  const config = getDemoConfig()

  if (config.kind === 'misconfigured') {
    if (!hasLoggedMisconfiguration) {
      hasLoggedMisconfiguration = true
      console.error('[demo]', config.reason)
    }
    return false
  }

  if (config.kind === 'disabled') return false

  return userId === config.accountId
}

/**
 * Returns the configured demo account ID, or throws.
 *
 * For non-request contexts — the nightly data-wipe job (§8), provisioning and
 * maintenance scripts — where there is no visitor to redirect and a loud crash
 * is the correct outcome. A wipe job that silently no-ops because the ID is
 * missing is worse than one that fails the run.
 *
 * Request handlers should use `getDemoConfig()` instead and branch on the
 * result: `app/api/demo/start/route.ts` needs the same refusal semantics — it
 * will not mint a session the middleware allowlist cannot recognise — but owes
 * the visitor a page rather than a 500, and needs `accountId` from the same
 * read to assert the credentials authenticated the account we actually fenced.
 */
export function requireDemoAccountId(): string {
  const config = getDemoConfig()

  if (config.kind === 'enabled') return config.accountId

  if (config.kind === 'misconfigured') {
    throw new Error(`[demo] ${config.reason}`)
  }

  throw new Error(
    '[demo] DEMO_ACCOUNT_ID is not set. The public demo cannot start a ' +
      'session without it, because the server-side path allowlist in ' +
      'lib/supabase/middleware.ts keys off this value. Provision the account ' +
      'with scripts/create-demo-account.mjs and set DEMO_ACCOUNT_ID, ' +
      'DEMO_ACCOUNT_EMAIL and DEMO_ACCOUNT_PASSWORD.',
  )
}

/**
 * Machine-readable error code returned by every route that refuses an action
 * because the caller is the demo account. Clients switch on this to render the
 * "Start Free Trial to Save" CTA instead of a generic error toast.
 */
export const DEMO_LOCKED_CODE = 'demo_locked' as const

/**
 * The single 403 used by every write/export guard (§6).
 *
 * Shared rather than reimplemented per route so the client-side handling is
 * one branch instead of one per tool, and so the wording of what the visitor
 * is told can be changed in one place.
 *
 * 403 rather than 401: the request is properly authenticated, it is the action
 * that is forbidden. A 401 would prompt @supabase/ssr clients to attempt a
 * token refresh, which is both pointless here and additional load on the auth
 * endpoint the demo is already rationing (§7).
 */
export function demoLockedResponse(): NextResponse {
  return NextResponse.json(
    {
      error: DEMO_LOCKED_CODE,
      message:
        'Saving, editing, exporting and regenerating are turned off in the ' +
        'live demo. Start your free trial to create and keep your own work.',
    },
    { status: 403 },
  )
}
