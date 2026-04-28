# MTT AI Speed Fix — Claude Code Brief

**Status:** PRODUCTION app on Vercel. Live, paid customers. Treat all changes as production deploy.

**Allen Code Standards (HARD RULES — non-negotiable):**
- Complete files only — never snippets, never diffs.
- No `any`, no `as any`, no `@ts-ignore`, no `@ts-expect-error`, no `eslint-disable`, no `ignoreBuildErrors`.
- No mock data, no `example.com`, no `your_api_key`, no placeholders.
- Lint clean before delivery.
- Work in clearly-labeled sections (A → B → C). **Stop after each section. Wait for explicit "continue" before moving to the next.** This means commit + report + halt.

---

## Problem statement

Three issues, in order of impact:

1. **No provider pinning on OpenRouter.** Every AI call uses `deepseek/deepseek-chat` with no `provider` parameter. OpenRouter load-balances across providers based on price, so latency is roulette — sometimes 15s (DeepSeek/Novita), sometimes 90s+ (Lambda/Together). This is the #1 cause of "the AI is taking forever."
2. **No request timeout on AI clients.** If a provider hangs, the SDK request hangs until something kills the function.
3. **Only ONE AI route has `maxDuration` set.** Every other AI route uses Vercel's default (10–15s on Pro for Node serverless), so when OpenRouter is slow, Vercel kills the function before the AI returns.

**Bonus architectural issue:** 18 of ~20 AI routes instantiate `new OpenAI({...})` directly with copy-pasted boilerplate, instead of using the shared `lib/ai/deepseek.ts`. This is what makes "fix it once" actually 18 fixes.

---

## Three sections

### Section A — Shared client: provider pinning + timeouts (1 file)

