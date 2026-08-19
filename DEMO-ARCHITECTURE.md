# Public Live Demo — Architecture & Security Documentation

**Product:** My Teachers Toolbox (myteacherstoolbox.com)
**Feature:** Public live demo at `/demo`
**Status:** Shipped and in production. Verified across desktop web, private/incognito
sessions, and mobile.
**Commit range:** `0eb4e58` → `33c5e34` (41 files, +4,010 / −269)
**Document owner:** Allen Code Co

---

## 0. Why this document exists

This is a due-diligence document. The public demo is the single most externally
visible piece of infrastructure in this product and the one with the most
interesting security properties, because it deliberately hands an authenticated
session to anonymous members of the public.

Anyone evaluating this codebase should be able to answer three questions from this
file alone:

1. What stops a demo visitor from doing damage?
2. What stops a demo visitor from running up an unbounded AI bill?
3. What would break if this were misconfigured, and does it fail open or closed?

The short answers are: a four-layer default-deny fence enforced in middleware; a
two-axis usage cap backed by Postgres; and it fails **closed** in every case — an
unconfigured demo is a disabled demo, not an open one.

---

## 1. What the demo is

A visitor clicks "Open the Live Demo" and lands in the **real application**. Not a
video, not a screenshot gallery, not a sandboxed clone with fake data. The same
pages, the same API routes, the same DeepSeek V3 calls, the same output a paying
subscriber receives.

They can generate a full week of lesson plans, build sub plans, draft parent
emails, search standards, and use the classroom-management tools. What they cannot
do is save, edit, rename, delete, export, regenerate, reach billing, reach account
settings, or touch another visitor's work.

### The design decision

The obvious implementation — build a parallel "demo mode" with mock data and
stubbed responses — was rejected. It produces exactly the watered-down teaser the
demo exists to avoid, and it creates a second code path that drifts from
production and has to be maintained forever.

Instead: **one real Supabase account.**

A single Auth user (`Demo Teacher`) exists with `subscription_status = 'admin'`, so
`requireActiveSubscription()` treats it as fully paid without any special-casing.
Every public visitor is transparently signed into that one account server-side.
There is no demo code path in the product surface at all — the product does not
know it is being demoed. The entire demo is a **fence around one account**, built
as a policy layer that the real routes are unaware of.

The consequence that matters commercially: what a prospective customer sees is,
by construction, what they get. There is no gap between the demo and the product
because there is no demo.

### Alternatives considered and rejected

| Approach | Why rejected |
|---|---|
| Mock/stubbed demo layer | Second code path, drifts from production, defeats the purpose |
| Per-visitor throwaway accounts | Unbounded Auth user growth; no way to cap spend across visitors; email confirmation flow |
| One shared pre-bootstrapped session token, replayed to every visitor | **Disproven.** Supabase refresh tokens are single-use with a 10-second reuse interval; reuse outside that window revokes the entire session. Two concurrent visitors would knock each other out. |
| Per-visitor `signInWithPassword` against the shared account | **Chosen.** Each visitor gets their own independent session and refresh-token chain against the same user. Rate-limit headroom verified below. |

### Rate-limit headroom for the chosen approach

Supabase Auth allows **1,800 requests/hour per IP** to `/auth/v1/token`, with a
token-bucket burst of 30. These are platform limits, not dashboard-configurable.
Because sign-in originates from the Vercel edge (a small set of egress IPs), this
is the binding constraint on demo concurrency, not the Supabase user tier.

The entry route is **cookie-gated**: any visitor who already has a session
short-circuits before `signInWithPassword` is ever called. In practice one visitor
costs one token request for their whole session, not one per page.

If the limit is hit anyway, `error.status === 429` redirects to `/demo?status=capacity`
with a plain-English message — never a stack trace, never a hang.

---

## 2. Request lifecycle

