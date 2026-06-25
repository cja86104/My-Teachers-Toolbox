import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import type { CookieOptions } from '@supabase/ssr'

interface CookieToSet {
  name: string
  value: string
  options: CookieOptions
}

/**
 * Per-route rate-limit policy for AI / LLM-backed endpoints.
 *
 * Tiered by per-request output-token cost (and bandwidth for transcribe):
 *
 *   Heavy  — 5 / 60s — planner/generate (up to 16k output tokens),
 *                      planner/regenerate-day (8k), emergency/sub-bundle (6k),
 *                      ai/transcribe (25 MB upload cap).
 *   Medium — 6 / 60s — planner/regenerate-subject, planner/materials,
 *                      emergency/sub-plans, emergency/batch-tasks,
 *                      emergency/conference-kit, emergency/standards-filler,
 *                      documents/generate, generate-runsheet, ai/refine,
 *                      standards/search (Perplexity Sonar Pro).
 *   Light  — 10 / 60s — everything else (≤3k output tokens).
 *
 * Limits are enforced per (user, route), so consuming the Heavy budget on
 * planner/generate does not also block sub-bundle calls. The window is a
 * sliding 60 seconds maintained by the check_rate_limit() RPC (migration
 * 008). When this policy changes, update both this map and the RPC contract.
 */
interface RateLimit {
  limit: number
  windowSeconds: number
}

const HEAVY: RateLimit = { limit: 5, windowSeconds: 60 }
const MEDIUM: RateLimit = { limit: 6, windowSeconds: 60 }
const LIGHT: RateLimit = { limit: 10, windowSeconds: 60 }

const RATE_LIMITS: ReadonlyMap<string, RateLimit> = new Map<string, RateLimit>([
  // Heavy
  ['/api/planner/generate', HEAVY],
  ['/api/planner/regenerate-day', HEAVY],
  ['/api/emergency/sub-bundle', HEAVY],
  ['/api/ai/transcribe', HEAVY],

  // Medium
  ['/api/planner/regenerate-subject', MEDIUM],
  ['/api/planner/materials', MEDIUM],
  ['/api/emergency/sub-plans', MEDIUM],
  ['/api/emergency/batch-tasks', MEDIUM],
  ['/api/emergency/conference-kit', MEDIUM],
  ['/api/emergency/standards-filler', MEDIUM],
  ['/api/documents/generate', MEDIUM],
  ['/api/generate-runsheet', MEDIUM],
  ['/api/ai/refine', MEDIUM],
  ['/api/standards/search', MEDIUM],

  // Light
  ['/api/activities/generate', LIGHT],
  ['/api/ai/reflection', LIGHT],
  ['/api/ai/reflection-insights', LIGHT],
  ['/api/emergency/behavior-plan', LIGHT],
  ['/api/emergency/calming-strategies', LIGHT],
  ['/api/emergency/coverage', LIGHT],
  ['/api/emergency/data-meeting', LIGHT],
  ['/api/emergency/incident', LIGHT],
  ['/api/emergency/medical', LIGHT],
  ['/api/emergency/pacing', LIGHT],
  ['/api/emergency/pacing-triage', LIGHT],
  ['/api/emergency/parent-email', LIGHT],
  ['/api/emergency/priority', LIGHT],
  ['/api/emergency/referral-template', LIGHT],
  ['/api/emergency/reset-toolkit', LIGHT],
  ['/api/emergency/room-reset', LIGHT],
  ['/api/emergency/rubric', LIGHT],
  ['/api/emergency/supply-list', LIGHT],
  ['/api/emergency/translate', LIGHT],
  ['/api/generate-email', LIGHT],
  ['/api/generate-emergency-solution', LIGHT],
  ['/api/generate-newsletter', LIGHT],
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

  // Per-route tiered rate limiting for authenticated POSTs to AI endpoints.
  // Each (user, route) has its own sliding 60-second budget per RATE_LIMITS.
  // See migration 008_rate_limit_per_route.sql for the SECURITY DEFINER RPC.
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