**Goal:** Rewrite `lib/ai/deepseek.ts` so every consumer of the shared helpers automatically gets:
- Provider order pinned to `["deepseek", "novita", "fireworks"]` with `allow_fallbacks: true`.
- 90-second `AbortController` timeout on every request.
- Cleaner error messages (distinguishing timeouts, provider errors, network errors).
- Same exported function signatures as today (so consumers don't need changes).

**Why fetch instead of OpenAI SDK:** Adding the OpenRouter-specific `provider` field to a request via the OpenAI TypeScript SDK requires either `as any` or `@ts-expect-error` (excess-property check on object literals). Both violate Allen Code Standards. Plain `fetch()` with our own typed interface gives us full type safety, real timeout control, and one less dependency in the AI path. The OpenAI SDK can stay installed for embeddings (`lib/ai/embeddings.ts`) and Groq Whisper (`app/api/ai/transcribe/route.ts`) — those are different APIs and don't need provider routing.

**Required exports (must match exactly — these are imported by 16 routes):**
- `generateWithAI(systemPrompt, userMessage, maxTokens?)` → `Promise<AIResponse>`
- `generateJSONWithAI(systemPrompt, userMessage, maxTokens?)` → `Promise<AIResponse>` (appends JSON-only instruction to system prompt)
- `generateSimple(userMessage, maxTokens?)` → `Promise<AIResponse>`
- `generateStreamWithAI(systemPrompt, userMessage, maxTokens?)` → `Promise<ReadableStream<string>>`
- `generateWithClaude` (alias of `generateWithAI`)
- `generateStreamWithClaude` (alias of `generateStreamWithAI`)
- `MODEL` constant: `"deepseek/deepseek-chat"`
- `AIResponse` interface with `content: string` and `usage: { input_tokens, output_tokens, cache_creation_input_tokens, cache_read_input_tokens }` — keep field names identical, downstream code reads them.

**Implementation requirements:**
- Use `fetch()` with `AbortController`. Timeout = 90 seconds per request.
- POST to `https://openrouter.ai/api/v1/chat/completions`.
- Headers: `Authorization: Bearer ${OPENROUTER_API_KEY}`, `Content-Type: application/json`, `HTTP-Referer: ${NEXT_PUBLIC_SITE_URL || 'https://myteacherstoolbox.com'}`, `X-Title: My Teachers Toolbox`.
- Body includes `provider: { order: ["deepseek", "novita", "fireworks"], allow_fallbacks: true }`.
- Define a TypeScript interface for the OpenRouter response shape. No `any`. No casts to `any`. Use type guards if needed.
- For the streaming function, parse SSE properly: split on `\n\n`, lines starting with `data:`, ignore `data: [DONE]`, JSON.parse the rest, extract `choices[0].delta.content`. Yield content strings into the ReadableStream the same way the current implementation does.
- On non-2xx response: throw an `Error` with message including status code and any error body text. On `AbortError` (timeout): throw `new Error('AI request timed out after 90 seconds')`. On network error: re-throw with context. Keep `console.error` for debugging.
- Remove the stale comment "Using OpenRouter to access Qwen3 Coder 30B A3B Instruct" — replace with a one-line comment that's accurate.
- **Do NOT change `lib/ai/embeddings.ts`.** It's a different API (OpenAI direct) with no provider routing concept.

**Verification before commit:**
- Run typecheck. Must pass.
- Run lint. Must pass.
- Search the file for the patterns: `any`, `@ts-ignore`, `@ts-expect-error`, `eslint-disable`, `as any`. None should match.
- Verify all consumers still typecheck. Run typecheck on these files (they import from `lib/ai/deepseek.ts`):
  - `app/api/ai/refine/route.ts`
  - `app/api/ai/reflection/route.ts`
  - `app/api/ai/reflection-insights/route.ts`
  - `app/api/emergency/pacing/route.ts`
  - `app/api/emergency/parent-email/route.ts`
  - `app/api/emergency/rubric/route.ts`
  - `app/api/emergency/standards-filler/route.ts`
  - `app/api/emergency/sub-bundle/route.ts`
  - `app/api/emergency/translate/route.ts`
  - `app/api/generate-email/route.ts`
  - `app/api/generate-emergency-solution/route.ts`
  - `app/api/generate-newsletter/route.ts`
  - `app/api/generate-runsheet/route.ts`
  - `app/api/planner/generate/route.ts`
  - `app/api/planner/regenerate-day/route.ts`
  - `app/api/planner/regenerate-subject/route.ts`

**Commit message:** `fix(ai): pin OpenRouter providers + add timeouts in shared client`

**STOP HERE. Report back to Chris with: file changed, typecheck status, lint status. Wait for "continue" before moving to Section B.**

---

### Section B — Add `maxDuration` to every AI route

**Goal:** Prevent Vercel from killing AI routes mid-request when a provider is slow.

**Pattern:** Add this as the very first line of each file, before the imports:

```ts
export const maxDuration = 120
```

**120 seconds is correct for these routes** because (a) the Vercel Pro plan supports up to 300s for Node serverless, (b) our shared-client fetch timeout is 90s so the route will return one way or another before 120s, (c) for streaming routes we want headroom over the worst-case generation time.

**Files that need `maxDuration` added** (verify it's not already there before adding):

Routes using shared client `lib/ai/deepseek.ts`:
- `app/api/ai/refine/route.ts`
- `app/api/ai/reflection/route.ts`
- `app/api/ai/reflection-insights/route.ts`
- `app/api/emergency/pacing/route.ts`
- `app/api/emergency/parent-email/route.ts`
- `app/api/emergency/rubric/route.ts`
- `app/api/emergency/standards-filler/route.ts`
- `app/api/emergency/sub-bundle/route.ts`
- `app/api/emergency/translate/route.ts`
- `app/api/generate-email/route.ts`
- `app/api/generate-emergency-solution/route.ts`
- `app/api/generate-newsletter/route.ts`
- `app/api/generate-runsheet/route.ts`
- `app/api/planner/generate/route.ts` — **already has `maxDuration = 120`. Skip.**
- `app/api/planner/regenerate-day/route.ts`
- `app/api/planner/regenerate-subject/route.ts`

Routes with direct `new OpenAI` to OpenRouter (deepseek-chat):
- `app/api/activities/generate/route.ts`
- `app/api/documents/generate/route.ts`
- `app/api/emergency/batch-tasks/route.ts`
- `app/api/emergency/behavior-plan/route.ts`
- `app/api/emergency/calming-strategies/route.ts`
- `app/api/emergency/conference-kit/route.ts`
- `app/api/emergency/coverage/route.ts`
- `app/api/emergency/data-meeting/route.ts`
- `app/api/emergency/incident/route.ts`
- `app/api/emergency/medical/route.ts`
- `app/api/emergency/pacing-triage/route.ts`
- `app/api/emergency/priority/route.ts`
- `app/api/emergency/referral-template/route.ts`
- `app/api/emergency/reset-toolkit/route.ts`
- `app/api/emergency/room-reset/route.ts`
- `app/api/emergency/sub-plans/route.ts`
- `app/api/emergency/supply-list/route.ts`
- `app/api/planner/materials/route.ts`

Other AI routes (different providers, but same Vercel timeout problem):
- `app/api/ai/transcribe/route.ts` — Groq Whisper. Add `maxDuration = 120`.
- `app/api/standards/search/route.ts` — Perplexity Sonar. Add `maxDuration = 120`.

**Total: 32 files to touch in this section.** (33 minus `planner/generate` which already has it.)

**Verification:** After all edits, run:
```bash
grep -L "export const maxDuration" \
  app/api/ai/refine/route.ts \
  app/api/ai/reflection/route.ts \
  app/api/ai/reflection-insights/route.ts \
  app/api/ai/transcribe/route.ts \
  app/api/activities/generate/route.ts \
  app/api/documents/generate/route.ts \
  app/api/generate-email/route.ts \
  app/api/generate-emergency-solution/route.ts \
  app/api/generate-newsletter/route.ts \
  app/api/generate-runsheet/route.ts \
  app/api/planner/materials/route.ts \
  app/api/planner/regenerate-day/route.ts \
  app/api/planner/regenerate-subject/route.ts \
  app/api/standards/search/route.ts \
  app/api/emergency/*/route.ts
```
Should output nothing. If any file is listed, it's missing the directive.

Run typecheck. Run lint. Both must pass.

**Commit message:** `fix(ai): add maxDuration=120 to all AI routes (prevents Vercel timeout)`

**STOP HERE. Report back to Chris with: number of files touched, typecheck status, lint status, the grep verification output. Wait for "continue" before moving to Section C.**

---

### Section C — Refactor direct-OpenAI-instantiation routes to use shared client

**Goal:** Eliminate the 18 copy-pasted `new OpenAI({...})` blocks that don't get provider pinning. After this section, every DeepSeek call in the codebase routes through `lib/ai/deepseek.ts` and benefits from Section A's provider routing and timeouts.

**18 files to refactor:**
- `app/api/activities/generate/route.ts`
- `app/api/documents/generate/route.ts`
- `app/api/emergency/batch-tasks/route.ts`
- `app/api/emergency/behavior-plan/route.ts`
- `app/api/emergency/calming-strategies/route.ts`
- `app/api/emergency/conference-kit/route.ts`
- `app/api/emergency/coverage/route.ts`
- `app/api/emergency/data-meeting/route.ts`
- `app/api/emergency/incident/route.ts`
- `app/api/emergency/medical/route.ts`
- `app/api/emergency/pacing-triage/route.ts`
- `app/api/emergency/priority/route.ts`
- `app/api/emergency/referral-template/route.ts`
- `app/api/emergency/reset-toolkit/route.ts`
- `app/api/emergency/room-reset/route.ts`
- `app/api/emergency/sub-plans/route.ts`
- `app/api/emergency/supply-list/route.ts`
- `app/api/planner/materials/route.ts`

**Files that must NOT be touched in this section:**
- `app/api/ai/transcribe/route.ts` — uses Groq Whisper API, not OpenRouter.
- `app/api/standards/search/route.ts` — uses Perplexity Sonar Pro for web search; provider routing for search models is different. **Leave it alone.** Only Section B's `maxDuration` change applies.
- `lib/ai/embeddings.ts` — uses OpenAI direct for embeddings, not chat completions.

**Refactor pattern for each of the 18 files:**

For each file:
1. Remove the `import OpenAI from 'openai'` line.
2. Remove the `const openrouter = new OpenAI({...})` block (typically 7–8 lines including headers).
3. Add `import { generateWithAI } from '@/lib/ai/deepseek'` (or `generateJSONWithAI` if the call relies on JSON mode — use `generateJSONWithAI` whenever the route then runs `parseAIResponse(...)` on the result).
4. Replace the call site. Each route currently does something like:
   ```ts
   const message = await openrouter.chat.completions.create({
     model: 'deepseek/deepseek-chat',
     max_tokens: 3000,
     messages: [
       { role: 'system', content: systemPrompt },
       { role: 'user', content: prompt },
     ],
   })
   const content = message.choices[0]?.message?.content || ''
   ```
   Replace with:
   ```ts
   const message = await generateWithAI(systemPrompt, prompt, 3000)
   const content = message.content
   ```
   Or `generateJSONWithAI` if the route parses JSON.
5. **Match the existing token budget exactly** (read `max_tokens` from the existing call). Don't change values during the refactor.
6. **Match the existing message structure exactly.** Some routes may have a single user message instead of system + user — for those, use `generateSimple(userMessage, maxTokens)` instead. Read each file before refactoring; do not assume.
7. If the route uses `message.usage?.prompt_tokens` or similar for cost tracking, switch to `message.usage.input_tokens` / `message.usage.output_tokens` (the AIResponse shape from the shared client).

**Important — verify on a per-file basis before editing each:**
- Some routes may call `openrouter.chat.completions.create` more than once (loops, batches). Each call site must be replaced.
- Some routes may pass `temperature`, `response_format`, or other parameters that the shared client doesn't currently accept. **If you find any such parameter, STOP and report it to Chris.** Do not silently drop parameters. The shared client may need to be extended in Section A first.

**Verification after each file edit:**
- Re-read the changed file and confirm zero `OpenAI` references and zero `openrouter` references remain.
- After all 18 files: run typecheck. Run lint. Run `grep -rn "new OpenAI\|openrouter.chat" app/api/ --include="*.ts"` — only `app/api/ai/transcribe/route.ts` (Groq) and `app/api/standards/search/route.ts` (Perplexity) should appear in results. If any of the 18 refactor targets show up, that file wasn't fully cleaned.

**Commit strategy:** Commit each file individually OR commit in batches of 3–5 grouped by directory (e.g., all `app/api/emergency/*` routes together). Use clear commit messages:
- `refactor(api): migrate emergency routes to shared AI client`
- `refactor(api): migrate activities/documents/planner routes to shared AI client`

**STOP HERE. Report back to Chris with: list of files changed, typecheck status, lint status, the grep verification output, and a one-line summary of any parameter quirks found per route. Wait for "ship it" before merging.**

---

## Final acceptance criteria

After all three sections are merged and deployed:

1. Lighthouse / manual test: generate a single Monday-only 15-min reading lesson on the planner. Should complete in 25–35s. (Currently ~90s in production.)
2. Open Vercel function logs during a generation. Should see no `FUNCTION_INVOCATION_TIMEOUT` errors on AI routes.
3. Open OpenRouter dashboard → Activity. After ~10 generations, the provider distribution should be heavily weighted to DeepSeek and Novita; Lambda/Together/Hyperbolic should not appear.
4. `grep -rn "new OpenAI" app/api/ --include="*.ts"` should return only Groq Whisper and Perplexity Sonar routes.
5. `grep -rn "any\|@ts-ignore\|@ts-expect-error\|eslint-disable" lib/ai/deepseek.ts app/api/`: no new occurrences in any file changed by this work. (Pre-existing `any` usages in `lib/export/lesson-plan-exporter.ts`, `lib/ai/prompts/runsheet-generation.ts`, `lib/database/mutations.ts` are out of scope for this fix.)

---

## Context Claude Code may want

- This is the My Teachers Toolbox (MTT) production app at `myteacherstoolbox.com`.
- Stack: Next.js (App Router), TypeScript, Supabase, Stripe.
- Supabase project ID: `uywejfzwkgghleutwuqq`.
- Deployment: Vercel.
- The audit on April 21, 2026 added Zod validation to AI routes but did not introduce these latency issues — they predate the audit.
- Don't add Zod if it's not already in a route. Don't refactor anything outside the scope above.