```
Visitor clicks CTA
      │
      ▼
GET /api/demo/start?section=<slug>          app/api/demo/start/route.ts
      │  • resolve section slug → destination path
      │  • cookie gate: already has a session? skip sign-in
      │  • signInWithPassword(DEMO_ACCOUNT_EMAIL, DEMO_ACCOUNT_PASSWORD)
      │  • IDENTITY ASSERTION: signed-in id must === DEMO_ACCOUNT_ID
      │        ↳ mismatch ⇒ signOut({scope:'local'}) and refuse
      │  • 429 from Auth ⇒ /demo?status=capacity
      │  • all responses Cache-Control: no-store
      ▼
302 → /planner  (or whichever section)
      │
      ▼
lib/supabase/middleware.ts  — runs on EVERY request
      │
      ├─ 1. isDemoAccount(user.id)?  ── no ──▶ normal app, untouched
      │        │ yes
      │        ▼
      ├─ 2. checkDemoAccess(path)        default-deny path allowlist
      │        allow │ block_api(403 JSON) │ redirect_hub │ redirect_exit
      │        ▼
      ├─ 3. isDemoWriteBlocked(path, method)   ⇒ 403 demo_locked
      │        ▼
      ├─ 4. shouldMeterDemoRequest(path, method)
      │        ⇒ check_demo_usage()  ⇒ 429 demo_capacity  (per-IP / weekly)
      │        ▼
      └─ 5. Cache-control: no-store on every authenticated response
               ▼
        Real production route runs. Real AI call. Real output.
```

The ordering is deliberate and is the part most worth reviewing. See §3.5.

---

## 3. The security fence

### 3.1 Layer 0 — identity guard (`lib/supabase/demo.ts`)

Edge-safe (no `server-only`, no `node:crypto`). Memoizes and validates the
configured UUID.

```ts
getDemoConfig(): DemoConfig          // memoized, validates UUID shape
isDemoAccount(userId): boolean       // never throws — safe in middleware
requireDemoAccountId(): string       // throws — for cron/scripts only
demoLockedResponse(): NextResponse   // structured 403
DEMO_LOCKED_CODE = 'demo_locked'
```

**Fail-closed property:** if `DEMO_ACCOUNT_ID` is unset, `isDemoAccount()` returns
`false` for everyone and the `/demo` entry route refuses to mint a session. The
demo is disabled. It is *not* possible to end up with a demo session that the
fence does not recognise — that would be an unrestricted login to a real account,
and it is the single worst failure mode this feature has. The configuration is
structured so that failure cannot occur.

**403, not 401.** A `401` on an authenticated route causes the Supabase client to
attempt a token refresh, which is both wasted work and a way to burn refresh
tokens. Blocked demo actions return `403`.

### 3.2 Layer 1 — default-deny path allowlist (`lib/demo/policy.ts`)

The core of the fence. **Nothing is reachable unless it is named.**

- **10** allowed page prefixes
- **35** allowed API prefixes — derived by auditing the actual `fetch()` calls in
  the ten demo sections, not by guessing
- **4** exit-intent paths (`/login`, `/signup`, `/signout`, `/settings/subscription`)

```ts
checkDemoAccess(path): 
  | { kind: 'allow' }
  | { kind: 'block_api' }                        // 403 JSON — never a redirect
  | { kind: 'redirect_hub' }                     // → /demo
  | { kind: 'redirect_exit'; next: string }      // → sign-out, then /signup
```

**Segment-aware matching.** A prefix matches only when
`path === prefix || path.startsWith(prefix + '/')`. This is what stops
`/api/activities-admin` from inheriting `/api/activities`'s permission, and
`/planner-internal` from inheriting `/planner`'s. Both cases are covered by tests.

**API blocks return JSON, never a redirect.** These paths are reached by `fetch()`.
A `307` to an HTML page surfaces in the browser as an unreadable JSON parse
error rather than something the client can act on.

**Exit-intent is a redirect, not a block.** A visitor clicking "Start free trial"
is the conversion event this whole feature exists to produce. They must be signed
*out* of the shared account first, or the middleware's "already authenticated,
go to dashboard" rule bounces them off the signup form forever.

**Why the demo fence is deliberately NOT gated on `isPublicPath`.** Several routes
are public by design for real signups and dangerous for this account specifically:
`/api/auth/complete-signup` would overwrite the demo profile, and
`/api/auth/activate-trial` would stamp trial fields on it. The fence runs against
every path regardless of public status.

**Architectural benefit worth noting in diligence:** because the allowlist is
default-deny and lives in middleware rather than in individual route handlers, a
newly added API route is *automatically* unreachable by the demo until someone
deliberately allowlists it. The safe state is the default. This is the opposite of
the usual pattern, where a new route is exposed until someone remembers to guard it.

### 3.3 Layer 2 — write / export block

