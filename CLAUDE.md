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
- Subscription field updates need a service-role JWT. The `profiles` table has a `prevent_profile_tampering()` trigger. For admin SQL grants, wrap in a transaction and call `SELECT set_config('request.jwt.claims', '{"role":"service_role"}', true);` first.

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

1. Run the most direct validation for the change.
2. Run `pnpm typecheck` for TypeScript and data-shape changes.
3. Run `pnpm lint` for code-style or structural changes.
4. Run `pnpm build` for changes that affect app compilation, routing, or deployability.
5. Run `pnpm test` when unit/integration tests exist for the area changed.
6. Run `pnpm test:e2e` for user-flow changes, auth flows, or anything that must work in the browser.
7. If a step fails, stop and fix that failure before moving up the ladder.

## Repo scripts

This repo supports:
- `pnpm lint`
- `pnpm typecheck`
- `pnpm build`
- `pnpm start`
- `pnpm test` if test infrastructure exists
- `pnpm test:e2e` if Playwright exists
- `pnpm db:generate`
- `pnpm db:migrate`
- `pnpm db:reset`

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