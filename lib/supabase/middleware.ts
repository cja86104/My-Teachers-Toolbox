import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import type { CookieOptions } from '@supabase/ssr'

interface CookieToSet {
  name: string
  value: string
  options: CookieOptions
}

/**
 * AI route paths that consume OpenRouter/LLM credits.
 * POST requests to these paths are rate-limited (10 per minute per user).
 */
const RATE_LIMITED_PATHS = new Set([
  '/api/activities/generate',
  '/api/ai/refine',
  '/api/ai/reflection',
  '/api/ai/reflection-insights',
  '/api/ai/transcribe',
  '/api/documents/generate',
  '/api/emergency/batch-tasks',
  '/api/emergency/behavior-plan',
  '/api/emergency/calming-strategies',
  '/api/emergency/conference-kit',
  '/api/emergency/coverage',
  '/api/emergency/data-meeting',
  '/api/emergency/incident',
  '/api/emergency/medical',
  '/api/emergency/pacing',
  '/api/emergency/pacing-triage',
  '/api/emergency/parent-email',
  '/api/emergency/priority',
  '/api/emergency/referral-template',
  '/api/emergency/reset-toolkit',
  '/api/emergency/room-reset',
  '/api/emergency/rubric',
  '/api/emergency/standards-filler',
  '/api/emergency/sub-bundle',
  '/api/emergency/sub-plans',
  '/api/emergency/supply-list',
  '/api/emergency/translate',
  '/api/generate-email',
  '/api/generate-emergency-solution',
  '/api/generate-newsletter',
  '/api/generate-runsheet',
  '/api/planner/generate',
  '/api/planner/materials',
  '/api/planner/regenerate-day',
  '/api/planner/regenerate-subject',
  '/api/standards/search',
])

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

  // Rate-limit AI routes: 10 POST requests per minute per user.
  // Only applies to authenticated users hitting AI-powered endpoints.
  if (
    user &&
    request.method === 'POST' &&
    RATE_LIMITED_PATHS.has(request.nextUrl.pathname)
  ) {
    try {
      const { data: allowed, error } = await supabase.rpc('check_rate_limit')

      if (error) {
        // If the rate limit table/function doesn't exist yet, log and allow.
        // This prevents the app from breaking before the migration is run.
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

  return supabaseResponse
}
