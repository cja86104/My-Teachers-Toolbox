# My Teachers Toolbox — Claude working notes

Production Next.js + Supabase SaaS for elementary teachers. See `CLAUDE-CODE-BRIEF.md` for the AI-speed brief and Allen Code Standards (hard rules: no `any`, no placeholders, complete files, work in sections).

## Important context for any session

**Brand palette is blue/sky.** See [`memory/brand-colors.md`](memory/brand-colors.md) for the full spec, including the established per-category exceptions and the list of off-brand colors (orange/rose/pink/purple/indigo/violet/fuchsia) that should not appear in new chrome.

**Default button is blue.** `components/ui/button.tsx`'s default variant uses `bg-blue-500 hover:bg-blue-600`. Don't override with custom gradients unless the design calls for the canonical `from-blue-500 to-sky-500` brand gradient.

**Subscription field updates need service-role JWT.** The `profiles` table has a `prevent_profile_tampering()` trigger. For admin SQL grants, wrap in a transaction and `SELECT set_config('request.jwt.claims', '{"role":"service_role"}', true);` first.

**Section-by-section workflow.** Per the Allen Code Standards in `CLAUDE-CODE-BRIEF.md`: stop and report after each labeled section; wait for explicit "continue" before moving on.
