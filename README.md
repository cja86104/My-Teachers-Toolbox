# My Teachers Toolbox

Production Next.js + Supabase SaaS for elementary teachers. Lesson planning, sub plans, parent communication, classroom management, and grade-team collaboration — backed by AI generation for the heavy lifting.

## Tech stack

- **Framework:** Next.js 15 (App Router) on React 19
- **Language:** TypeScript 5.7 (strict; no `any` allowed per project rules)
- **Database / auth / storage:** Supabase (Postgres + RLS, SSR cookies, Storage buckets)
- **Payments:** Stripe (Checkout + Customer Portal + webhooks)
- **AI providers:**
  - OpenRouter → DeepSeek V3 (`deepseek/deepseek-chat`) for text generation, with `novita` and `fireworks` fallback
  - Groq Whisper Large V3 for voice transcription
  - OpenAI `text-embedding-3-small` for embeddings
  - Perplexity Sonar Pro (via OpenRouter) for live standards search
- **Styling:** Tailwind CSS 3
- **Validation:** Zod on every mutation route via `lib/validation/request.ts`
- **Document parsing:** `pdf-parse` and `mammoth` for curriculum uploads

## Prerequisites

- Node.js 20+ (matches Vercel's runtime)
- npm (this repo uses `package-lock.json`)
- A Supabase project (free tier is enough for dev)
- A Stripe account (test mode is enough for dev)
- API keys for OpenRouter, OpenAI, and Groq

## Environment variables

Copy `.env.example` to `.env.local` and fill in your keys:

```
cp .env.example .env.local
```

Required variables (full list and inline notes live in `.env.example`):

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key (client-side) |
| `SUPABASE_SERVICE_ROLE_KEY` | Service-role key (server-only; bypasses RLS) |
| `NEXT_PUBLIC_APP_URL` | Public app URL (e.g. `http://localhost:3000` in dev) |
| `OPENROUTER_API_KEY` | DeepSeek V3 + Perplexity calls |
| `OPENAI_API_KEY` | Embeddings only |
| `GROQ_API_KEY` | Voice transcription (Whisper) |
| `STRIPE_SECRET_KEY` | Stripe API |
| `STRIPE_WEBHOOK_SECRET` | Verifies inbound Stripe webhooks |
| `STRIPE_ESSENTIAL_PRICE_ID` | Essential-plan Stripe price ID |
| `STRIPE_PROFESSIONAL_PRICE_ID` | Professional-plan Stripe price ID |

`SUPABASE_SERVICE_ROLE_KEY` and all `STRIPE_*` values must never be exposed to the client. Only variables prefixed `NEXT_PUBLIC_` are safe to ship to the browser.

## Scripts

```
npm run dev             # start the Next.js dev server on :3000
npm run build           # production build
npm run start           # serve the production build
npm run lint            # next lint (ESLint)
npm run typecheck       # tsc --noEmit (strict typecheck, no emit)
npm test                # vitest (run-once) — unit tests in lib/**/__tests__
npm run test:watch      # vitest watch mode
npm run test:coverage   # vitest with v8 coverage
```

Helper PowerShell scripts at the repo root:

- `.\regen-types.ps1` — regenerate `lib/types/database.ts` from the live Supabase schema. Backs up the existing file, validates the output, and only promotes on success. Requires `supabase login` and the Supabase CLI.
- `.\typecheck.ps1` — wrapper around `npm run typecheck` that groups errors by file.

## Getting started (local dev)

1. Clone and install:
   ```
   git clone <repo-url>
   cd My-Teachers-Toolbox
   npm install
   ```
2. Configure env vars per the section above.
3. Apply Supabase migrations to your project (see **Database** below).
4. Run the dev server:
   ```
   npm run dev
   ```
5. Visit `http://localhost:3000`.

For Stripe webhooks in local dev, use the Stripe CLI:

```
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

Copy the `whsec_...` signing secret it prints into `STRIPE_WEBHOOK_SECRET`.

## Database

Schema lives in `supabase/migrations/`. Apply migrations in numbered order via the Supabase SQL editor or `supabase db push`. Numbering is sequential — apply gaps before later ones.

Highlights:

- `001` — `prevent_profile_tampering` trigger that locks subscription/billing columns to the service role.
- `002` — Stripe webhook idempotency via `UNIQUE INDEX` on `stripe_event_id`.
- `005` — `payment_failed_at` timestamp backing the 3-day grace window on `past_due`.
- `006` — base rate-limit log table + initial `check_rate_limit` RPC.
- `007` — RLS policies for all user-data tables (28 tables).
- `008` — per-route tiered rate limits via new `check_rate_limit(p_route, p_limit, p_window_seconds)` signature. See `lib/supabase/middleware.ts` for the tier map.

After applying schema changes, regenerate the TypeScript types:

```
.\regen-types.ps1            # PowerShell (Windows)
# or, direct invocation:
npx supabase gen types typescript --project-id <project-id> > lib/types/database.ts
```

## Project layout

```
app/                  # Next.js App Router — routes, pages, API handlers
  api/                # 96 route handlers (AI, billing, teams, portal, etc.)
  (auth)/             # login, signup, password reset
  (dashboard)/        # 41 authenticated dashboard pages
  (legal)/            # privacy, terms, refund, etc.
  (onboarding)/       # first-run onboarding flow
  blog/               # public blog
  parents/            # public parent-facing landing
  portal/             # parent/student access-code portal (public)
components/           # shared React components (ui/, planner/, emergency/, ...)
hooks/                # client-side React hooks
lib/                  # server + shared utilities
  ai/                 # OpenRouter / Groq / Perplexity clients
  supabase/           # server, client, admin, middleware helpers
  stripe/             # Stripe config + helpers
  validation/         # parseRequestBody + Zod helpers
  types/              # generated Supabase types
  supabase/__tests__/ # vitest tests for subscription + rate-limit policy
  ai/__tests__/       # vitest tests for usage cap
memory/               # working notes (brand colors, conventions)
supabase/migrations/  # SQL migrations
middleware.ts         # auth gate + per-route rate limiting
```

## Conventions

- **No `any`.** Use `unknown` + narrowing or define a real type. Enforced by `tsc --noEmit`.
- **Mutation routes use `parseRequestBody` + Zod.** See `lib/validation/request.ts`. Field length and array length must be bounded with `.max(...)` on anything user-supplied that flows into a prompt.
- **Auth + subscription gating** on every non-public, non-webhook route: `supabase.auth.getUser()` + `requireActiveSubscription` (`lib/supabase/subscription.ts`).
- **Subscription/billing columns** can only be written by the service role. Use the admin client for those writes.
- **Per-route rate limits** are enforced in `middleware.ts`. Heavy routes (planner generate, sub-bundle, transcribe) are tightest; lighter prompts are looser. Update the `RATE_LIMITS` map when adding a new AI route.

See `CLAUDE.md` for the section-by-section workflow expected when making changes and `CLAUDE-CODE-BRIEF.md` for the broader engineering brief.

## Deployment

Production is deployed on Vercel:

- Push to `main` → Vercel builds (Next.js build + typecheck).
- Set all env vars in the Vercel project settings (Production scope).
- Stripe webhook endpoint in the Stripe dashboard points to `<your-domain>/api/stripe/webhook`. The `STRIPE_WEBHOOK_SECRET` must match the endpoint's signing secret.

## License

Proprietary. All rights reserved.
