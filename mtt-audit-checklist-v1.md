# My Teachers Toolbox — Audit Checklist v1

Generated: 2026-06-22  
Auditor: Claude (Cowork)  
Scope: Security, correctness, hygiene, ops readiness  

Walk this list top-down. Fix the first failure before moving to the next item.  
Mark an item `[x]` only after a real verification command confirms it.

---

## 1. Secrets & Environment

- [ ] **CRITICAL** `.env.local` is not tracked in git  
  Verify: `git ls-files .env.local` → must return nothing  
  Status: `.gitignore` includes `.env*.local` — needs git confirmation

- [ ] **CRITICAL** No secret keys appear in git history  
  Verify: `git log --all -p | grep -E "sk_live|sk_test|service_role|OPENROUTER_API_KEY" | head -5`  
  Must return nothing

- [x] **HIGH** `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_APP_URL` are both defined but serve the same purpose  
  `lib/ai/deepseek.ts` uses `NEXT_PUBLIC_SITE_URL` for the OpenRouter HTTP-Referer header.  
  `app/api/stripe/checkout/route.ts`, `stripe/portal/route.ts`, `standards/search/route.ts` use `NEXT_PUBLIC_APP_URL`.  
  Both are in `.env.example`. This is a split that will silently differ in prod if one is set and the other is not.  
  Fix: Consolidate to one var (recommend `NEXT_PUBLIC_APP_URL`); update `deepseek.ts` and remove the other from `.env.example`.  
  Verify: `grep -r "NEXT_PUBLIC_SITE_URL" app/ lib/ --include="*.ts" --include="*.tsx"` → zero results after fix

---

## 2. Authentication & Authorization

- [ ] **CRITICAL** All AI routes have auth guard (`supabase.auth.getUser()` + 401)  
  Spot-check: `planner/generate`, `generate-newsletter`, `activities/generate`, `documents/generate`, `ai/refine`, `emergency/sub-plans`, `emergency/behavior-plan`  
  Current status: all 7 checked — PASS  
  Verify remaining routes: `grep -rL "auth.getUser" app/api --include="route.ts"` → should only return webhook/portal/auth routes

- [ ] **CRITICAL** All AI routes that call the AI also call `requireActiveSubscription`  
  Verify: routes that import `generateWithAI/generateWithClaude/generateSimple/generateStream` must also import `requireActiveSubscription`  
  Current status: spot-check PASS (no AI routes missing the gate found)  
  Command: `for f in $(grep -rl "generateWithAI\|generateWithClaude\|generateSimple\|generateStreamWithAI" app/api --include="route.ts"); do grep -L "requireActiveSubscription" "$f"; done`  
  Must return nothing

- [ ] **HIGH** `requireActiveSubscription` correctly handles all status values  
  Current status: covers `active`, `past_due` (3-day grace), `paid`, `premium`, `admin` (legacy), `trialing`, `null` race condition  
  Verify by reading `lib/supabase/subscription.ts` — no unhandled status value returns `null` (allow) incorrectly

- [ ] **HIGH** Subscription gate on non-AI data routes  
  Routes like `planner/section`, `planner/update-day`, `curriculum/[id]`, `communication/logs`, `teams/**` store/serve user data but may not need the AI gate  
  Verify: confirm each data-only route either (a) relies on RLS, or (b) checks auth+subscription explicitly  
  Pick 5 data routes and confirm: `head -30 app/api/curriculum/route.ts app/api/communication/logs/route.ts app/api/teams/grade/route.ts`

---

## 3. Database & RLS

- [x] **CRITICAL** `check_rate_limit` RPC function exists in the database  
  The middleware calls `supabase.rpc('check_rate_limit')` on every POST to 35+ AI paths.  
  This function is **not present in any migration file** (`grep -r "check_rate_limit" supabase/` → nothing).  
  If the function doesn't exist in the live DB, all rate limiting silently fails (middleware is fail-open — logs error, allows request).  
  Fix: Create the migration for `check_rate_limit` (or confirm it was created directly in Supabase dashboard and backfill the migration).  
  Verify: `grep -r "check_rate_limit" supabase/migrations/` → must return a result after fix

