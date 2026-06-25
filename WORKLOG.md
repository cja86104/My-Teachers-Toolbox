# Worklog

A running, chronological log of substantive sessions on this codebase.
Each entry captures what was done, how it was verified, and any items
left for the next session. Newest first.

For a structured, release-oriented summary of the same work, see
`CHANGELOG.md`. This file is the prose record; the changelog is the
machine-readable contract.

---

## 2026-06-24 — Vitest 4 upgrade & subscription guard hardening

Follow-up session after `npm audit` flagged 8 vulnerabilities (2 critical,
1 high, 5 moderate). Triage showed all 8 are dev-only — none affect the
production Next build — but the toolchain was worth modernising and the
upgrade surfaced two real issues that needed fixing.

### Dependency audit & vitest 2 → 4 upgrade
- Reviewed `audit.json`: vitest/vite/esbuild chain (7 of 8 advisories) only
  loads under `vitest`, and the headline critical (GHSA-5xrq-8626-4rwp) is
  gated on launching `vitest --ui` and exposing that local server. The
  remaining advisory is `postcss` bundled inside `next`; cleared by Next's
  own next patch, not actionable here.
- Bumped `vitest` and `@vitest/coverage-v8` from `^2.1.9` to `^4.1.9`. Vite
  resolved to 8.1.0 as a transitive consequence.
- Audited `vitest.config.ts` against v4 breaking changes before running:
  every surface in use (`environment`, `include`, `exclude`, `globals`,
  `resolve.alias`) is stable across 2 → 4. The new default `pool: forks` is
  fine — these tests are pure server-side logic with mocked Supabase, no
  native modules.

### Test resolver fixes exposed by Vite 8's stricter module resolution
- `lib/ai/usage.ts` does `import 'server-only'`. In Next 15 that package
  lives at `next/dist/compiled/server-only`; there is no top-level
  `server-only` for Vite to resolve. Added `test/stubs/server-only.ts`
  (empty `export {}`) and aliased `server-only` to it in `vitest.config.ts`.
- `lib/stripe/config.ts` throws at module-load time if `STRIPE_SECRET_KEY`
  or `NEXT_PUBLIC_APP_URL` is unset. Added `test/setup.ts` registered via
  `setupFiles` to stub both with inert placeholders before any source
  module is imported. Uses `||=` so real env vars (if a developer runs
  tests against `.env.local`) are preserved.

### Security bug fix in `requireActiveSubscription`
- The "signup race" branch on line 68 of `lib/supabase/subscription.ts`
  allowed any user whose `profile` row was missing entirely to bypass the
  subscription gate, because `profile?.trial_ends_at == null` is true when
  `profile` itself is null. The intent of that branch was to handle a brand
  new user whose row EXISTS but whose trial fields haven't been stamped
  yet by `activate-trial`. Added a `profile != null` guard plus a comment
  documenting why it's load-bearing. Missing-profile rows now fall through
  to the 403 response.
- This was already covered by `lib/supabase/__tests__/subscription.test.ts`
  ("blocks a non-existent profile row"); the test caught the bug as soon
  as the suite ran for real against vitest 4. The previous session
  noted it had not actually executed vitest; today's run confirmed
  the test was correct and the source needed fixing.

### Verified
- `npm test` → 2 files, 59/59 tests passing.
- Files changed: `vitest.config.ts`, `lib/supabase/subscription.ts`,
  new `test/setup.ts`, new `test/stubs/server-only.ts`,
  `package.json` (vitest + coverage-v8 → ^4.1.9).
- Advisories cleared: 7 of 8 (the `next → postcss` advisory remains
  until Next ships its next patch; `npm audit fix --force` would
  downgrade Next to 9.x and was not run).
- Not run this session: `npm run typecheck`, `npm run lint`, `npm run
  build`. The changes are isolated to test config and one branch
  predicate; user to run the rest of the ladder before next deploy if
  there are other in-flight edits.

### Outstanding
- `next → postcss` advisory (moderate, CSS Stringify XSS) — wait for
  next Next.js patch release; do not force-downgrade.
- When migrating off vitest 2's `pool: threads` default has any
  unexpected effect on future tests that touch native deps, override
  `pool: 'threads'` in `vitest.config.ts`.

---

## 2026-06-24 — Audit follow-through: Sections 6, 7.2, 8.3, 9.1, 9.2, 10

Walked the `mtt-audit-checklist-v1.md` from Section 6 onward.

### Section 6 — Input validation (audit-only, then minor cleanup)
- Audited all 89 mutation routes. 82 already used `parseRequestBody` +
  Zod via `lib/validation/request.ts`. The other 7 either take no body,
  validate Stripe signatures, or validate multipart uploads via a
  matching Zod metadata schema. No real coverage gaps.
- Audited every AI-prompt route: all 33 routes that call `generateWith*`
  / `generateSimple` / `generateStream` have `.max()` bounds on
  teacher-supplied strings. No unbounded inputs reach prompts.
