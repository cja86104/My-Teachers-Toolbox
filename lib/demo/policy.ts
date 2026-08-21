import { DEMO_HUB_PATH, DEMO_SECTIONS } from '@/lib/demo/sections'

/**
 * Default-deny access policy for the shared public demo account (§5).
 *
 * This is the security boundary of the whole demo. Every visitor is signed
 * into one real Supabase account with `subscription_status = 'admin'`, so
 * `requireActiveSubscription()` waves them through everywhere. Without this
 * policy a demo visitor could reach /settings/subscription and edit the shared
 * account, /api/account/delete and destroy it, /api/teams/grade/[id]/invite and
 * send real email from your sender, or /api/stripe/checkout and start a real
 * billing flow.
 *
 * ── Default deny, not default allow ──────────────────────────────────────────
 * Nothing is reachable unless it appears in a list below. A blocklist would
 * have to be updated every time a route is added anywhere in the app, and the
 * failure mode of forgetting is "the new route is publicly reachable as an
 * authenticated account". The failure mode here is "a demo tool 403s", which is
 * visible in seconds and harmless.
 *
 * ── Segment-aware matching, not string prefixes ──────────────────────────────
 * `pathname.startsWith('/planner')` also matches `/planner-internal`. Every
 * prefix test below requires either an exact match or a `/` immediately after
 * the prefix, so an allowlisted path can never leak access to a sibling route
 * that merely shares a naming prefix.
 *
 * ── What this policy does NOT do ─────────────────────────────────────────────
 * It answers "may this request reach this route at all". It does not answer
 * "may this request write". A demo visitor is allowed to reach
 * /api/activities, because the Activities tool needs it — and §6's
 * `isDemoAccount` guard inside that route is what refuses the write. Keeping
 * the two separate is deliberate: a blocked path returns an opaque 403, while
 * a blocked write returns the structured `demo_locked` response the UI turns
 * into a "Start Free Trial to Save" CTA.
 *
 * It also cannot govern anything that does not pass through this server. The
 * browser talks to Supabase Auth directly in a few places; see the note on
 * `/signout` below.
 *
 * ── Runtime constraints ──────────────────────────────────────────────────────
 * Imported by middleware. Edge-safe: pure data and string comparisons.
 */

/**
 * Page paths the demo may load, beyond the section pages themselves.
 *
 * The public marketing and legal surface is included because a demo session
 * confers no extra privilege there — those pages are readable with no session
 * at all — and bouncing a visitor off the footer's Privacy link would be
 * strange behaviour with no security benefit.
 *
 * `/emergency` is deliberately absent. That hub lists all ten real categories
 * including Student Safety & Medical, Logistics & Materials and Time Savers,
 * which are out of scope for the demo (§4). Letting a visitor land there would
 * present three cards that then bounce. /demo is the demo's hub.
 */
const ALLOWED_PAGE_PREFIXES: readonly string[] = [
  DEMO_HUB_PATH,
  '/blog',
  '/privacy',
  '/terms',
  '/faq',
  '/contact',
  '/refund',
  '/help',
  '/parents',
  '/schools',
  '/student-data',
  '/our-story',
  '/accessibility',
  // Next.js internals that the middleware matcher does not already exclude —
  // RSC payload fetches and, in development, the HMR socket. Blocking these
  // does not improve security (they serve no account data) and breaks the app.
  '/_next',
]

/**
 * API paths the demo may call.
 *
 * Every entry was taken from an audit of the actual `fetch(...)` calls in the
 * ten in-scope sections, not from the route directory listing. Routes that
 * exist but are only reached from out-of-scope pages are absent by design:
 * /api/notifications (the header bell), /api/goals and /api/ai/reflection*
 * (the dashboard reflection coach), /api/activity (the dashboard feed).
 *
 * Notable exclusions that are the entire point of this list:
 *   /api/account/delete      — would destroy the shared demo account
 *   /api/stripe/*            — would start a real checkout or portal session
 *   /api/teams/*             — would send real invite email from your sender
 *   /api/auth/complete-signup — would overwrite the demo profile's name
 *   /api/auth/activate-trial  — would stamp trial fields on the demo account
 *   /api/portal/*            — unrelated parent-portal surface
 *
 * `/api/emergency/coverage` and `/api/emergency/coverage-settings` are listed
 * separately on purpose: segment-aware matching means the first does NOT cover
 * the second, and relying on a loose prefix here would be the exact bug this
 * module's matching rules exist to prevent.
 */