**14** rules, each carrying `match: 'exact' | 'subtree'`. The distinction is load-
bearing: `POST /api/activities` (save) is blocked while `POST /api/activities/generate`
(generate) stays open. A subtree rule would have killed the generator.

Blocked: save, rename, delete, update-day, update-subject, section edits,
regenerate-day, regenerate-subject, PDF export, and the settings-persisting
endpoints (`coverage-settings`, `schedule-changes`, `sub-feedback`,
`parent-contacts`, `sub-readiness`).

Open: every generation route.

The product decision embedded here — confirmed against live visitor behaviour —
is that a demo visitor gets **one real generation and the full real result**, but
cannot chain unlimited follow-up AI calls by hammering regenerate.

**Enforced in middleware, not in the UI.** A hidden button is not a control. This
fires regardless of what the client sent, so calling `/api/planner/export/[id]`
directly with curl gets exactly the same answer as clicking Export PDF.

**Two client-side exports required separate handling.** `jsPDF` and
`window.print()` never touch the server, so middleware cannot see them. They are
gated at the component level via `useDemoGate()` in
`app/(dashboard)/planner/[id]/lesson-plan-client.tsx` and
`app/(dashboard)/emergency/sub-readiness/sub-plans-generator.tsx`. This is
documented explicitly because it is the one place where the "enforce on the
server" rule genuinely could not apply, and a reviewer should know it was
considered rather than missed.

### 3.4 Layer 3 — planner ownership isolation (`lib/demo/plan-ownership.ts`)

Every demo visitor shares one account, so without this every visitor would see
every other visitor's lesson plans. The planner is the most-used tool in the
product; showing it as empty or faked was not acceptable.

**Mechanism:** an HMAC-signed, httpOnly cookie holding the UUIDs of the plans that
*this browser* created.

```ts
COOKIE_NAME       = 'mtt_demo_plans'
MAX_TRACKED_PLANS = 20
SIGNING_CONTEXT   = 'mtt-demo-plan-ownership:v1:'
```

- Signed with `DEMO_IP_HASH_SALT`, under a **distinct domain-separation prefix**
  from the usage limiter (`mtt-demo-usage:v1:`), so a signature from one subsystem
  can never be replayed as a valid token in the other despite the shared secret.
- `timingSafeEqual` with a length pre-check — Node's `timingSafeEqual` *throws* on
  a length mismatch rather than returning false, which is a classic way to turn a
  comparison into a 500.
- Requires **no schema change** and no new table. The plans are real rows in
  `lesson_plans`; only visibility is filtered.

Applied at:
- `app/api/planner/generate/route.ts` — `recordOwnedPlanId(lessonPlanId)` after
  creation. Deliberately **not** wrapped in try/catch: if ownership cannot be
  recorded, that is a real failure and should surface, not silently produce a plan
  the visitor can never see again.
- `app/(dashboard)/planner/page.tsx` — `filterToOwnedPlans()`
- `app/(dashboard)/planner/[id]/page.tsx` — `demoOwnsPlan()` or `notFound()`

Verified in production: a plan created in one browser is a 404 in a private window.

### 3.5 Layer 4 — usage caps (`lib/demo/usage-caps.ts` + migration 010)

Two axes:

| Axis | Limit | Purpose |
|---|---|---|
| Per-IP | **12 generations / 10 minutes** | Stops one visitor hammering the app |
| Whole-account weekly | **1,500 generations / 7 days** | Hard ceiling on total AI spend. Per-IP limits do nothing against rotating IPs; this one does. |

Constants live in `lib/supabase/rate-limit-policy.ts` (`DEMO_PER_IP`,
`DEMO_WEEKLY_LIMIT`) alongside the authenticated tiers, so the whole rate policy
is in one reviewable file.

**Edge-safe by construction.** The existing `lib/supabase/anon-rate-limit.ts` uses
`node:crypto` and cannot run on Edge. This module uses **Web Crypto**
(`crypto.subtle.importKey` + `sign`) so the cap can be enforced in middleware,
before the request reaches a route.

**Raw IPs are never stored.** They are HMAC'd with `DEMO_IP_HASH_SALT` under the
`mtt-demo-usage:v1:` context prefix. `demo_usage_log` holds hashes only.

**Fails closed.** An `unavailable` verdict (RPC missing, DB unreachable) *denies*.
This matched the anonymous limiter's behaviour rather than the authenticated
limiter's log-and-allow, and it was validated in production the hard way: the
demo correctly refused to run when migration 010 had not yet been applied. The
failure mode worked exactly as designed.

