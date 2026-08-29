# MTT — AI Model Routing Plan (OpenRouter)

Decided: 2026-08-27 · **Status: routing SHIPPED in `eb43c69`, verified 2026-08-29** — all 35
tiered routes resolve to the tier assigned below; typecheck, lint and 274 tests clean.

The two follow-on pieces have their own documents and this one is now a record of
the routing decision rather than a live plan:

- **Localization → `claude/language-plan.md`.** Not built. Scope widened
  2026-08-29: the teacher's language setting drives the **app interface as well as**
  AI output (dashboard + marketing site, Spanish first). The "Language architecture"
  section below is superseded twice over — it covered output only, and it assumed a
  classroom entity and a family roster that do not exist in the schema.
- **Vision / upload → `claude/vision-upload-plan.md`.** Not built. Rewritten
  2026-08-29; supersedes `claude/mtt-vision-upload-plan.md`.

Also note: `claude/known-issues-and-next-up.md`, referenced below, does not exist in
this repo.

Resolves "Still open #1 — Model quality" in `claude/known-issues-and-next-up.md`
(single hardcoded `MODEL = "deepseek/deepseek-chat"` in `lib/ai/deepseek.ts`,
imported by 30+ routes). Replacement: a routed, multi-model setup, all through
OpenRouter — no direct Anthropic API/SDK use (standing rule).

This lands alongside two other in-flight MTT changes:

- A **document/vision upload upgrade** — see `claude/vision-upload-plan.md`.
  `app/api/documents/curriculum/route.ts` **already exists** and accepts
  uploads (`pacing_guide`, `scope_sequence`, `curriculum_map`, `standards_doc`,
  `unit_plan`, `district_guide`, `other`), but today it only runs
  `pdf-parse` / `mammoth` text extraction — no AI vision. That route becomes
  "Path A" (reference-document library) in the vision plan; a new "Path B"
  (upload-as-generation-seed inside Planner/Activities) is a separate,
  new build.
- **Bilingual support**, which turned out to need two independent settings
  (see below), not one.

## Language architecture (settled 2026-08-27)

Two separate settings, two separate jobs — do not conflate them:

1. **Classroom-wide `language`** — new field added at classroom setup
   (alongside name, password, school, grade). Threaded into every Pro/Lite/
   Vision-tier call as a "respond in `{language}`" instruction. Governs the
   *teacher's own working documents* (lesson plans, rubrics, pacing, etc.).
   Choosing Spanish here does not move any route to a different model — the
   same tier just generates in Spanish. Starting with English/Spanish, more
   languages later.