- [~] **CRITICAL** RLS is enabled on all user-data tables — migration 007 written; MUST be applied to live DB and verified against dashboard  
  No `ENABLE ROW LEVEL SECURITY` or `CREATE POLICY` statements found in any migration file.  
  The `prevent_profile_tampering` trigger protects writes to sensitive columns, but trigger-only protection does **not** prevent row reads by other users if RLS is off.  
  Verify: In Supabase dashboard → Table Editor → each table → confirm RLS is ON  
  Tables to check at minimum: `profiles`, `lesson_plans`, `usage_tracking`, `api_usage`, `stripe_webhook_events`, `subscription_history`, `notifications`  
  Fix if off: Add a migration that enables RLS and sets appropriate policies (SELECT: `user_id = auth.uid()`)

- [~] **HIGH** `lib/types/database.ts.bak` and `lib/types/database.ts.tmp` are tracked in git  
  Verify: `git ls-files lib/types/database.ts.bak lib/types/database.ts.tmp` → returns both files  
  Fix: `git rm lib/types/database.ts.bak lib/types/database.ts.tmp` then add `*.bak` and `*.tmp` to `.gitignore`  
  Verify after fix: `git ls-files lib/types/*.bak lib/types/*.tmp` → nothing

- [ ] **MEDIUM** All 5 migrations are present and account for known schema objects  
  Current migrations: 001 (prevent_profile_tampering trigger), 002 (webhook idempotency), 003 (profile preferences), 004 (usage tracking indexes), 005 (payment failed grace)  
  `check_rate_limit` function and RLS policies are absent — see CRITICAL items above

---

## 4. Stripe & Payments

- [ ] **HIGH** Webhook signature verification fires before any business logic  
  Current status: `stripe.webhooks.constructEvent` called at top of POST handler — PASS  
  Verify: read `app/api/stripe/webhook/route.ts` lines 1-60

- [ ] **HIGH** Webhook idempotency is atomic  
  Current status: `upsert(..., { ignoreDuplicates: true })` on `stripe_webhook_events` with UNIQUE on `stripe_event_id` — PASS  
  Verify: `grep -A5 "claimed" app/api/stripe/webhook/route.ts`

- [ ] **HIGH** Trial abuse prevention: second checkout cannot grant a new trial  
  Current status: `checkout/route.ts` checks `alreadyTrialed = !!profile?.trial_ends_at` and omits `trial_period_days` if set — PASS  
  Verify: `grep "alreadyTrialed" app/api/stripe/checkout/route.ts`

- [ ] **HIGH** `resolveSubscriptionPeriodEnd` handles both Stripe API versions (acacia + basil)  
  Current status: reads `current_period_end` from both top-level and item-level — PASS  
  Verify: `grep -A20 "resolveSubscriptionPeriodEnd" app/api/stripe/webhook/route.ts`

- [ ] **MEDIUM** Stripe portal route is authenticated  
  Verify: `head -30 app/api/stripe/portal/route.ts` — must show `auth.getUser()` + 401

---

## 5. TypeScript & Code Quality

- [ ] **HIGH** `any` violations — 17 files contain `: any`  
  CLAUDE.md rule: "no `any`"  
  Files with violations:  
  - `app/(dashboard)/documents/documents-client.tsx`  
  - `app/(dashboard)/emergency/planning/planning-client.tsx`  
  - `app/(dashboard)/planner/[id]/edit/edit-lesson-plan-client.tsx`  
  - `app/(dashboard)/team/students/[id]/student-detail-client.tsx`  
  - `app/api/activity/route.ts`  
  - `app/api/ai/reflection-insights/route.ts`  
  - `app/api/planner/materials/route.ts`  
  - `lib/ai/prompts/runsheet-generation.ts`  
  - `lib/export/lesson-plan-exporter.ts`  
  - `lib/export/pdf-generator.ts`  
  - `lib/export/pdf-generators.ts`  
  - `components/activities/activity-filters.tsx`  
  - `components/communication/conference-prep.tsx`  
  - `components/dashboard/ai-reflection-coach.tsx`  
  - `components/dashboard/recent-plans.tsx`  
  - `components/documents/document-generator.tsx`  
  - `components/settings/privacy-form.tsx`  
  Fix: Work through each file, replace `: any` with specific types or `unknown` + narrowing  
  Verify after each file: `pnpm typecheck`

- [ ] **HIGH** Typecheck passes clean  
  Verify: `pnpm typecheck` → zero errors  
  (Note: run from the repo root; requires Node + deps installed)

