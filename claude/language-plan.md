# MTT — Localization Plan (Spanish first)

Author: Claude (Cowork session) · Written 2026-08-29 · Status: **planned, not started**

Supersedes the "Language architecture" section of `claude/ai-model-routing-plan.md`
and the first draft of this file. Phase 1 of two; `claude/vision-upload-plan.md`
is Phase 2 and depends on nothing here.

**Scope, decided 2026-08-29:** a teacher picks a language at setup and *both* the
app interface and the AI-generated content are in that language. Surface:
**dashboard + marketing site.** Transactional email and Stripe-facing copy are
out of scope for this phase.

---

## What this replaces

The first draft of this plan — and the original section in the routing doc —
covered only the **AI output** language: thread a "respond in {language}"
instruction into the model call so lesson plans come back in Spanish. The
interface stayed English.

That is not what the product needs. A teacher who selects Spanish and gets Spanish
lesson plans inside an English app has not been given a Spanish product. This plan
covers both, because they are one setting from the teacher's point of view.

The output-language half is small and mostly unchanged. The interface half is the
real work, and nothing for it exists yet.

---

## What is actually there

Verified 2026-08-29.

**No localization infrastructure at all.** No i18n library in `package.json`. No
`i18n` block in `next.config.js`. No `[locale]` route segment. No messages or
locales directory. Every user-facing string is a literal in a component.

**Rough scale of the string extraction**, by grep across `app/` and `components/`
(239 `.tsx` files):

| | count |
|---|---|
| JSX text nodes | ~1,466 |
| toast titles / descriptions | ~854 |
| `placeholder=` | ~260 |
| `aria-label=` | ~102 |

Call it **~2,700**. Treat that as an order of magnitude, not a count — the grep
misses strings held in variables, option arrays and constants, and it catches some
things that are not user-facing. The real number comes out of the extraction pass
in Section 3.

**69 pages**: 41 dashboard, 9 blog, 8 legal, 4 auth, 1 onboarding, plus
`our-story`, `parents`, `schools`, `demo`, `portal` and the landing page.

**Middleware already exists and is not ours to displace.** `middleware.ts`
delegates to `updateSession` in `lib/supabase/middleware.ts` — Supabase SSR session
refresh, running on nearly every request. Locale middleware has to compose with
it, not replace it. This is the single most likely place for this project to
break auth in a way that is hard to reproduce locally.

**AI routing is already in place** (`eb43c69`, verified 2026-08-29) and
`lib/ai/deepseek.ts` already has `AIRequestOptions.language` and `applyLanguage()`
wired into all five entry points. **No route passes it** — the parameter is dead
code, and the four Bilingual routes are paying `qwen/qwen3.8-max` at $2.00/$6.00
per Mtok to produce English. The output half of this plan is mostly connecting
something that already exists.

---

## Decisions

**1. Store a locale code, not a language name.** `profiles.locale` holding `'en'`
/ `'es'`, not `'English'` / `'Spanish'`. Every i18n library keys catalogs on
locale codes; the AI prompt needs a display name, which is a lookup from the code.
Storing display names now means a second migration and a backfill later. This
reverses the first draft of this plan, which specified `output_language text
DEFAULT 'English'` — that was written when the scope was output-only.

**2. One setting drives both.** The teacher's `locale` sets the interface language
*and* the language the AI writes their working documents in. They are not two
preferences; nobody wants a Spanish interface generating English rubrics.

**3. Family-facing language stays separate and stays per-message.** A family's
home language is not the teacher's interface language. The four Bilingual routes
take a `recipient_language` chosen at generation time, defaulting to the teacher's
locale. No family roster is being invented — `parent_contacts` and
`communication_logs` are contact *logs*, one row per event, and `students` has no
parent fields at all. See Section 6.

**4. `next-intl`.** The de-facto App Router choice; supports both URL-prefixed and
cookie-resolved locales, which the routing decision below depends on. Version and
Next 15.5 compatibility to be pinned during Section 1.

**5. Spanish first, structured for more.** Locale list in one exported constant.
Adding a third locale should be a catalog file and one array entry, not a code
change.

**5a. Which Spanish — decided 2026-08-29.** Three separate things, deliberately
not conflated:

- **Locale code: plain `es`.** One catalog file, clean `/es/...` URLs, no variant
  fragmentation. A region code in the URL buys nothing and makes adding locales
  later messier.
- **`hreflang`: `es-US`.** The audience is teachers in US schools, so the SEO
  signal should say so. The tag carries the region; the locale code does not need
  to.
- **Writing style: Latin American Spanish.** No `vosotros`, no Spain-specific
  vocabulary. Mexican-origin families are by far the largest Spanish-speaking
  population in US elementary schools, with Central American, Puerto Rican,
  Dominican and Cuban communities behind them — neutral Latin American Spanish
  serves all of them; Peninsular Spanish serves none of them well.

This is a translator instruction plus one SEO tag, not a schema decision, so it is
cheap to revisit. Terminology still wants Criste's review before ship — see open
items.

**6. Blog article bodies are not translated by this project.** See "Content
policy" below — this is a deliberate scope line, not an omission.

---

