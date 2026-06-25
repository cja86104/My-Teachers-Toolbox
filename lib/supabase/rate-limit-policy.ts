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
