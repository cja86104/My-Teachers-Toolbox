import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { isDemoAccount } from '@/lib/supabase/demo'

/**
 * GET|POST /api/demo/exit-to-signup?next=/signup
 *
 * The one way out of the demo. Clears the shared demo session, then hands the
 * visitor to the real signup (or login) form.
 *
 * ── The conversion trap this exists to close ─────────────────────────────────
 * lib/supabase/middleware.ts redirects any authenticated user away from /login
 * and /signup to /dashboard. A demo visitor is authenticated — as the shared
 * account — so without this route, clicking "Start your 14-day free trial"
 * would bounce them back into the demo and no visitor could ever convert. The
 * session has to be cleared BEFORE the browser reaches /signup, which is why
 * this is a route and not a link.
 *
 * Every trial CTA in the demo points here. It is deliberately one shared
 * helper: a CTA that forgot to sign out first would silently stop converting,
 * and that failure is invisible in testing unless you happen to click it while
 * inside a demo session.
 *
 * ── scope: 'local' is load-bearing, not a detail ─────────────────────────────
 * supabase.auth.signOut() defaults to scope 'global', which terminates every
 * session belonging to the user across all devices. On a normal per-user
 * account that is a reasonable default. On this account it is a live incident:
 * every demo visitor shares one user ID, so one person clicking the trial CTA
 * would sign out every other visitor in the middle of their demo. 'local'
 * revokes only the refresh token for the calling browser.
 *
 * For the same reason, the demo account must never be allowed to reach the
 * app's general-purpose /signout route, which uses the global default. That
 * denial belongs in the §5 middleware allowlist.
 *
 * ── Why the isDemoAccount guard ──────────────────────────────────────────────
 * This route answers GET so it can be a plain link in a CTA. A GET that logs
 * out whoever visits it is a logout-CSRF: any page could embed it as an image
 * or prefetch and sign out real, paying customers. Gating the sign-out on the
 * session actually being the demo account removes that — for anyone else this
 * route is an ordinary redirect that touches nothing.
 */

export const dynamic = 'force-dynamic'

/**
 * Exhaustive destination allowlist.
 *
 * `next` is compared against this set by exact string equality; it is never
 * parsed, joined, or normalised. Anything not in the set falls back to
 * /signup. There is no path-validation logic to get subtly wrong, and no
 * amount of encoding, backslashes or protocol-relative trickery can produce an
 * off-origin redirect, because no attacker-supplied string ever reaches the
 * redirect.
 */
const ALLOWED_DESTINATIONS: ReadonlySet<string> = new Set(['/signup', '/login'])
const DEFAULT_DESTINATION = '/signup'

async function exitToSignup(request: NextRequest): Promise<NextResponse> {
  const requested = request.nextUrl.searchParams.get('next')
  const destination =
    requested !== null && ALLOWED_DESTINATIONS.has(requested)
      ? requested
      : DEFAULT_DESTINATION

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (isDemoAccount(user?.id)) {
    const { error } = await supabase.auth.signOut({ scope: 'local' })

    if (error) {
      // Non-fatal, and specifically NOT a reason to abandon the redirect. The
      // visitor is trying to sign up; stranding them on an error page to
      // report a failed sign-out would cost the conversion this route exists
      // to protect. Worst case they arrive at /signup still holding a demo
      // session and the middleware sends them back through here.
      console.error('[demo/exit] Demo sign-out failed:', error.message)
    }
  }

  // 303, not the NextResponse.redirect default of 307. A 307 preserves the
  // request method, so the POST entry point below would redirect the browser
  // into `POST /signup` — a page route with no POST handler, i.e. a 405 at the
  // exact moment a visitor decided to convert. 303 See Other is defined to
  // switch the follow-up request to GET, which is what both entry points want.
  const response = NextResponse.redirect(new URL(destination, request.url), 303)

  // The response carries the cookie-clearing Set-Cookie headers. A cached copy
  // would either re-clear a real user's session or fail to clear a demo one.
  response.headers.set('Cache-Control', 'no-store, max-age=0')

  return response
}

export async function GET(request: NextRequest) {
  return exitToSignup(request)
}

export async function POST(request: NextRequest) {
  return exitToSignup(request)
}