## Routing — decided 2026-08-29

**Prefix for marketing, cookie for the dashboard.**

Marketing and legal pages move under `app/[locale]/`, because SEO requires
distinct URLs and `hreflang` needs somewhere to point. The 41 dashboard pages
stay exactly where they are and read the locale from a cookie — they sit behind
login, they are not indexed, and nobody needs to share `/es/planner`.

The reason for the split is risk, not effort. Moving the dashboard under a locale
segment would make every internal `Link`, `redirect()` and `router.push()`
locale-aware, and the ones that would bite are the auth callbacks, the Stripe
checkout return URLs, and the demo's browser-scoped plan ownership. A broken
redirect there costs a paying teacher their session. Marketing routes carry no
such risk, so that is where the prefix goes.

The cost is two mechanisms: `i18n/request.ts` must resolve the locale from the
URL segment when there is one and from the cookie otherwise. That is supported,
but it is the custom part of this build and it is why Section 1 is a spike rather
than an install.

---

## Content policy — what gets translated

**Translated:** all UI chrome. Nav, buttons, form labels, placeholders, toasts,
validation and error messages, empty states, settings, onboarding, the marketing
pages' own copy, legal page copy.

**Not translated by this project (confirmed 2026-08-29):** the eight blog article
bodies. They are
hardcoded long-form TSX — `app/blog/<slug>/page.tsx` each holding its own inline
content — and they are SEO assets written for English search intent. Machine
translation would produce weak Spanish content competing for keywords nobody
searches, and Google treats it accordingly. Blog *chrome* (nav, cards, CTAs,
category labels) is translated; article bodies stay English until there is a
reason to commission Spanish articles written natively.

**Consequence for SEO:** `hreflang` must only ever point at a page that actually
exists in that locale. `app/sitemap.ts` and `app/robots.ts` become locale-aware
and must not advertise Spanish URLs for untranslated articles. Getting this wrong
is worse than having no Spanish pages at all.

**One rule to carry into the Spanish catalog:** `CLAUDE.md` bans two marketing
claims — "for new teachers" / "new elementary teachers" and "used in 46 countries"
— removed 2026-08-23 as wrong and unverified. They must not reappear in Spanish
translation. Whoever writes the catalog needs to know this; a translator working
from an old English string would reintroduce them silently.

---

## Build order

Eight sections. **Stop after each, report what changed and what was verified, wait
for `continue`.** This is a large project on a live product and it is exactly the
kind of thing that goes wrong when it is rushed as one pass.

**Section 1 — Spike: routing and middleware.**
Install and pin `next-intl`. Prove the two hard parts on a throwaway branch before
anything else is built: (a) locale middleware composed with Supabase
`updateSession` without breaking session refresh, and (b) whichever routing option
you pick above — for B specifically, that `i18n/request.ts` can resolve from a URL
segment on marketing routes and from a cookie on dashboard routes.
*Verify: log in, hit a dashboard page, hit a marketing page in both locales, and
confirm the session survives all four. If it does not, this is where the plan
changes — not three sections later.*

**Section 2 — Migration 012 and the locale source of truth.**
```sql
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS locale text NOT NULL DEFAULT 'en';
```
`001_prevent_profile_tampering.sql` blocks by explicit column list —
`subscription_status`, `subscription_tier`, `subscription_id`,
`subscription_period_end`, `trial_ends_at`, `stripe_customer_id`, `id` — so a new
column needs no trigger change and no service-role JWT. `PreferencesForm` already
updates `profiles` from the browser client, which is the proof.
Then `pnpm db:generate` and a `lib/i18n/locale.ts` helper that resolves the active
locale (profile for signed-in, cookie/`Accept-Language` otherwise) and maps code →
display name for the AI prompt.
*Verify: column present, existing profiles read `'en'`, a browser-client update of
the field succeeds.*

**Section 3 — Extraction pass: dashboard.**
The bulk of the work. Pull every literal out of `app/(dashboard)` and its
components into `messages/en.json`, namespaced by feature. English catalog first —
Spanish comes after, so a bad extraction is caught while the strings are still
readable.
Do it **feature by feature with a typecheck between**: planner, activities,
emergency toolkit, documents, settings, shared components. Not 41 pages in one
pass.
*Verify per feature: `pnpm typecheck`, `pnpm lint`, and the pages render
identically to before. This section must produce zero visible change in English.*

**Section 4 — Extraction pass: marketing, legal, auth, onboarding.**
Same method. Includes moving these routes under `[locale]` if you picked B, or
finishing the move if you picked A.
*Verify: `pnpm build`, every marketing route renders, sitemap and robots still
correct.*

**Section 5 — Spanish catalog.**
`messages/es.json`. Translation quality matters more than speed here — this is the
product's voice for every Spanish-speaking teacher. Your wife is MTT's product
validator for K-5 instincts; Spanish education terminology has real
regional variation ("grado" vs "curso", how "sub plans" is said in a US school
serving Spanish-speaking families) and it is worth a native-speaking teacher's eye
before it ships.
*Verify: every key in `en.json` has an `es.json` counterpart — enforce with a test,
not a review. Missing keys should fail CI, not fall back silently in production.*

