# Changelog

All notable changes to My Teachers Toolbox are recorded here.

This project follows the [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
format and uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

Categories: Added · Changed · Deprecated · Removed · Fixed · Security.

## [Unreleased]

### Added
- README.md covering project description, tech stack, prerequisites, env
  vars, scripts, getting-started, database/migrations highlights, project
  layout, conventions, and deployment notes.
- GitHub Actions CI workflow (`.github/workflows/ci.yml`) that runs
  `npm ci` → `npm run typecheck` → `npm run lint` → `npm test` on push and
  pull request to `main`. Concurrency cancellation per ref; read-only
  permissions; Node 20 to match Vercel.
- Vitest test infrastructure: `vitest.config.ts` with node environment and
  `@/` alias mirroring `tsconfig.paths`; `vitest` + `@vitest/coverage-v8`
  dev dependencies; `test`, `test:watch`, and `test:coverage` scripts.
- Unit tests for subscription gating (`requireActiveSubscription`) covering
  every status branch and both sides of the 3-day `past_due` grace cutoff.
- Unit tests for usage cap (`requireUsageAvailable`) covering trialing
  short-circuit, unmetered actions, professional/unlimited tier, the
  exact essential-tier boundary at 20 lesson plans, and the
  `period_end - 30 days` vs `first-of-month` window math.
- Unit tests for the rate-limit policy map covering tier constants, every
  per-route tier assignment, and a guard that the policy contains no
  routes that the tests don't classify (catches drift in either direction).
- Supabase migration `008_rate_limit_per_route.sql` introducing per-route
  tiered rate limits via a new `check_rate_limit(p_route, p_limit,
  p_window_seconds)` SECURITY DEFINER function. Heavy = 5 / 60s, Medium
  = 6 / 60s, Light = 10 / 60s. Per-(user, route) bucketing.
- `lib/supabase/rate-limit-policy.ts` exporting `HEAVY`, `MEDIUM`, `LIGHT`,
  and the `RATE_LIMITS` map so the tier policy is independently testable
  and importable.
- `test/setup.ts` registered via `setupFiles` in `vitest.config.ts` to
  stub `STRIPE_SECRET_KEY` and `NEXT_PUBLIC_APP_URL` before any source
  module is imported under test. Uses `||=` so real env vars are
  preserved when present.
- `test/stubs/server-only.ts` empty stub. `vitest.config.ts` aliases
  `server-only` to it so server-side modules (which mark themselves
  with `import 'server-only'`) can be loaded by tests outside the Next
  bundler.

### Changed
- `lib/supabase/middleware.ts` switched from a single 10/minute bucket
  shared across all AI routes to per-route tiered limits sourced from
  `lib/supabase/rate-limit-policy.ts`. Each (user, route) gets its own
  sliding 60-second budget. Heavy routes (planner generate, transcribe,
  sub-bundle, regenerate-day) are tightest.
- `app/api/auth/complete-signup/route.ts` migrated from a hand-rolled
  `isCompleteSignupRequest` type guard to the shared `parseRequestBody`
  + Zod schema pattern used by every other mutation route. Response
  shape for 400 errors now matches the rest of the API.
- Upgraded `vitest` and `@vitest/coverage-v8` from `^2.1.9` to `^4.1.9`
  (vite resolved to 8.1.0 transitively) to clear 7 of 8 `npm audit`
  advisories. All cleared advisories are dev-only. `vitest.config.ts`
  surfaces in use (`environment`, `include`, `exclude`, `globals`,
  `resolve.alias`) are stable across the major bump; no test code
  changes required.

### Security
- Heavy-cost AI routes now have meaningfully tighter per-user limits,
  reducing the worst-case cost of a single account spamming the most
  expensive endpoints. Limits are enforced before the LLM call.
- Closed a subscription-gate bypass in `requireActiveSubscription`
  (`lib/supabase/subscription.ts`). The "signup race" allowance returned
  `null` (= allowed) when the `profiles` row was missing entirely,
  because `profile?.trial_ends_at == null` is satisfied by `profile`
  itself being `null`. That branch is intended only for rows that
  exist but haven't been stamped with trial fields yet. Added a
  `profile != null` guard and an explanatory comment. Missing-profile
  cases now fall through to the standard 403 response. Covered by the
  pre-existing test `blocks a non-existent profile row (single() returns
  null data)`.

### Fixed
- `vitest` test runs no longer crash at module load on `import
  'server-only'` (Next 15's marker package, only resolvable inside the
  Next bundler) or on top-level `process.env` checks in
  `lib/stripe/config.ts`. Resolved via the `test/stubs/server-only.ts`
  alias and `test/setup.ts` env stub described above. `npm test` now
  loads and executes all suites.

[Unreleased]: https://example.com/compare/HEAD