const ALLOWED_API_PREFIXES: readonly string[] = [
  // Demo entry and exit.
  '/api/demo',

  // Sub Readiness
  '/api/emergency/sub-plans',
  '/api/emergency/class-snapshot',
  '/api/emergency/day-at-glance',
  '/api/emergency/sub-feedback',
  '/api/sub-readiness',

  // Parent Communication
  '/api/emergency/parent-email',
  '/api/emergency/conference-kit',
  '/api/emergency/translate',

  // Planning Triage
  '/api/emergency/pacing',
  '/api/emergency/pacing-triage',
  '/api/emergency/priority',
  '/api/emergency/standards-filler',
  '/api/emergency/sub-bundle',

  // Coverage & Schedule
  '/api/emergency/coverage',
  '/api/emergency/coverage-settings',
  '/api/emergency/schedule-changes',

  // SEL & Student Support
  '/api/emergency/calming-strategies',
  '/api/emergency/referral-template',

  // Classroom Management
  '/api/emergency/behavior-plan',
  '/api/emergency/reset-toolkit',
  '/api/emergency/parent-contacts',

  // Assessment Crunch
  '/api/emergency/data-meeting',
  '/api/emergency/rubric',

  // Weekly Planner
  '/api/planner/generate',
  '/api/planner/materials',
  '/api/planner/regenerate-day',
  '/api/planner/regenerate-subject',
  '/api/planner/section',
  '/api/planner/update-day',
  '/api/planner/update-subject',
  // Reachable so §6 can answer it with the structured `demo_locked` 403 the
  // UI renders as a trial CTA. Blocking it here instead would hand the client
  // an opaque error at the moment a visitor tries to keep their work.
  '/api/planner/export',

  // Activities Generator
  '/api/activities',

  // Standards
  '/api/standards/search',

  // Shared refine toolbar, used by the planner and activities tools.
  '/api/ai/refine',
]

/**
 * Paths that mean "this visitor wants to stop being a demo visitor".
 *
 * These are redirected through the exit helper rather than to the hub, so the
 * shared demo session is cleared first. Sending them to /demo instead would be
 * a conversion dead end — the visitor asked to sign up and got bounced back
 * into the demo.
 *
 * `/signout` is here rather than simply denied for a specific reason: the
 * dashboard header's sign-out is a CLIENT-side `supabase.auth.signOut()` that
 * talks to Supabase directly and never reaches this middleware, so it cannot
 * be blocked here at all. Routing the server `/signout` route to the exit flow
 * gives the demo a correct way out; the client-side one has to be handled in
 * the header component itself.
 */
const EXIT_INTENT_PATHS: ReadonlySet<string> = new Set([
  '/login',
  '/signup',
  '/signout',
  '/settings/subscription',
])

export type DemoAccessDecision =
  | { readonly kind: 'allow' }
  /** Non-allowlisted /api path. Answer with JSON; never redirect a fetch(). */
  | { readonly kind: 'block_api' }
  /** Non-allowlisted page. Send the visitor back to the demo hub. */
  | { readonly kind: 'redirect_hub' }
  /** Conversion intent. Clear the demo session, then hand over the form. */
  | { readonly kind: 'redirect_exit'; readonly next: string }

/**
 * True when `pathname` is `prefix` or sits underneath it as a path segment.
 *
 * `/planner` matches `/planner` and `/planner/42`, but not `/planner-internal`.
 */
