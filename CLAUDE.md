# My Teachers Toolbox — Claude working notes

Production Next.js + Supabase SaaS for elementary teachers. See `CLAUDE-CODE-BRIEF.md` for the AI-speed brief and Allen Code Standards. Hard rules: no `any`, no placeholders, complete files, work in sections.


## File editing — ALWAYS use bash/Python, never the Edit/Write tools

The Edit and Write tools truncate files on disk in this repo. Every file change MUST go through bash.

- Use `python3` with `open(path, 'r+')` or `'w'` for any file modification.
- Never call the Edit tool or Write tool on source files.
- To make a targeted change: read with `cat`, build the new content in Python, write atomically.
- Verify after every write: `tail -5 <file>` + `wc -l <file>` to confirm the file is not truncated.
- Then run the typecheck ladder as normal.
### If a file is already truncated (tsc reports unterminated string / unexpected EOF)

Switch to this Python repair pattern — do NOT use Edit or Write:

```python
path = 'path/to/file.ts'
with open(path, 'rb') as f:
    content = f.read()
# Find the last known-good marker before the truncation point
marker = b"last complete line or recognisable string just before the cut"
idx = content.rfind(marker)
# Write everything up to that marker, then append the correct tail
tail = b"...correct completion..."
with open(path, 'wb') as f:
    f.write(content[:idx] + tail)
```

Then verify: `tail -6 <file> && wc -l <file>`



## Core context

- Brand palette is blue/sky. See `memory/brand-colors.md` for the full spec, including established per-category exceptions and the list of off-brand colors that should not appear in new chrome.
- Default button is blue. `components/ui/button.tsx`'s default variant uses `bg-blue-500 hover:bg-blue-600`. Do not override with custom gradients unless the design explicitly calls for the canonical `from-blue-500 to-sky-500` brand gradient.
- Subscription field updates need a service-role JWT. The `profiles` table has a `prevent_profile_tampering()` trigger. For admin SQL grants, wrap in a transaction and call `SELECT set_config('request.jwt.claims', '{"role":"service_role"}', true);` first. Note the trigger blocks by explicit column list (subscription/billing fields and `id`) — a NEW column on `profiles` is user-writable and needs no trigger change.
- AI calls pick a **tier**, never a model id. `lib/ai/deepseek.ts` owns the tier → model mapping (`pro` / `lite` / `bilingual`); `tier` is a required field so the compiler prevents a route falling back to the old hardcoded model. `recordAIUsage` requires the real `model` that served the call — the tiers are priced up to 25x apart and a wrong model id silently misreports spend. See `claude/ai-model-routing-plan.md` for which route belongs to which tier. Vision/multimodal calls do not belong in this module: `ChatMessage.content` is a plain string, not the array-of-parts shape an image or video request needs.

## Localization (Spanish first) — decided 2026-08-29

Full plan in `claude/language-plan.md`. Not built yet. These decisions are locked:

- **One setting drives both.** `profiles.locale` sets the app interface language
  AND the language the AI writes the teacher's working documents in. They are not
  two preferences — nobody wants a Spanish interface generating English rubrics.
- **Store locale codes, never display names.** `'en'` / `'es'`, not `'English'` /
  `'Spanish'`. Catalogs key on codes; the AI prompt looks up the display name from
  the code.
- **Routing: prefix for marketing, cookie for the dashboard.** Marketing and legal
  pages go under `app/[locale]/`. The 41 dashboard pages stay where they are and
  read the locale from a cookie. **Do not move dashboard routes under a locale
  segment** — that makes auth callbacks, Stripe return URLs and the demo's
  browser-scoped plan ownership locale-aware, and a broken redirect there costs a
  paying teacher their session.
- **Library: `next-intl`.**
- **Which Spanish:** locale code `es`, `hreflang="es-US"`, written in neutral Latin
  American Spanish — no `vosotros`, no Spain-specific vocabulary. US elementary
  schools serve mostly Mexican-origin families, with Central American, Puerto
  Rican, Dominican and Cuban communities behind them.
- **Blog article bodies stay English.** They are English-search-intent SEO assets;
  machine translation would compete for keywords nobody searches. Blog chrome IS
  translated. `hreflang` must never point at a Spanish page that does not exist.