**Why the metering gate runs last.** It is the only demo gate that **writes** —
`check_demo_usage` records the request in the act of allowing it. Running it
before the allowlist or the write-block would mean a visitor repeatedly clicking a
blocked Save button would burn the shared weekly budget without ever reaching a
model. Ordering here is a cost-control decision, not a style preference.

**`shouldMeterDemoRequest` is derived, not a second list.** It is defined as:
POST, under `/api`, not `/api/demo`, allowlisted, and not write-blocked. There is
no separate metering list to drift out of sync with the allowlist.

#### Migration `010_demo_usage_caps.sql`

Creates `demo_usage_log` and the `check_demo_usage` SECURITY DEFINER function.

The security property that matters: **identity is derived from `auth.uid()` inside
the function body, never passed as a parameter.** That is precisely what makes
`GRANT EXECUTE ... TO authenticated` safe — a caller cannot claim to be someone
else. The table itself has **no RLS policies at all**; the function is the only
path in.

Per-IP is checked before weekly, so a single abusive client is stopped without
consuming the shared budget. Pruning runs at
`GREATEST(v_window, interval '7 days')` so the weekly counter is never truncated
by the shorter per-IP window.

---

## 4. Data lifecycle — nightly wipe

`app/api/cron/demo-wipe/route.ts`, scheduled in `vercel.json` at `0 7 * * *` (UTC).

Authenticated by `CRON_SECRET` compared with `timingSafeEqual`. **The route refuses
to run when the secret is unset** — it deletes rows, and an unauthenticated
delete endpoint is not something to leave to a default.

Deletes children deepest-first — `subject_lessons` → `daily_lessons` →
`lesson_plans` — so the wipe is correct regardless of whether cascade rules are in
place. Then eight user-scoped tables:

```ts
type PublicTableName = keyof Database['public']['Tables']
const USER_SCOPED_TABLES = [
  'activities', 'sub_feedback', 'sub_readiness_settings', 'coverage_settings',
  'schedule_changes', 'parent_contacts', 'communication_logs', 'incidents',
] as const satisfies readonly PublicTableName[]
```

The `as const satisfies` is not decoration. It keeps the literal string union
intact for the Supabase client's generated types while still proving at compile
time that all eight names are real tables. Annotating this as `readonly string[]`
widens the literals and breaks the build — which it did, once, and is why the
pattern is called out here.

### What the wipe deliberately does NOT delete

This list is as important as what it does delete:

| Not wiped | Why |
|---|---|
| `demo_usage_log` | Wiping it nightly would reset the weekly budget every night — **7× the intended spend ceiling.** |
| `api_usage`, `api_usage_logs`, `usage_tracking` | The cost record. Deleting it destroys the evidence of what the demo actually costs. |
| `rate_limit_log` | Abuse-protection state. |
| `profiles` | The demo account's own profile row. Deleting it breaks the account. |

---

## 5. The ten demo sections

`lib/demo/sections.ts` is the single canonical list, read by four consumers: the
entry route (slug resolution), the middleware allowlist, the `/demo` hub, and the
landing-page Showcase. Adding a section is one edit.

| Slug | Path |
|---|---|
| `sub-readiness` | `/emergency/sub-readiness` |
| `communication` | `/emergency/communication` |
| `planning` | `/emergency/planning` |
| `coverage` | `/emergency/coverage` |
| `sel` | `/emergency/sel` |
| `management` | `/emergency/management` |
| `assessment` | `/emergency/assessment` |
| `planner` | `/planner` |
| `activities` | `/activities` |
| `standards` | `/standards` |

Titles and descriptions for the seven emergency sections are copied verbatim from
the production `categories` array so the demo hub and the real app never disagree.

---

## 6. Configuration

### Environment variables

All server-only. **None of these may ever be prefixed `NEXT_PUBLIC_`.**

| Variable | Purpose |
|---|---|
| `DEMO_ACCOUNT_ID` | UUID of the shared Auth user. Unset ⇒ demo disabled. |
| `DEMO_ACCOUNT_EMAIL` | Login email for the entry route. |
| `DEMO_ACCOUNT_PASSWORD` | Login password. Read server-side only; never sent to the browser. |
| `DEMO_IP_HASH_SALT` | HMAC key for IP pseudonymisation **and** plan-ownership signing (domain-separated). |
| `CRON_SECRET` | Bearer token for the nightly wipe. Unset ⇒ wipe refuses to run. |

