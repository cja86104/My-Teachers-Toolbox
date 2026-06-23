# MTT Audit Session Handoff — 2026-06-22

## Project
My Teachers Toolbox (`C:\Users\cja86\Desktop\My-Teachers-Toolbox`)
Next.js 15, React 19, TypeScript strict, Supabase, Stripe, OpenRouter/DeepSeek,
OpenAI TTS, Zod validation, Vercel hosting.

## What was done this session

### Files changed
| File | Change |
|---|---|
| `lib/ai/deepseek.ts` | `NEXT_PUBLIC_SITE_URL` → `NEXT_PUBLIC_APP_URL` (line 109) |
| `app/api/standards/search/route.ts` | `NEXT_PUBLIC_SITE_URL` → `NEXT_PUBLIC_APP_URL` (line 24) |
| `.env.example` | Removed `NEXT_PUBLIC_SITE_URL` line |
| `app/.env.example` | Removed `NEXT_PUBLIC_SITE_URL` line |
| `.gitignore` | Added `*.bak` and `*.tmp` patterns |
| `supabase/migrations/006_rate_limit.sql` | NEW — creates `rate_limit_log` table + `check_rate_limit()` RPC |
| `supabase/migrations/007_rls_policies.sql` | NEW — ENABLE RLS + policies for all 28 tables |
| `mtt-audit-checklist-v1.md` | NEW — 23-item audit checklist with current status |

### What was verified
- `.env.local` not in git ✓
- No real secrets in git history ✓
- `NEXT_PUBLIC_SITE_URL` zero remaining uses ✓
- All AI routes have auth guard + subscription gate ✓
- Stripe webhook: signature, idempotency, trial abuse prevention all confirmed ✓
- `My-Teachers-Toolbox.zip` not tracked (`.gitignore` covers it) ✓

## What still needs your manual action

### 1. Apply the two new migrations
Either run `supabase db push` from the repo root, or paste each file's SQL
into Supabase dashboard → SQL Editor.

**IMPORTANT for 007:** If RLS policies already exist on these tables (set up
in the dashboard directly), the migration will error on duplicate policy names.
Before running, check Supabase → Authentication → Policies for each table.
If policies already exist, either:
  (a) Drop the old ones first, then run 007, or
  (b) Remove the already-existing CREATE POLICY lines from 007

### 2. Untrack scratch files (index.lock blocked sandbox)
```
git rm --cached lib/types/database.ts.bak lib/types/database.ts.tmp
git commit -m "chore: untrack scratch type files"
```

### 3. Commit all session changes
```
git add supabase/migrations/006_rate_limit.sql
git add supabase/migrations/007_rls_policies.sql
git add .gitignore .env.example app/.env.example
git add lib/ai/deepseek.ts app/api/standards/search/route.ts
git commit -m "fix: rate limit migration, RLS policies, env var consolidation"
git push
```

## Where to pick up next session

**File to open:** `mtt-audit-checklist-v1.md`
**First unchecked item:** Section 5 — `any` violations (17 files)

Tell Claude:
> "Continue the MTT audit. The checklist is at mtt-audit-checklist-v1.md.
> Start on Section 5 — the `any` violations. Work one file at a time,
> run pnpm typecheck after each."

### The 17 files with `: any` violations
Start in this order (API routes first, then lib, then components):
1. `app/api/activity/route.ts`
2. `app/api/ai/reflection-insights/route.ts`
3. `app/api/planner/materials/route.ts`
4. `app/(dashboard)/documents/documents-client.tsx`
5. `app/(dashboard)/emergency/planning/planning-client.tsx`
6. `app/(dashboard)/planner/[id]/edit/edit-lesson-plan-client.tsx`
7. `app/(dashboard)/team/students/[id]/student-detail-client.tsx`
8. `lib/ai/prompts/runsheet-generation.ts`
9. `lib/export/lesson-plan-exporter.ts`
10. `lib/export/pdf-generator.ts`
11. `lib/export/pdf-generators.ts`
12. `components/activities/activity-filters.tsx`
13. `components/communication/conference-prep.tsx`
14. `components/dashboard/ai-reflection-coach.tsx`
15. `components/dashboard/recent-plans.tsx`
16. `components/documents/document-generator.tsx`
17. `components/settings/privacy-form.tsx`

After `any` violations are clear, next items are:
- Section 6: Input validation gaps (`parseRequestBody` coverage)
- Section 9: CI setup (`.github/workflows/ci.yml`)
- Section 10: WORKLOG.md + CHANGELOG.md

## Key repo facts for next Claude instance

- **CLAUDE.md rule**: Never use Write/Edit tools on files in this project.
  Always use `mcp__workspace__bash` with heredoc or `sed`.
- **CLAUDE.md rule**: No `any`. No placeholders. Treat every change as production.
- **CLAUDE.md rule**: Work in sections, stop after each, wait for "continue".
- **Test command**: `pnpm typecheck` and `pnpm lint` (no test suite yet).
- **Supabase admin client**: `lib/supabase/admin.ts` — has `server-only` guard,
  creates fresh client per call with service_role key.
- **Subscription gate**: `lib/supabase/subscription.ts` `requireActiveSubscription()`
- **AI client**: `lib/ai/deepseek.ts` — OpenRouter/DeepSeek, 90s timeout,
  provider fallback chain (deepseek → novita → fireworks).
- **Rate limiting**: middleware calls `supabase.rpc('check_rate_limit')` —
  function now exists in migration 006, must be applied to live DB.
- **Migrations**: 001–007. 006 and 007 are new this session, not yet pushed.
