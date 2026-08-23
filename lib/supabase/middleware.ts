import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import type { CookieOptions } from '@supabase/ssr'
import { RATE_LIMITS } from '@/lib/supabase/rate-limit-policy'
import { isDemoAccount, demoLockedResponse } from '@/lib/supabase/demo'
import {
  checkDemoAccess,
  isDemoWriteBlocked,
  shouldMeterDemoRequest,
  DEMO_BLOCKED_CODE,
} from '@/lib/demo/policy'
import { checkDemoUsage, demoCapacityResponse } from '@/lib/demo/usage-caps'
import { getClientIp } from '@/lib/utils/client-ip'

interface CookieToSet {
  name: string
  value: string
  options: CookieOptions
}

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet: CookieToSet[]) {
          cookiesToSet.forEach(({ name, value }: CookieToSet) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }: CookieToSet) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Allow public paths without authentication
  const publicPaths = [
    '/login',
    '/signup',
    '/auth',
    '/callback',
    '/forgot-password',
    '/reset-password',
    '/portal',
    '/api/portal',
    '/api/auth',          // Auth API routes (callback, signout, etc.)
    '/api/stripe/webhook', // Stripe webhook — called by Stripe's servers, no user session
    '/blog',              // Public blog for SEO
    '/privacy',
    '/terms',
    '/faq',
    '/contact',
    '/refund',
    '/parents',           // Parent-facing marketing landing page — public, no auth required
    '/schools',           // School/district marketing landing page — public, no auth required
    '/help',              // Public help centre — linked from the marketing footer
    '/student-data',      // Student Data Policy — linked from the primary nav. A teacher
                          // deciding whether to trust us with student information must be
                          // able to read this BEFORE creating an account.
    '/our-story',         // Public "about" page — linked from the marketing footer
    '/accessibility',     // Accessibility statement — must be reachable without a session
    '/api/demo',          // Demo entry/exit routes + the legacy landing-page endpoint — no session by design
    '/demo',              // Public live-demo hub — browsable without a session (§9)
    '/api/cron',          // Scheduled jobs. No session by definition — a cron has
                          // no user. Authenticated instead by the CRON_SECRET
                          // bearer token the route itself checks; without this
                          // entry the request is redirected to /login and the
                          // job silently never runs.

    // Crawler/metadata endpoints — added 2026-08-23. None of these carry a
    // user session by definition (they're fetched by bots and social-share
    // scrapers, not signed-in visitors), and every one of them was missing
    // from this list. Confirmed live in production: myteacherstoolbox.com/
    // robots.txt and /sitemap.xml were both serving the /login page instead
    // of their real content, because nothing here matched their path and
    // the redirect below fired for every anonymous request. That almost
    // certainly means Google has not been able to read this site's crawl
    // rules or sitemap correctly. Same bug would have hit the newer
    // metadata routes (og image, icons, manifest) the moment they shipped.
    '/robots.txt',
    '/sitemap.xml',
    '/llms.txt',
    '/manifest.webmanifest',
    '/opengraph-image',
    '/twitter-image',
    '/apple-icon',
    '/icon-192',
    '/icon-512',
  ]
  
  const isPublicPath = publicPaths.some(path => request.nextUrl.pathname.startsWith(path))
  const isHomePage = request.nextUrl.pathname === '/'
  
  if (!user && !isPublicPath && !isHomePage) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  // ── Public demo security boundary (§5) ────────────────────────────────────
  // Every demo visitor is authenticated as one shared account that
  // requireActiveSubscription() treats as 'admin', so without this the demo
  // would be an unrestricted login to a real account: /settings/subscription,
  // /api/account/delete, /api/teams/grade/[id]/invite and /api/stripe/checkout
  // are all reachable by an authenticated user.
  //
  // Placed before the /login redirect below and deliberately NOT gated on
  // isPublicPath — several public routes are dangerous for this account
  // specifically. /api/auth/complete-signup would overwrite the demo profile;
  // /api/auth/activate-trial would stamp trial fields on it. Both are public
  // by design for real signups and must still be denied here.
  //
  // The policy is default-deny and lives in lib/demo/policy.ts.
  if (user && isDemoAccount(user.id)) {
    const decision = checkDemoAccess(request.nextUrl.pathname)

    if (decision.kind === 'block_api') {
      // JSON, never a redirect. These paths are reached by fetch(), and a 307
      // to an HTML page surfaces as an unreadable JSON parse error rather than
      // something the client can act on.
      return NextResponse.json(
        {
          error: DEMO_BLOCKED_CODE,
          message: 'This feature is not part of the live demo.',
        },
        { status: 403 },
      )
    }

    if (decision.kind === 'redirect_exit') {
      // Conversion intent — clear the shared session first, or the visitor
      // bounces off the "already authenticated" redirect below and can never
      // reach the signup form.
      const url = request.nextUrl.clone()
      url.pathname = '/api/demo/exit-to-signup'
      url.search = `?next=${encodeURIComponent(decision.next)}`
      return NextResponse.redirect(url)
    }

    if (decision.kind === 'redirect_hub') {
      const url = request.nextUrl.clone()
      url.pathname = '/demo'
      url.search = ''
      return NextResponse.redirect(url)
    }

    // Reachable route, forbidden action (§6). Save, rename, delete and export
    // return the structured demo_locked 403 that the UI renders as a trial
    // CTA. Runs after the allowlist so it only ever has to reason about paths
    // the demo is meant to use.
    //
    // A hidden button is not a control: this fires regardless of what the
    // client sent, so calling /api/planner/export/[id] directly gets the same
    // answer as clicking Export PDF.
    if (isDemoWriteBlocked(request.nextUrl.pathname, request.method)) {
      return demoLockedResponse()
    }

    // Usage caps (§7). Last of the demo gates, and deliberately so: it is the
    // only one that WRITES (check_demo_usage records the request as it allows
    // it), so it must not run for a request another gate would have refused.
    // Otherwise a visitor hammering a blocked Save button would spend the
    // shared weekly budget without ever reaching a model.
    if (shouldMeterDemoRequest(request.nextUrl.pathname, request.method)) {
      const verdict = await checkDemoUsage({
        supabase,
        clientIp: getClientIp(request.headers),
        route: request.nextUrl.pathname,
      })

      if (verdict !== 'allow') {
        return demoCapacityResponse(verdict)
      }
    }
  }

  // ── Do not let an authenticated page survive a session change ─────────────
  // `no-store` on every authenticated response, for one specific reason: it is
  // what stops the browser putting these pages in the back-forward cache.
  //
  // Without it, a page rendered under one identity stays restorable by the
  // Back and Forward buttons after that identity is gone. The demo makes this
  // easy to hit — leave the demo, sign into a real account, press Forward, and
  // the browser hands back the demo page it kept in memory. The reverse is the
  // one that actually matters: a teacher signs out on a shared classroom
  // computer and the next person presses Back onto their still-rendered pages.
  //
  // Chrome and Firefox both decline to bfcache a response carrying no-store,
  // so this closes both directions. Applied to authenticated responses only —
  // the public marketing and blog pages stay cacheable, which is where caching
  // is actually worth something.
  if (user) {
    supabaseResponse.headers.set(
      'Cache-Control',
      'no-store, no-cache, must-revalidate',
    )
  }

  if (user && (request.nextUrl.pathname === '/login' || request.nextUrl.pathname === '/signup')) {
    const url = request.nextUrl.clone()
    url.pathname = '/dashboard'
    url.search = ''
    return NextResponse.redirect(url)
  }

  // Per-route tiered rate limiting for authenticated POSTs to AI endpoints.
  // Each (user, route) has its own sliding window budget defined in
  // lib/supabase/rate-limit-policy.ts. See migration
  // 008_rate_limit_per_route.sql for the SECURITY DEFINER RPC contract.
  if (user && request.method === 'POST') {
    const policy = RATE_LIMITS.get(request.nextUrl.pathname)
    if (policy) {
      try {
        const { data: allowed, error } = await supabase.rpc('check_rate_limit', {
          p_route: request.nextUrl.pathname,
          p_limit: policy.limit,
          p_window_seconds: policy.windowSeconds,
        })

        if (error) {
          // If the rate limit table/function doesn't exist yet (migration not
          // applied), log and allow. This prevents the app from breaking
          // before migrations 006 + 008 are run.
          console.error('[rate-limit] RPC error (allowing request):', error.message)
        } else if (allowed === false) {
          return NextResponse.json(
            {
              error: 'Too many requests. Please wait a moment before trying again.',
              code: 'RATE_LIMIT_EXCEEDED',
            },
            { status: 429 }
          )
        }
      } catch (err) {
        // Non-fatal: if rate limiting fails, don't block the request
        console.error('[rate-limit] Unexpected error (allowing request):', err)
      }
    }
  }

  return supabaseResponse
}