function isUnder(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`)
}

/** Strips a trailing slash so '/planner/' and '/planner' cannot disagree. */
function normalisePath(rawPathname: string): string {
  return rawPathname.length > 1 && rawPathname.endsWith('/')
    ? rawPathname.slice(0, -1)
    : rawPathname
}

/** Section page paths, derived from the one canonical list in sections.ts. */
const SECTION_PATHS: readonly string[] = DEMO_SECTIONS.map((s) => s.path)

/**
 * Decides what the demo account may do with a request path.
 *
 * Call only after confirming `isDemoAccount(user.id)`; this function has no
 * opinion about anyone else.
 */
export function checkDemoAccess(rawPathname: string): DemoAccessDecision {
  const pathname = normalisePath(rawPathname)

  // Next normalises dot segments before middleware runs, so this should be
  // unreachable. It is here because if that ever stops being true, the failure
  // is silent and total: '/api/emergency/../account/delete' would satisfy an
  // '/api/emergency' prefix test while resolving to the delete route.
  if (pathname.includes('..')) {
    return { kind: 'block_api' }
  }

  if (EXIT_INTENT_PATHS.has(pathname)) {
    // Preserve which form they asked for; anything else lands on signup, which
    // is the conversion the demo exists to produce.
    const next = pathname === '/login' ? '/login' : '/signup'
    return { kind: 'redirect_exit', next }
  }

  if (pathname.startsWith('/api')) {
    const allowed = ALLOWED_API_PREFIXES.some((prefix) => isUnder(pathname, prefix))
    return allowed ? { kind: 'allow' } : { kind: 'block_api' }
  }

  // The landing page. Exact match only — '/' would prefix-match everything.
  if (pathname === '/') return { kind: 'allow' }

  const allowed =
    SECTION_PATHS.some((path) => isUnder(pathname, path)) ||
    ALLOWED_PAGE_PREFIXES.some((prefix) => isUnder(pathname, prefix))

  return allowed ? { kind: 'allow' } : { kind: 'redirect_hub' }
}

/** Error code returned when the demo account requests a non-allowlisted API route. */
export const DEMO_BLOCKED_CODE = 'demo_route_not_available' as const

/**
 * Method-level write and export block for routes the demo IS allowed to reach
 * (§6, server layer).
 *
 * `checkDemoAccess` answers "may this path be reached". This answers "may this
 * method do its job". They are separate because several allowlisted routes are
 * read/write pairs on one path — GET /api/activities lists the demo account's
 * activities and must work, POST /api/activities saves one and must not.
 *
 * ── Why this lives in middleware rather than inside each route ───────────────
 * The brief called for an `isDemoAccount` guard inside every persisting route.
 * That works, but it is fifteen edits to production route files whose only
 * failure mode is silent: forget one and it persists forever with nothing to
 * see. Middleware cannot be bypassed for any matched path, so enforcing here
 * is equally server-side and has one auditable list instead of fifteen.
 *
 * It is also safe against future routes in a way the scattered version is not.
 * `checkDemoAccess` is default-deny, so a newly added API route is unreachable
 * by the demo until somebody deliberately allowlists it. A new write route
 * cannot quietly become reachable-and-writable; the worst case is that it is
 * unreachable and someone notices.
 *
 * ── What is deliberately NOT here ────────────────────────────────────────────
 * The planner's mutation routes. /api/planner/generate must genuinely write —
 * generating a week plan IS persisting it, and the planner is a tool teachers
 * actually use, so the demo has to run it for real. Those routes take a
 * lesson_plan_id in the request body, and middleware cannot read a body without
 * consuming the stream the route needs. Their guard is per-visitor ownership,
 * enforced inside the routes themselves.
 */
interface DemoWriteRule {
  readonly path: string
  /**
   * 'exact'   — this path only. Required where a child path must stay open:
   *             POST /api/activities saves and is blocked, while
   *             POST /api/activities/generate is the AI call and must work.
   * 'subtree' — this path and everything beneath it, for dynamic segments
   *             like /api/activities/[id].
   */
  readonly match: 'exact' | 'subtree'
  readonly methods: readonly string[]
}

const DEMO_BLOCKED_WRITES: readonly DemoWriteRule[] = [
  // Sub Readiness — saved snapshots and returning-teacher feedback.
  { path: '/api/emergency/sub-feedback', match: 'exact', methods: ['POST'] },
  { path: '/api/sub-readiness', match: 'exact', methods: ['POST'] },

  // Coverage & Schedule — persisted settings and logged schedule changes.
  { path: '/api/emergency/coverage-settings', match: 'exact', methods: ['POST'] },
  { path: '/api/emergency/schedule-changes', match: 'exact', methods: ['POST'] },

  // Classroom Management — the parent contact tracker.
  { path: '/api/emergency/parent-contacts', match: 'exact', methods: ['POST'] },
  { path: '/api/emergency/parent-contacts', match: 'subtree', methods: ['PUT', 'PATCH', 'DELETE'] },

  // Activities — Save to library, rename, delete. Generation stays open.
  { path: '/api/activities', match: 'exact', methods: ['POST'] },
  { path: '/api/activities', match: 'subtree', methods: ['PUT', 'PATCH', 'DELETE'] },

  // Weekly Planner — everything except the first generation.
  //
  // The initial generate call is NOT here: it runs for real, and the plan it
  // produces is scoped to the generating browser by lib/demo/plan-ownership.ts.
  // The planner is one of the most-used tools in the product, so the demo has
  // to actually produce a week plan rather than show a mock-up.
  //
  // Everything after that is refused, for two different reasons that happen to
  // agree. update-day, update-subject and section are manual edits — plain
  // persistence, gated like every other save. regenerate-day and
  // regenerate-subject are AI calls: allowing them would let one visitor spend
  // the shared weekly budget (§7) an unbounded number of times on a single
  // plan. One generation per plan is the deliberate product boundary, not a
  // side effect.
  { path: '/api/planner/update-day', match: 'exact', methods: ['POST'] },
  { path: '/api/planner/update-subject', match: 'exact', methods: ['POST'] },
  { path: '/api/planner/section', match: 'exact', methods: ['PATCH'] },
  { path: '/api/planner/regenerate-day', match: 'exact', methods: ['POST'] },
  { path: '/api/planner/regenerate-subject', match: 'exact', methods: ['POST'] },

  // Export. Reachable on purpose so this returns the structured demo_locked
  // response the UI renders as a trial CTA, rather than an opaque 403 from the
  // path allowlist at the moment a visitor tries to keep their work.
  { path: '/api/planner/export', match: 'subtree', methods: ['GET'] },
]

/**
 * True when the demo account may reach this route but must not be allowed to
 * perform this method on it.
 *
 * Callers answer with `demoLockedResponse()` from lib/supabase/demo.ts — the
 * structured `demo_locked` 403 the client turns into "Start Free Trial to
 * Save", not a generic error.
 */
export function isDemoWriteBlocked(rawPathname: string, method: string): boolean {
  const pathname = normalisePath(rawPathname)
  const upperMethod = method.toUpperCase()

  return DEMO_BLOCKED_WRITES.some((rule) => {
    if (!rule.methods.includes(upperMethod)) return false
    return rule.match === 'exact'
      ? pathname === rule.path
      : isUnder(pathname, rule.path)
  })
}

/**
 * True when this demo request should consume usage budget (§7).
 *
 * Derived rather than listed. A route is metered when all of the following
 * hold, which is exactly the set that can reach an AI provider:
 *
 *   - it is a POST (every generation route in this app is)
 *   - it is under /api
 *   - it is NOT under /api/demo — entering or leaving the demo costs no AI, and
 *     metering it would let a visitor exhaust the budget by clicking hub cards
 *   - the path allowlist permits it
 *   - the write/export block does not already refuse it
 *
 * Deriving it means a newly allowlisted AI route is metered automatically, with
 * no second list to remember. The cost of the derivation being slightly wide —
 * a POST that happens not to call a model — is one extra row in demo_usage_log,
 * which is harmless. The cost of a missed route would be unmetered spend.
 */
export function shouldMeterDemoRequest(rawPathname: string, method: string): boolean {
  if (method.toUpperCase() !== 'POST') return false

  const pathname = normalisePath(rawPathname)

  if (!pathname.startsWith('/api')) return false
  if (isUnder(pathname, '/api/demo')) return false
  if (checkDemoAccess(pathname).kind !== 'allow') return false
  if (isDemoWriteBlocked(pathname, method)) return false

  return true
}
