import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import type { CookieOptions } from '@supabase/ssr'
import { RATE_LIMITS } from '@/lib/supabase/rate-limit-policy'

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
    '/api/demo',          // Anonymous landing-page demo endpoint — no session by design
  ]
  
  const isPublicPath = publicPaths.some(path => request.nextUrl.pathname.startsWith(path))
  const isHomePage = request.nextUrl.pathname === '/'
  
  if (!user && !isPublicPath && !isHomePage) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  if (user && (request.nextUrl.pathname === '/login' || request.nextUrl.pathname === '/signup')) {
    const url = request.nextUrl.clone()
    url.pathname = '/dashboard'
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