- **Family-facing language is separate and per-message.** The four Bilingual-tier
  routes take a `recipient_language` chosen at generation time. A family's home
  language is not the teacher's interface language. There is no family roster in
  the schema — `parent_contacts` and `communication_logs` are contact logs, one row
  per event, and `students` has no parent fields — and this project is not building
  one.

## Marketing/SEO copy — do not reintroduce

These two claims are incorrect and were removed from all titles, descriptions,
Open Graph/Twitter tags, JSON-LD, and the share image on 2026-08-23. Do not
add them back to any marketing or SEO copy:

- **"for new teachers" / "new elementary teachers" / "first year teacher"** —
  the product is for all elementary (K-5) teachers, not specifically new
  ones. This framing undersold the product and was actively wrong.
- **"used in 46 countries"** — unverified claim, removed. Only reintroduce a
  usage-count or country-count claim once there's a real number to back it.

This does not apply to genuine "new teacher" advice inside blog article body
copy (e.g. classroom-management and first-two-weeks posts) — that's
legitimate educational content, not a marketing claim about who the product
is for.

**This applies to translated copy too.** When the Spanish catalog is written,
neither claim may reappear in `messages/es.json` or in any localized title,
description, Open Graph tag or JSON-LD. A translator working from an older English
string would reintroduce them silently, in a language that is slower to
spot-check.

## Required verification

- Treat every change as production-bound.
- No mock data, fake code, placeholder values, or unfinished logic unless explicitly requested and clearly marked temporary.
- Do not use `any`.
- Do not leave files partial or “mostly done.”
- Read the modified file back before claiming the change is complete.
- Run the relevant validation commands after every change.
- If tests exist for the area changed, run them.
- If lint or typecheck is relevant, run them.
- If a command fails, fix the issue and rerun before reporting back.
- Do not claim success without real verification output.

## Testing ladder

Use the narrowest useful checks first, then expand only if needed.

**Chris runs this ladder himself.** An assistant working in this repo should say
which commands to run and why, and not burn a turn running them. Report what
changed and hand off the checks.

1. Run the most direct validation for the change.
2. `npm run typecheck` for TypeScript and data-shape changes.
3. `npm run lint` for code-style or structural changes.
4. `npm run build` for changes that affect app compilation, routing, or deployability.
5. `npm test` when unit/integration tests exist for the area changed.
6. If a step fails, stop and fix that failure before moving up the ladder.

## Repo scripts

**This repo uses npm, not pnpm.** `package-lock.json` is the lockfile; there is no
`pnpm-lock.yaml` and no `packageManager` field. Running pnpm here generates a
competing lockfile — do not.

The full list of scripts that actually exist in `package.json`:

- `npm run dev`
- `npm run build`
- `npm run start`
- `npm run lint`
- `npm run typecheck`
- `npm test` (vitest run)
- `npm run test:watch`
- `npm run test:coverage`

**There is no `db:generate`, `db:migrate`, `db:reset` or `test:e2e` script.** Those
were listed here previously and do not exist. Supabase types are regenerated on
Windows with `.\regen-types.ps1`, which backs up `lib/types/database.ts` and runs
`npx supabase gen types typescript --project-id <id>`. There is no Playwright suite.

Lockfile note: `package-lock.json` churns easily and Chris routinely has to drop it
to get a commit through. Do not treat an unexpected lockfile diff as a code
problem, and do not commit one as part of a feature change.

## Section-by-section workflow

- Work in labeled sections only.
- Stop after each section.
- Report what changed and what was verified.
- Wait for explicit `continue` before moving to the next section.
- Do not combine multiple sections into one rushed response.

## Client-facing answers

A response is client-facing if it is intended to be sent to a client, stakeholder, or end user as a status update, handoff, estimate, or completion note.

Before any client-facing answer, include a short verification summary with:

- Files changed:
- Commands run:
- Results:
- Known limitations:
- Ready for client: yes/no

Rules:
- Do not leave any field blank.
- If nothing changed, say `none`.
- If no commands were run, say `none` and explain why.
- If anything is unverified, list it under `Known limitations`.
- Never mark `Ready for client: yes` unless the result was actually verified in this session.

## Output discipline

- Be concise and factual.
- Do not invent missing details.
- Ask first if a requirement is unclear.
- Do not continue beyond the requested section.