**Section 6 — AI output language.**
The small half. Thread the teacher's locale into the ~30 Pro and Lite routes as
`language` on the existing options object:
```ts
{ tier: 'pro', json: true, language }
```
**Pro (16):** `activities/generate`, `ai/refine`, `ai/reflection`,
`ai/reflection-insights` (both calls), `emergency/behavior-plan`, `incident`,
`medical`, `referral-template`, `rubric`, `standards-filler`, `sub-bundle`,
`sub-plans`, `planner/generate`, `planner/materials`, `planner/regenerate-day`,
`planner/regenerate-subject`.
**Lite (13):** `emergency/batch-tasks`, `calming-strategies`, `coverage`,
`data-meeting`, `pacing`, `pacing-triage`, `priority`, `reset-toolkit`,
`room-reset`, `supply-list`, `generate-emergency-solution`, `generate-newsletter`,
`generate-runsheet`. **Plus** `documents/generate` for its Lite and Pro categories.

`demo/generate` is excluded deliberately — anonymous, IP rate-limited, no
`user.id`, no profile to read. It stays English. (Unrelated but worth fixing while
that file is open: it is Pro tier with `maxDuration = 60` against a 240s Pro client
timeout, so its AbortController can never fire. Every other Pro route declares 300.)

Batch the edits — planner, then `ai/*`, then activities + documents, then emergency
Pro, then Lite — with a typecheck between. Thirty near-identical edits in one pass
is how a wrong variable name reaches production.
*Verify: set a test profile to `'es'`, generate one Pro and one Lite document.
Spanish prose, English JSON keys — the key caveat is already handled inside
`applyLanguage()`; this confirms it holds against a real model response.*

**Section 7 — The family language picker.**
Four routes take an optional `recipient_language` (`z.string().trim().min(1).max(50).optional()`),
passed as `language` into the Bilingual call, defaulting server-side to the
teacher's locale.

| Route | Surface |
|---|---|
| `emergency/parent-email` | `app/(dashboard)/emergency/communication/email-templates.tsx` |
| `emergency/conference-kit` | `app/(dashboard)/emergency/communication/conference-kit.tsx` |
| `generate-email` | `components/communication/template-library.tsx` |
| `documents/generate` (permissions category only) | `components/documents/document-generator.tsx` |
| `emergency/translate` | already has `target_language` — **no change** |

`translation-helper.tsx` already has exactly this Select; the shared
`components/ui/language-select.tsx` is that pattern lifted out.
On `documents/generate`, show the picker only when the resolved category is
`permissions` — the one Bilingual category, and the client already sends `category`
when the filter is not `all`.
*Verify: generate once in Spanish and once untouched on each surface. Confirm
`api_usage` shows `qwen/qwen3.8-max` and the output language matches the pick —
the first real test that the Bilingual tier does anything.*

**Section 8 — Setup, settings, SEO.**
Locale `<Select>` in `components/onboarding/onboarding-form.tsx` beside grade
level, written into the same `profiles` update the form already performs. Same in
`components/settings/preferences-form.tsx` — note that form writes the
`preferences` **jsonb blob** while `locale` is a real column, so the update payload
needs both, not a new key inside the blob. Then `hreflang` tags, locale-aware
`sitemap.ts` and `robots.ts`, and `<html lang>` driven by the active locale.
*Verify: `pnpm build`, `pnpm test`, full round trip — set Spanish at onboarding,
confirm the interface and a generated lesson plan are both Spanish without a
redeploy. Validate hreflang against the untranslated blog articles specifically.*

---

## Open items

- **Criste's terminology review before the Spanish catalog ships.** Not the
  locale code — the words. Spanish education vocabulary varies regionally ("grado"
  vs "curso"; how "sub plans", "specials", "pull-out" and "IEP" are actually said
  in a US school serving Spanish-speaking families). A native-speaking K-5 teacher
  catches in an hour what a translator gets subtly wrong. This blocks Section 5,
  not Sections 1-4, so the build can start without it.
- **Locale switching for signed-out visitors.** A teacher evaluating MTT has no
  profile row. Cookie plus `Accept-Language`, presumably, but the interaction with
  the marketing prefix needs deciding in Section 1.
- **Existing users on rollout.** Everyone defaults to `'en'` and sees no change.
  Worth deciding whether Spanish gets announced in-product or just appears.
- **`generate-runsheet` and `generate-emergency-solution` have no callers** —
  no component references either route. They will be threaded with the rest for
  consistency, but check whether they are dead code worth deleting instead.
- **Demo account.** `app/demo` is public and anonymous. Decide whether the demo is
  localized or English-only; if localized, `lib/demo/policy.ts` route lists may
  need locale-prefixed paths.
- **CI gate for catalog parity.** Section 5 specifies it; make sure it actually
  lands, because a silently missing key is the failure mode that reaches
  production and looks like a bug in the app rather than a gap in a JSON file.

---

## Hard rule reminder

All AI access stays on OpenRouter (+ Ollama for local, + LLMAI as a gateway only
when an Anthropic model is specifically needed). Never route through the Anthropic
API or SDK directly — standing cost-structure rule.