### Edge runtime constraint — read this before changing env vars

Middleware runs on the Edge runtime, where **environment variables are inlined at
build time by static analysis.** Two consequences that have both bitten this
project:

1. `process.env.X` must be a **literal property access**. A computed lookup
   (`process.env[name]`) resolves to `undefined` at runtime. There is no error —
   it silently reads as unset, which for a fail-closed system means silently
   disabled.
2. **Adding or changing a variable in Vercel requires a redeploy.** Saving it in
   the dashboard is not enough. A demo that "stops working after you added the
   env var" is almost always a missing redeploy.

### Provisioning the account

```bash
node scripts/create-demo-account.mjs
```

Dependency-free (hand-rolled `.env.local` parser), **idempotent**, creates the
Auth user and the `profiles` row, reads both back, asserts nine fields, and prints
the env block to paste.

Seeded values are not arbitrary — they are chosen to satisfy real production
validators:
- `DEMO_GRADE_LEVEL = '3'` matches a `GRADE_LEVELS` option value in `StandardsSearch`
- `DEMO_STATE = 'Virginia'` is accepted by `normalizeStateForSearch`

The demo is therefore fixed at 3rd grade. This is intentional and is reflected in
the landing-page copy.

---

## 7. Deployment runbook

Order matters. Steps 1 and 2 are both fail-closed, so getting them wrong produces
a disabled demo rather than an exposed one — but it does produce an outage.

1. **Apply migration `010_demo_usage_caps.sql` in Supabase.** Do this *before*
   deploying. The usage check fails closed, so if the RPC is missing every
   generation is refused and the demo shows "temporarily unavailable." *(This
   exact sequence caused a live incident on 18 Aug 2026 — see §9.)*
2. **Set all five env vars in Vercel, then redeploy.** Edge inlining means the
   values are not live until a build runs.
3. **Verify the cron is registered.** `vercel.json` declares
   `/api/cron/demo-wipe` at `0 7 * * *`.
4. **Smoke test, in this order:**
   - `/demo` loads without a session
   - clicking a section signs in and lands on the real page
   - a generation completes and returns real output
   - Save / Export returns the trial-CTA dialog, not an error toast
   - "Start free trial" reaches `/signup` **signed out**
   - a second, private-window visitor cannot see the first visitor's plans

### Rollback

Unset `DEMO_ACCOUNT_ID` in Vercel and redeploy. The demo disables itself
completely; the rest of the product is untouched. No migration rollback is
required — `demo_usage_log` and `check_demo_usage` are inert when nothing calls
them.

---

## 8. Verification evidence

### Policy assertions

The path allowlist, write-block and metering predicate were each executed against
an assertion harness. Current result, re-run at the time of writing:

```
PATH-ALLOWLIST PASS 126  FAIL 0
WRITE-BLOCK    PASS  32  FAIL 0
METERING       PASS  26  FAIL 0
```

Coverage includes: all 10 sections and their nested/trailing-slash variants; all
35 audited API routes; every §5 blocked page and API; conversion-intent paths;
prefix-leak cases (`/planner-internal`, `/api/activities-admin`, `/api/demo-admin`);
and path-traversal attempts (`/api/emergency/../account/delete`,
`/planner/../settings/subscription`).

### Test suite

`lib/demo/__tests__/policy.test.ts` — **31 `it()` blocks** across three describe
groups, encoding the adversarial QA pass as executable tests. Total suite: **244
tests**.

### Production validation

Ran live for approximately 48 hours before sign-off, exercised via public web,
private/incognito windows, and mobile. Cross-visitor plan isolation, session
separation, write-blocking, and the exit-to-signup path were all confirmed against
real traffic.

### Honest limitations

- Full verification was run against a clean checkout on 19 Aug 2026:
  `npm ci` → `npm run typecheck` (exit 0) → `npm run lint` (exit 0, two
  pre-existing `<img>` warnings in landing components) → `npm test`
  (**266 passed / 266**) → `npm run build` (exit 0, all routes compiled).
- The build check required one sandbox-only substitution: `next/font/google`
  cannot reach `fonts.googleapis.com` from the verification environment, so
  `app/layout.tsx`'s `Inter` import was shimmed **in the throwaway copy only**.
  The repository file is unmodified.