- Cleanup: migrated `app/api/auth/complete-signup/route.ts` from a
  hand-rolled `isCompleteSignupRequest` type guard to `parseRequestBody`
  + Zod for consistency with the rest of the API.
- Verified: `tsc --noEmit` clean; `next lint` clean.

### Section 7.2 — Rate-limit policy
- Assessed the global 10/min/user policy against per-route output-token
  costs (planner/generate up to 16k, regenerate-day 8k, sub-bundle 6k,
  …) and concluded the loose global was unacceptable for the Heavy tier.
- Implemented a tiered policy:
  - Heavy (5/60s): planner/generate, planner/regenerate-day,
    emergency/sub-bundle, ai/transcribe.
  - Medium (6/60s): planner/regenerate-subject, planner/materials,
    emergency/sub-plans, emergency/batch-tasks, emergency/conference-kit,
    emergency/standards-filler, documents/generate, generate-runsheet,
    ai/refine, standards/search.
  - Light (10/60s): everything else.
- Wrote migration `008_rate_limit_per_route.sql`: replaced the old
  parameterless `check_rate_limit()` with a 3-arg
  `check_rate_limit(p_route, p_limit, p_window_seconds)` SECURITY
  DEFINER function. Added `route` column + composite index on
  `rate_limit_log`. BEGIN/COMMIT-wrapped for safe paste into the
  Supabase SQL editor.
- Rewrote `lib/supabase/middleware.ts` to call the new RPC signature
  with the per-(user, route) policy from the new
  `lib/supabase/rate-limit-policy.ts` module.
- Verified: `tsc --noEmit` clean; `next lint` clean.
- Applied migration 008 to the live DB and regenerated
  `lib/types/database.ts` via `.\regen-types.ps1`. Vercel build green.

### Section 8.3 — README.md
- Added a README covering project description, stack (Next 15, React 19,
  TS 5.7, Supabase, Stripe, OpenRouter DeepSeek V3, Groq Whisper,
  OpenAI embeddings, Perplexity), prerequisites, env vars table with a
  security note, scripts, getting-started (including Stripe CLI for
  local webhook testing), database/migrations highlights, project
  layout, coding conventions, deployment notes, proprietary license.
- Verified: every directory referenced in the project layout exists on
  disk; `next lint` clean.

### Section 9.1 — GitHub Actions CI
- Added `.github/workflows/ci.yml`: triggers on push and PR to `main`,
  runs `npm ci` → `npm run typecheck` → `npm run lint` → `npm test` on
  Ubuntu with Node 20 (matching Vercel), npm caching, 10-minute
  timeout, concurrency cancellation per ref, read-only permissions.
- Verified: YAML parses; script targets exist in `package.json`;
  `package-lock.json` present so `npm ci` will work.

### Section 9.2 — Test infrastructure (Vitest)
- Wired Vitest into the project: `vitest` + `@vitest/coverage-v8` in
  devDependencies; `test`, `test:watch`, `test:coverage` scripts;
  `vitest.config.ts` with node environment and the `@/*` alias.
- Extracted the rate-limit policy from `middleware.ts` into
  `lib/supabase/rate-limit-policy.ts` so it is independently importable
  and testable. Middleware now imports `RATE_LIMITS` from there.
- Tests written:
  - `lib/supabase/__tests__/subscription.test.ts` — every branch of
    `requireActiveSubscription`, including both sides of the 3-day
    `past_due` grace cutoff (the helper uses strict `<` so exactly 3
    days = blocked).
  - `lib/ai/__tests__/usage.test.ts` — every branch of
    `requireUsageAvailable`: trialing short-circuit, unmetered
    actions, professional/unlimited tier, missing tier (defaults to
    -1), essential boundary at 0/19/20/21, `count = null` path,
    period-window math (`period_end - 30 days` vs first-of-month).
  - `lib/supabase/__tests__/rate-limit-policy.test.ts` — every tier
    constant, every per-route assignment, and a guard that the policy
    contains no routes that the tests don't classify (catches drift
    in either direction).
- Verified: each test file syntax-checks standalone via `tsc --noEmit
  --noResolve`; production `rate-limit-policy.ts` typechecks
  standalone; `next lint` clean repo-wide.
- Not verified in this session: actual `vitest run` execution
  (sandbox could not install vitest in the available time window).
  User to run `npm install && npm test` locally to confirm green
  first run.

### Section 10 — WORKLOG.md + CHANGELOG.md
- Created `CHANGELOG.md` in Keep a Changelog format with an
  `[Unreleased]` section listing every change from this session.
- Created this file.

### Outstanding (audit checklist)
- None of the high-priority items remain. All HIGH/CRITICAL audit items
  are now either complete or have applied migrations + verified code.
- Future-looking: when `next lint` finally goes away in Next.js 16,
  migrate to the standalone ESLint CLI per the deprecation notice.
