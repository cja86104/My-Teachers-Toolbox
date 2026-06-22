## Verification and testing

- Treat every change as production-bound.
- Never claim completion, readiness, or correctness without fresh verification evidence.
- If you say something works, you must run the command that proves it and read the full output first.
- Do not rely on memory, assumptions, or prior runs.

## Testing ladder

Use the narrowest useful check first, then expand only if needed.

1. Read the relevant file(s).
2. Make the smallest safe change.
3. Read the modified file back.
4. Run the most direct validation for the change.
5. Run `pnpm typecheck` for TypeScript and data-shape changes.
6. Run `pnpm lint` for code-style or structural changes.
7. Run `pnpm build` for compilation, routing, or deployability changes.
8. Run `pnpm test` when unit or integration tests exist for the changed area.
9. Run `pnpm test:e2e` for user-flow changes, auth flows, or anything that must work in the browser.
10. If a step fails, stop and fix it before moving higher on the ladder.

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

## Section workflow

- Work in labeled sections only.
- Stop after each section.
- Report what changed and what was verified.
- Wait for explicit `continue` before moving to the next section.
- Do not combine multiple sections into one rushed response.

## Repo commands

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

## Uncertainty rule

- If a requirement is unclear, ask first instead of guessing.
- Do not invent commands, file paths, data, or behavior.
- If test infrastructure is missing, say so plainly and define the next real verification step.