- **CI has not run since 17 Aug 2026.** Commit `5b39dd6` overwrote
  `.github/workflows/ci.yml` with `.gitattributes` content. The workflow file must
  be restored. This is called out rather than quietly fixed because a buyer
  checking the Actions tab will see the gap.

---

## 9. Security decisions and incidents log

Findings resolved during the build. Each represents a real defect that was caught
and closed, and each is listed because "no issues found" is not a credible claim.

| # | Finding | Resolution |
|---|---|---|
| 1 | `supabase.auth.signOut()` defaults to `scope: 'global'` — it terminates every session on every device for that user. Called from the **browser** in `header.tsx`, so middleware cannot intercept it. One demo visitor signing out would have logged out every concurrent demo visitor worldwide. | Fixed at the call site: `signOut({ scope: 'local' })` in both the demo exit route and the real sign-out. |
| 2 | `NextResponse.redirect` preserves the HTTP method (307). `POST /api/demo/exit-to-signup` would have redirected into `POST /signup` → 405. | Changed to **303**, which forces GET. |
| 3 | `exit-to-signup` accepts GET, making it reachable by a cross-site image tag — a logout-CSRF. | Only signs out when `isDemoAccount(user?.id)` is true, so it cannot be used to log out a real user. `next` is validated against an exact-match `Set(['/signup','/login'])`. |
| 4 | `rate_limit_log` cannot support a weekly counter — migration 008 prunes it to 60 seconds on every call. | Dedicated `demo_usage_log` table with its own retention (migration 010). |
| 5 | Session survived identity change: signing into a real account from the demo returned the demo page, and the Forward button restored the demo session from the paid account. Two distinct caches — the Next.js Router Cache and the browser bfcache. | `window.location.assign()` in both auth forms (kills Router Cache reuse) **and** `Cache-Control: no-store` on every authenticated middleware response (Chrome and Firefox both decline to bfcache it). This also closes the more serious real-world case: a teacher signing out on a shared classroom computer, and the next person pressing Back. |
| 6 | `mobile-nav.tsx` keeps its own copy of the nav array; without editing it, phone visitors would have seen 11 links to blocked pages. | Demo nav built from `DEMO_SECTIONS` in sidebar, mobile-nav and header alike. |
| 7 | Demo-blocked actions surfaced as raw red error toasts — a conversion killer at the exact moment of highest intent. | `DemoLockedProvider` patches `window.fetch`; on a `demo_locked` / `demo_capacity` response it returns a **never-settling promise** so the caller's own error handler never fires, and renders a non-dismissible trial CTA instead. |
| 8 | **Production incident, 18 Aug 2026.** Demo returned "temporarily unavailable" in production while working in dev. Root cause: migration 010 had not been applied to the production Supabase project. | No code change. The fail-closed design behaved correctly. Runbook §7 step 1 exists because of this. |
| 9 | Build failure: `USER_SCOPED_TABLES` annotated as `readonly string[]` widened the literals and broke the Supabase client overload. | `as const satisfies readonly PublicTableName[]`. |

---

## 10. Cost exposure

The demo's worst case is bounded by the weekly cap, and the bound is small.

**1,500 generations / week**, all routed to DeepSeek V3 (`deepseek/deepseek-chat`)
via OpenRouter. Using the rates in `lib/utils/cost-calculator.ts`
(**$0.32/M input, $0.89/M output**):

- Typical generation: ~1.5k input + ~3k output ≈ **$0.0032**
- Heaviest route (`planner/generate`, 16k output ceiling): ≈ **$0.0150**

Worst case if the entire weekly budget were consumed by the heaviest route:
**1,500 × $0.015 ≈ $22.50/week**. Realistic mix: **$5–8/week**.

`/api/standards/search` is the exception worth knowing about: it routes to
`perplexity/sonar-pro` at **$3/M input, $15/M output** with a 4,096-token ceiling
— roughly **$0.06 per call**, ~20× a DeepSeek generation. It sits inside the
weekly cap like everything else, and as of 19 Aug 2026 it is logged at Perplexity
rates rather than DeepSeek's, so `api_usage.cost_usd` reflects its true cost. It
remains the first place to look if demo spend ever surprises.

---

## 11. File inventory

Verified against `git diff --name-status 0eb4e58^..HEAD`.

### Added (17)

