import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getDemoConfig, isDemoAccount } from '@/lib/supabase/demo'
import { DEMO_HUB_PATH, getDemoSection } from '@/lib/demo/sections'

/**
 * GET /api/demo/start?section=<slug>
 *
 * The single entry point into the public live demo. Signs the visitor into the
 * shared "Demo Teacher" account server-side and redirects them into the real
 * production route for the section they clicked on the /demo hub.
 *
 * ── Why sign-in happens here and not on /demo ────────────────────────────────
 * The hub itself is public and static; browsing it costs no auth call. A
 * session is minted only when a visitor commits to entering a tool. That is
 * both better product behaviour and the main lever on the constraint below.
 *
 * ── The auth rate limit this route is shaped around ──────────────────────────
 * Supabase rate-limits /auth/v1/token per IP — 1800/hour, token bucket with a
 * burst of 30 — and it is not configurable from the dashboard. Every sign-in
 * from here originates from Vercel's egress, so all demo visitors share that
 * budget rather than each spending their own.
 *
 * Two design choices keep the cost at roughly one token call per visitor:
 *
 *   1. This route checks for an existing session FIRST and returns early. A
 *      visitor who has already started the demo and clicks a second hub card
 *      performs no sign-in at all.
 *   2. Nothing else in the app calls this route. Ordinary navigation inside
 *      the demo never touches it; only the middleware's periodic token refresh
 *      does, at about one call per hour of active use.
 *
 * A 429 from Supabase is therefore a genuine capacity event, not a normal
 * state. It is surfaced as the §7 capacity screen and never retried in a loop:
 * retrying a rate limit from the same egress IP just deepens the hole.
 *
 * ── Why the demo cannot be entered while the fence is off ────────────────────
 * The middleware allowlist (§5) keys off DEMO_ACCOUNT_ID. If that value is
 * missing or malformed the allowlist cannot recognise a demo session, so this
 * route refuses to create one rather than minting an unrestricted login to a
 * real account. Same refusal if the credentials are absent, and — importantly
 * — if the credentials turn out to belong to a different account than
 * DEMO_ACCOUNT_ID names.
 */

// Reads cookies and mints a session; must never be statically evaluated or
// cached at any layer.
export const dynamic = 'force-dynamic'

/**
 * Redirect helper. `Cache-Control: no-store` matters on every path out of this
 * route: the success response carries Set-Cookie headers for a real session,
 * and a shared cache holding that redirect would hand one visitor's session to
 * the next.
 */
function redirectTo(request: NextRequest, path: string): NextResponse {
  const response = NextResponse.redirect(new URL(path, request.url))
  response.headers.set('Cache-Control', 'no-store, max-age=0')
  return response
}

export async function GET(request: NextRequest) {
  const section = getDemoSection(request.nextUrl.searchParams.get('section'))

  // Unknown or absent slug — send the visitor back to the hub to pick again.
  // Deliberately not defaulted to a section: a broken card link should be
  // visible as a bounce, not silently land somewhere plausible.
  if (!section) {
    return redirectTo(request, DEMO_HUB_PATH)
  }

  const config = getDemoConfig()

  if (config.kind !== 'enabled') {
    console.error(
      '[demo/start] Refusing to start a demo session:',
      config.kind === 'misconfigured'
        ? config.reason
        : 'DEMO_ACCOUNT_ID is not set.',
    )
    return redirectTo(request, `${DEMO_HUB_PATH}?status=unavailable`)
  }

  const email = process.env.DEMO_ACCOUNT_EMAIL
  const password = process.env.DEMO_ACCOUNT_PASSWORD

  if (!email || !password) {
    console.error(
      '[demo/start] DEMO_ACCOUNT_EMAIL and/or DEMO_ACCOUNT_PASSWORD are not ' +
        'set. Provision the account with scripts/create-demo-account.mjs.',
    )
    return redirectTo(request, `${DEMO_HUB_PATH}?status=unavailable`)
  }

  const supabase = await createClient()

  // ── Cookie gate ────────────────────────────────────────────────────────────
  // The single most important branch in this file for staying under the auth
  // rate limit. Any existing session short-circuits the sign-in:
  //
  //   - Already the demo account → they are mid-demo, just move them along.
  //   - A real signed-in user → they are a customer who followed a demo link.
  //     Send them to the same page as themselves. Signing them out into a
  //     shared account, or refusing them, would both be worse than letting
  //     them use the tool they already pay for.
  const {
    data: { user: existingUser },
  } = await supabase.auth.getUser()

  if (existingUser) {
    return redirectTo(request, section.path)
  }

  // ── Mint the demo session ──────────────────────────────────────────────────
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    if (error.status === 429) {
      // Auth capacity, not visitor error. No retry, no backoff loop.
      console.error('[demo/start] Supabase Auth rate limit hit on sign-in.')
      return redirectTo(request, `${DEMO_HUB_PATH}?status=capacity`)
    }

    console.error('[demo/start] Demo sign-in failed:', error.status, error.message)
    return redirectTo(request, `${DEMO_HUB_PATH}?status=unavailable`)
  }

  const signedInUserId = data.user?.id

  // ── Identity assertion ─────────────────────────────────────────────────────
  // The credentials and the fence are configured independently, so they can
  // disagree — a rotated demo mailbox, a copy-paste from another environment,
  // a stale Vercel variable. If they do, we have just authenticated a session
  // that isDemoAccount() will report as false, which means every §5 path
  // restriction and every §6 write block would wave it through. That is
  // strictly worse than no demo at all, so the session is discarded.
  //
  // Local scope on the sign-out is required here for the same reason it is
  // required in the exit route: a global sign-out would revoke every other
  // session on this shared account at once.
  if (!isDemoAccount(signedInUserId)) {
    console.error(
      '[demo/start] DEMO_ACCOUNT_EMAIL authenticated as',
      signedInUserId,
      'which is not DEMO_ACCOUNT_ID',
      `(${config.accountId}).`,
      'Session discarded — the security fence would not have applied to it.',
    )
    await supabase.auth.signOut({ scope: 'local' })
    return redirectTo(request, `${DEMO_HUB_PATH}?status=unavailable`)
  }

  return redirectTo(request, section.path)
}