- [ ] **HIGH** Lint passes clean  
  Verify: `pnpm lint` → zero errors, zero warnings  

---

## 6. Input Validation

- [ ] **HIGH** All POST/PATCH/PUT routes use `parseRequestBody` with a Zod schema  
  Current pattern: `lib/validation/request.ts` exports `parseRequestBody` — used in `planner/generate`, `generate-newsletter`, `stripe/checkout`  
  Find unvalidated routes: `grep -rL "parseRequestBody\|z\.object\|z\.string" app/api --include="route.ts"` then inspect each  
  Any route that calls `.json()` directly without schema validation is a gap

- [ ] **MEDIUM** Input size limits are enforced on all AI prompts  
  Large user-supplied inputs (teacher notes, lesson context, etc.) passed to DeepSeek must be truncated or size-validated before being included in prompts  
  Check: `grep -r "slice\|substring\|max_length\|maxLength\|z.string().max" app/api/planner app/api/emergency app/api/generate-newsletter --include="*.ts"` — confirm limits exist

---

## 7. Rate Limiting

- [ ] **CRITICAL** `check_rate_limit` RPC actually exists in the live database — see item 3  
  Until resolved: rate limiting is effectively disabled for all 35+ AI endpoints

- [ ] **MEDIUM** Rate limit policy (10 POST/min/user) is sufficient for cost control  
  DeepSeek V3 at $0.27/$1.10 per 1M tokens: 10 lesson plan requests/min could run up meaningful cost under abuse  
  Assess: is 10/min tight enough, or should heavy routes (planner/generate, sub-bundle) have stricter per-route limits?

---

## 8. Repo Hygiene

- [ ] **HIGH** `My-Teachers-Toolbox.zip` is tracked in git (repo root)  
  Verify: `git ls-files My-Teachers-Toolbox.zip` → returns the file  
  Fix: `git rm My-Teachers-Toolbox.zip`, add `*.zip` to `.gitignore`  
  Verify after: `git ls-files *.zip` → nothing

- [~] **HIGH** `lib/types/database.ts.bak` and `lib/types/database.ts.tmp` tracked in git — see item 3

- [ ] **HIGH** Add `*.bak` and `*.tmp` to `.gitignore`  
  Verify: `grep -E "\*.bak|\*.tmp" .gitignore` → must return both patterns after fix

- [ ] **MEDIUM** No README.md exists  
  Verify: `ls README.md` → file not found  
  Fix: Create `README.md` with project description, stack, getting started, env vars, scripts

---

## 9. CI / Automation

- [ ] **HIGH** No GitHub Actions CI exists  
  Verify: `ls .github/workflows/` → directory missing  
  Fix: Create `.github/workflows/ci.yml` that runs `pnpm typecheck`, `pnpm lint`, and tests on push/PR to main  
  Verify after: push a commit, confirm CI run appears in GitHub Actions tab

- [ ] **HIGH** No test infrastructure  
  `package.json` has no `test` script. No test files found anywhere.  
  Fix (minimum): Add Vitest, write tests for the highest-risk logic: `requireActiveSubscription`, `requireUsageAvailable`, and `check_rate_limit` behavior  
  Verify: `pnpm test` → runs and passes

---

## 10. Work Documentation

- [ ] **MEDIUM** No WORKLOG.md  
  CLAUDE.md requires session-level dev log entries before reporting completion  
  Fix: Create `WORKLOG.md` and seed it with a first entry for this audit session

- [ ] **MEDIUM** No CHANGELOG.md  
  Fix: Create `CHANGELOG.md` (Keep a Changelog format) with an `[Unreleased]` section

---

## Summary

| Severity | Count | Done |
|---|---|---|
| CRITICAL | 4 | 0 |
| HIGH | 13 | 0 |
| MEDIUM | 6 | 0 |
| **Total** | **23** | **0** |

### CRITICAL items (fix first)
1. `check_rate_limit` RPC missing from migrations — rate limiting non-functional
2. RLS policies not in migrations — table-level read isolation unverified
3. `any` violations (17 files) — CLAUDE.md rule violation; typecheck may be masking real errors
4. Env secret scan — confirm no secrets in git history

### Fix order
Walk top-down. Item 1 in each section before item 2. Do not skip.
