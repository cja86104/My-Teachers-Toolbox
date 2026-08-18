/**
 * Per-route rate-limit policy for AI / LLM-backed endpoints.
 *
 * Tiered by per-request output-token cost (and upload bandwidth for
 * `ai/transcribe`):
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
 * Limits are enforced per (user, route) by the check_rate_limit() RPC
 * (supabase/migrations/008_rate_limit_per_route.sql). Consuming the Heavy
 * budget on planner/generate does not also block sub-bundle calls.
 *
 * When this policy changes, update the matching RPC contract (function
 * signature stays the same; only the per-route numbers move).
 */
export interface RateLimit {
  limit: number
  windowSeconds: number
}

export const HEAVY: RateLimit = { limit: 5, windowSeconds: 60 }
export const MEDIUM: RateLimit = { limit: 6, windowSeconds: 60 }
export const LIGHT: RateLimit = { limit: 10, windowSeconds: 60 }

/**
 * Anonymous rate limit for the public demo endpoint (/api/demo/generate).
 *
 * Enforced in the route handler, NOT by the middleware's RATE_LIMITS map
 * below. That map is only consulted inside `if (user && ...)`, and its
 * backing RPC denies callers with no auth.uid(), so it can never apply to
 * anonymous demo traffic. The demo uses check_anon_rate_limit() instead
 * (supabase/migrations/009_anon_rate_limit.sql), keyed on a salted hash of
 * the client IP.
 *
 * Two ceilings, both required:
 *
 *   DEMO_ANON       — per-IP sliding window. 3/60s. The modal disables its
 *                     Generate button while a request is in flight, so a real
 *                     visitor tops out around 2-3 generations a minute even
 *                     clicking as fast as the UI allows.
 *
 *   DEMO_ANON_DAILY — global ceiling across every IP, per rolling 24h. Per-IP
 *                     limiting does nothing against a rotating-IP or
 *                     distributed script, so this is the control that actually
 *                     bounds the OpenRouter bill. At the route's 900-token
 *                     output cap plus roughly 400 tokens of prompt, 500
 *                     generations is on the order of 650k tokens/day worst
 *                     case. Raise it if legitimate demo traffic ever gets
 *                     close; the endpoint returns a clear 429 at the ceiling.
 */
export const DEMO_ANON: RateLimit = { limit: 3, windowSeconds: 60 }
export const DEMO_ANON_DAILY_LIMIT = 500

/**
 * Usage caps for the public live demo at /demo (§7).
 *
 * Distinct from DEMO_ANON above, which belongs to the retired landing-page
 * modal and its anonymous /api/demo/generate endpoint. These apply to
 * authenticated demo traffic — every visitor sharing the Demo Teacher account
 * — and are enforced by check_demo_usage()
 * (supabase/migrations/010_demo_usage_caps.sql) via lib/demo/usage-caps.ts.
 *
 * Two ceilings, checked in this order:
 *
 *   DEMO_PER_IP        — 12 generations per 10 minutes from one client, across
 *                        all tools rather than per route. A teacher working
 *                        through the hub tries a handful of tools and never
 *                        approaches this; a script hits it in seconds. Checked
 *                        FIRST on purpose: because the weekly budget is shared,
 *                        letting one abusive client drain it would show every
 *                        later visitor a capacity screen. Stopping them at
 *                        their own ceiling keeps the demo working for everyone
 *                        else.
 *
 *   DEMO_WEEKLY_LIMIT  — 1500 allowed generations for the whole demo account
 *                        per rolling 7 days. This is the control that actually
 *                        bounds the OpenRouter bill; per-IP limits do nothing
 *                        against rotating IPs.
 *
 * Sizing the weekly number: routes range from ~3k output tokens (most tools)
 * to 16k (planner/generate), with roughly 1-2k of prompt each. At a ~4.5k
 * average that is on the order of 7M tokens per week worst case, and the real
 * figure will be well under it because the planner is one call among many.
 * Raise or lower this single constant once you have a week of real numbers —
 * nothing else needs to change, and the endpoint returns a clear 429 with the
 * capacity screen at the ceiling rather than failing oddly.
 */
export const DEMO_PER_IP: RateLimit = { limit: 12, windowSeconds: 600 }
export const DEMO_WEEKLY_LIMIT = 1500

export const RATE_LIMITS: ReadonlyMap<string, RateLimit> = new Map<string, RateLimit>([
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