| File | Role |
|---|---|
| `lib/supabase/demo.ts` | Identity guard, Edge-safe. Fail-closed config. |
| `lib/demo/policy.ts` | Default-deny allowlist, write-block, metering predicate. |
| `lib/demo/sections.ts` | Canonical 10-section list; single source for 4 consumers. |
| `lib/demo/plan-ownership.ts` | HMAC-signed per-browser plan isolation. |
| `lib/demo/usage-caps.ts` | Web Crypto IP hashing; two-axis cap; fails closed. |
| `lib/demo/__tests__/policy.test.ts` | 31 tests — adversarial QA as code. |
| `app/api/demo/start/route.ts` | Entry: cookie gate, sign-in, identity assertion. |
| `app/api/demo/exit-to-signup/route.ts` | Conversion exit. 303, local scope, allowlisted destinations. |
| `app/api/cron/demo-wipe/route.ts` | Nightly reset. `timingSafeEqual` on `CRON_SECRET`. |
| `app/demo/page.tsx` | Public hub. Works with JavaScript disabled. |
| `components/demo/demo-locked-provider.tsx` | `useDemoGate()`; fetch interception; trial CTA. |
| `supabase/migrations/010_demo_usage_caps.sql` | `demo_usage_log` + `check_demo_usage`. |
| `scripts/create-demo-account.mjs` | Idempotent provisioning with read-back assertions. |
| `vercel.json` | Cron registration. |
| `.gitattributes` | Line-ending policy (LF; CRLF for Windows-native scripts). |
| `.nvmrc` | `22`. |
| *(this file)* | Architecture documentation. |

### Modified (24)

**Security / core**
`lib/supabase/middleware.ts` (fence, write-block, caps, `no-store`) ·
`lib/supabase/rate-limit-policy.ts` (`DEMO_PER_IP`, `DEMO_WEEKLY_LIMIT`)

**Planner isolation**
`app/api/planner/generate/route.ts` · `app/(dashboard)/planner/page.tsx` ·
`app/(dashboard)/planner/[id]/page.tsx` ·
`app/(dashboard)/planner/[id]/lesson-plan-client.tsx`

**Demo-aware UI**
`app/(dashboard)/layout.tsx` · `components/dashboard/header.tsx` ·
`components/dashboard/sidebar.tsx` · `components/dashboard/mobile-nav.tsx` ·
`app/(dashboard)/emergency/sub-readiness/sub-plans-generator.tsx`

**Auth navigation**
`components/auth/login-form.tsx` · `components/auth/signup-form.tsx`
(both: `router.push` + `refresh` → `window.location.assign`)

**Landing page**
`app/landing-page.tsx` · `app/_landing/Hero.tsx` (orange live-demo panel) ·
`app/_landing/Showcase.tsx` (5 fake mockups → 5 real sections, each linking into
the live demo) · `app/_landing/HowItWorks.tsx` · `app/_landing/TimeMath.tsx` ·
`app/_landing/Pricing.tsx`

**Toolchain**
`package.json` (`engines: node 22.x`) · `package-lock.json` ·
`tailwind.config.ts` (CJS `require` → ESM import) · `.env.example` ·
`.github/workflows/ci.yml` *(currently broken — see §8)* ·
`lib/supabase/__tests__/subscription.test.ts` (fake timers on a pre-existing
1ms-window flake)

---

## 12. Open items

| Item | Status |
|---|---|
| `.github/workflows/ci.yml` restore (Node 22) | **Outstanding.** Workflow files cannot be written remotely; must be pasted manually. |
| `app/_landing/mockups/` | Likely orphaned after the Showcase rebuild. Not deleted — unverified. |
| Naming: `lib/demo/sections.ts` says "Activities Generator"; the app says "Activity Generator" | Cosmetic drift, undecided. |
| Stray `C:\Users\cja86\package-lock.json` | Causes Next.js to infer the wrong workspace root locally. Local only — Vercel unaffected. |
| Usage logging coverage | **Closed 19 Aug 2026.** Was 8 of 35 AI routes, making `api_usage.cost_usd` a systematic undercount. Now every authenticated AI route records through `recordAIUsage()`, including the four streamed routes (which previously had no token data at all — OpenRouter's usage accounting had to be enabled first) and the Perplexity standards route at its own rates. `/api/demo/generate` is deliberately excluded: it is the unreferenced legacy landing endpoint and has no authenticated user to attribute cost to. |

---

*Last updated: 19 August 2026*