2. **Contact-level `preferred_language`** — new field needed on
   `emergency/parent-contacts` (table already exists, field doesn't yet).
   Independent of the classroom's language — a family's home language can
   differ from the classroom's instructional language. Drives the Bilingual
   tier for anything addressed to that specific family.

The Bilingual/Qwen tier exists **only** for genuinely per-family content —
not as a general "non-English" fallback. If a route's audience is the teacher
themselves, it stays on Pro/Lite and simply receives the classroom `language`.

## Routing table

### Vision / Upload — see `claude/vision-upload-plan.md` for full detail
| Tier | Model | Notes |
|---|---|---|
| Primary | `google/gemini-3.7-flash` | Verified real (1M context, multimodal, on OpenRouter). Path A: analyze uploaded standards/pacing guide images for `documents/curriculum`. Path B: image/video uploaded as a generation seed inside Planner/Activities. Also used for the Lesson Plans printable output. |
| Fallback | `qwen/qwen3-vl-235b-a22b-instruct` | Backup document/image vision. |

Two separate paths, not one feature: **Path A** extends the existing
`documents/curriculum` reference-document library to accept images. **Path B**
is a new "upload as context" option inside the existing Planner/Activities
generation flows — teacher picks the output (lesson or activity), upload type
(image or video) doesn't dictate it. Video only exists in Path B, capped at
60-90 seconds per clip (cost scales ~20k tokens/minute). Full technical
grounding, open items (retention policy for uploaded video/images, image
format allowlist, OpenRouter video_url smoke test) in the companion doc.

`emergency/pacing` (the existing text-prompt pacing guide generator) stays
**fully separate** from this — confirmed, not to be merged. It's a Lite-tier
authoring route (see below), unrelated to the upload-analysis feature that
happens to share the word "pacing."

### Final Authoring — PRO (`deepseek/deepseek-v4-pro-0813`)
Quality-sensitive / professional-stakes content. Gets the classroom `language`.

| Route | Why |
|---|---|
| `planner/generate`, `planner/regenerate-day`, `planner/regenerate-subject`, `planner/materials` | Weekly plans — your spec, explicit |
| `ai/refine` | The exact "make this more detailed" nuance DeepSeek-chat handled worst — the reason for this whole change |
| `ai/reflection`, `ai/reflection-insights` | Reflection + cross-reflection pattern analysis |
| `activities/generate` (incl. "Generate Similar") | Activities — your spec, explicit |
| `emergency/rubric` | Rubrics — your spec, explicit |
| `emergency/sub-plans`, `emergency/sub-bundle` | A sub relies on this being right; bundle follows sub-plans |
| `emergency/incident` | Documentation an admin may read |
| `emergency/medical` | Health/liability content |
| `emergency/behavior-plan` | Confirmed |
| `emergency/standards-filler` | Touches curriculum-alignment/instructional content |
| `emergency/referral-template` | Confirmed: professional referral for counseling/special ed/intervention services — internal, not family-facing, but high-stakes |
| `demo/generate` | Confirmed: demo must not be a lesser experience than paid; demo users can't reach most doc/upload features anyway so cost exposure is limited |
| `documents/generate` → **data_tracking** category only (IEP goal tracker, intervention log, etc.) | Special-ed/compliance-adjacent, same reasoning as referral-template |

### High-Volume — LITE (`deepseek/deepseek-v4-flash`)
Quick, single-shot, low-nuance. Gets the classroom `language`.

| Route |
|---|
| `emergency/coverage`, `priority`, `reset-toolkit`, `data-meeting`, `calming-strategies`, `supply-list`, `room-reset`, `batch-tasks` |
| `emergency/pacing`, `emergency/pacing-triage` |
| `generate-emergency-solution`, `generate-runsheet` |
| `generate-newsletter` | Confirmed: classroom language, not per-family (teacher can manually run individual translations through the existing translate tool for the rare exception) |
| `documents/generate` → **administrative, printables, organizers, checklists, rewards, student_forms** categories |

### Bilingual — per-family (`qwen/qwen3.8-max`)
Driven by the contact's `preferred_language`, independent of classroom language.

| Route | Notes |
|---|---|
| `emergency/parent-email`, `emergency/conference-kit` | Confirmed |
| `emergency/translate` | The dedicated translation tool |
| `generate-email` | Confirmed via code — system prompt is explicitly "writing parent communications." **Implementation gap**: schema only has `student_name` as free text, no link to a stored contact — will need a lookup to get that family's `preferred_language`. |
| `documents/generate` → **permissions** category (field trip permission slip, photo release, volunteer sign-up, donation request, etc.) | These go home and often need a signature back |

### Not part of AI routing (CRUD/DB only, no model calls)
`emergency/allergy-cards`, `class-snapshot`, `coverage-settings`, `day-at-glance`,
`incidents-log`, `inventory`, `parent-contacts`, `procedures`, `reminders`,
`safety-settings`, `saved-allergy-cards`, `saved-procedures`,
`schedule-changes`, `sub-feedback`. Also `standards/search` (Perplexity Sonar
Pro, separate client) and `ai/transcribe` (Groq Whisper, separate client) —
neither goes through `lib/ai/deepseek.ts` and neither is affected by this plan.

## Implementation prerequisites (not yet built — for the coding pass)

- `lib/ai/deepseek.ts` has `MODEL` as a module-level constant baked directly
  into `buildRequestBody` (line 170) — it is **not parameterized per call**.
  Every function (`generateWithAI`, `generateJSONWithAI`, `generateSimple`,
  `generateStreamWithAI`, `generateStreamSimple`) needs a way to select tier.
  Vision needs an entirely separate client module regardless — see
  `claude/vision-upload-plan.md` (the `ChatMessage` interface only supports
  plain-string `content`, not the array-of-parts shape vision needs).
- Add `language` field to classroom/profile setup (name/password/school/grade
  today) and thread it into every Pro/Lite/Vision prompt.
- Add `preferred_language` field to `emergency/parent-contacts`.
- `generate-email` needs a contact lookup to resolve `preferred_language` —
  currently takes only a free-text `student_name`.
- `documents/generate` is a single route spanning 8 document categories that
  now span three different tiers (Lite / Pro / Bilingual) — it will need to
  branch by `document_type` → category → tier/language, not call one shared
  prompt for everything as it does today.
- Naming collisions to keep straight during implementation (same word, two
  different features): "pacing" (`emergency/pacing` generator vs. the
  upload-analysis vision feature) and "supply list" (`emergency/supply-list`
  route vs. an example item inside `documents/generate`'s permissions
  category).

## Not yet decided

- Vision/upload open items — see `claude/vision-upload-plan.md` (video/image
  retention policy, image format allowlist, OpenRouter video_url smoke test,
  Path B route-level design).
- Whether the vision fallback triggers automatically on error/timeout or is
  a manual retry.
- Exact OpenRouter model ID strings should be re-verified against the live
  OpenRouter catalog at implementation time.

## Hard rule reminder
All AI access stays on OpenRouter (+ Ollama for local, + LLMAI as a gateway
only when an Anthropic model is specifically needed). Never route through the
Anthropic API/SDK directly — standing cost-structure rule.
