# MTT — Vision / Multimodal Upload Plan

Author: Claude (Cowork session) · Written 2026-08-29 · Status: **planned, not started**

Rewrite of `claude/mtt-vision-upload-plan.md`, which was drafted before the routing
landed and is superseded by this file. It also lands at the path
`claude/ai-model-routing-plan.md` already links to in six places.

Phase 2 of two. Independent of `claude/language-plan.md` — neither blocks the other.

---

## Scope

Teachers upload a thing and the AI acts on it directly. A photo of a book page
becomes a lesson. A Word doc unit outline becomes an activity. A 90-second video
of a science demo becomes an activity built around it. Two paths, built together:

- **Path A — reference library.** Extends the existing
  `app/api/documents/curriculum/route.ts` to accept images, so a photo of a
  standards page or a scanned pacing guide files alongside the PDFs already there.
  Durable; kept indefinitely.
- **Path B — generation seed.** A new optional upload inside the Planner and
  Activities creation flows. Feeds one generation as extra context.

Decided: **both paths in one build.** They share the vision client and the
analyze endpoint; splitting them means writing the same wiring twice.

---

## What changed since the original doc

Everything below was verified against the codebase and the live OpenRouter
catalog on 2026-08-29. Four of these invalidate specific decisions in the old doc.

**1. `qwen/qwen3-vl-235b-a22b-instruct` cannot be the video fallback.**
The model is real and cheap — $0.20 / $0.88 per Mtok on DeepInfra, 262k context,
five providers — but OpenRouter lists its input modalities as **text and image
only**. Its model card mentions video understanding; the OpenRouter endpoint does
not expose it. The old doc named it "backup document/image vision," which is
right, and the routing table implied it backstopped video, which is wrong.
**Video has no fallback.** A Gemini outage takes the video path down, and the
error message needs to say so rather than silently degrading.

**2. `google/gemini-3.7-flash` is confirmed, with real pricing.**
1,048,576 context. Input modalities: text, image, video, file, audio.
**$0.75 / $3.75 per Mtok.** Notably that is *cheaper on input* than the Pro text
tier (`deepseek-v4-pro-0813` at $1.122). Vision analysis is not the expensive part
of this feature — see the cost model below.

**3. The `curriculum-documents` bucket is public.**
`app/api/documents/curriculum/route.ts` calls `getPublicUrl()` and stores the
result in `curriculum_documents.file_url`. That is acceptable for a pacing guide.
It is **not** acceptable for Path B, where uploads are photos and video taken
inside a classroom — children's faces, names on desks, work with names on it — and
a public bucket URL is guessable-adjacent and unauthenticated. Path B gets its own
**private** bucket with signed URLs. This is the single most important correction
in this document.

Related: no storage bucket appears in `supabase/migrations/` at all.
`curriculum-documents` was created by hand in the dashboard, so its exact
visibility should be confirmed in the Supabase console before Path A ships images
into it. The new bucket is created **by migration**, so it is in version control.

**4. The generate routes cannot host the vision call.**
`planner/generate` and `activities/generate` take JSON bodies (not FormData),
stream via `toSSEResponse`, and already sit at `maxDuration = 300` against a Pro
client timeout of 240s. Stacking a vision call in front of the Pro call inside the
same request has no budget to spend and would turn one slow generation into a
platform timeout. **Analysis is its own endpoint**, called before generation. That
is the main architectural change from the old doc, which had Path B "wiring an
upload step into" those two routes.

**5. `app/api/documents/curriculum/route.ts` declares no `maxDuration`.**
It inherits the framework default, which is fine for `pdf-parse` and fatal for a
vision call. Adding it is part of Section 3.

**6. Request body size is a real constraint, and probably already bites.**
The route caps uploads at 10MB, but a Vercel serverless function's request body
limit is substantially lower than that (4.5MB, to be confirmed against the current
Vercel docs and the project's plan before building). If that is right, uploads
between the platform limit and 10MB already fail at the edge today with a 413 the
route never sees. Video makes this unavoidable regardless: **the browser uploads
directly to Supabase Storage with a signed upload URL, and the API route receives
only the storage path.** That is the correct design for video whatever the limit
turns out to be.

**7. Text extraction happens before upload, in memory.**
`extractTextFromFile(file: File)` reads an `arrayBuffer()` from the multipart
body. The vision path needs a URL instead, so it branches earlier than the old
doc's "add an image branch to extractTextFromFile()" implies.

---

## Decisions

**Models.** `google/gemini-3.7-flash` is primary for image, document and video.
`qwen/qwen3-vl-235b-a22b-instruct` is the fallback for **images and documents
only**. Video has no fallback and fails with an explicit message.

**PPTX stays rejected.** Unchanged from the original doc, and the reasoning still
holds: no serverless-native way to render real PowerPoint visuals, so it needs a
paid third-party conversion vendor. Not worth it. A Slides deck exported to PDF —
which is what a Chromebook user gets from Drive anyway — already works.

**Google Drive import stays deferred.** Existing Drive integration issues are
out of scope. When it happens, build import and the `google/drive/save` export
fix together, since that code will already be open.

**File type scope.**
- Documents: PDF, DOC, DOCX, TXT — both paths.
- Images: JPG/JPEG, PNG, HEIC, WEBP — both paths. Covers Chromebook screenshots
  (PNG), phone camera roll (JPG/HEIC), and screenshot tools (WEBP).
- Video: MP4, WEBM, MOV — **Path B only**. Chromebook screen recorders emit WEBM,
  phones emit MP4/MOV. Gemini accepts a wider list; there is no reason to accept
  formats no teacher will produce.

**Video cap: 90 seconds, 50MB.** Duration is a cost control (see below), size is a
transfer control. Both enforced client-side before upload and server-side on the
stored object.

**Retention.** Images and documents: indefinite, same as curriculum documents
today — a vision model can misread a diagram, and the teacher needs the original
to check against. Video: **7 days, auto-purged.** Video is far more likely to
contain identifiable footage of children, and there is no reason to hold it once
the generation is done. 7 days is a starting point; the window is one constant.

---

## Cost model

Per-call, at Gemini's $0.75 / $3.75:

| Input | Tokens | Cost |
|---|---|---|
| One page photo | ~1,500 in, ~500 out | ~$0.003 |
| 90-second video | ~30,000 in, ~800 out | ~$0.025 |

Video token cost is ~300 tokens/sec of visual plus ~32 tokens/sec of audio, so
roughly 20,000 tokens per minute. That is the entire reason for the duration cap
— not a UX preference. A 10-minute video would be ~200,000 tokens, about 15 cents,
for a single activity.

Both figures sit *underneath* the Pro-tier generation that follows, so the vision
step is not what makes this feature expensive. The thing to watch is a teacher
uploading video repeatedly, which the cap and the existing per-route rate limits
handle.

---

## Architecture

**New: `lib/ai/vision.ts`** — a separate client, not a parameter on the existing
one. `lib/ai/deepseek.ts` types `ChatMessage.content` as a plain `string`; a
vision request needs an array of content parts (`text` + `image_url` / `video_url`).
That is a different request shape, and the existing module says so in its own
header comment. The new module reuses the *patterns* — `AbortController` timeout,
provider order, usage accounting, the `AIResponse { content, usage, model }` shape
so `recordAIUsage` works unchanged — without reusing the types.

**New: `POST /api/uploads/analyze`** — the single vision entry point for both
paths. Takes a storage path (plus a declared kind: image, video, or document),
runs the model, returns extracted text. Owning the vision call in one route means
one timeout policy, one fallback ladder, one place that knows how to price a
Gemini call.

**New: `upload_analyses` table** — Path B's storage record. Columns roughly:
`user_id`, `storage_path`, `file_name`, `mime_type`, `file_size`, `kind`,
`extracted_text`, `model`, `expires_at` (null for image/document, +7 days for
video), `created_at`. Path A keeps writing `curriculum_documents` as it does now.

**New: private bucket `upload-seeds`** via migration, with RLS scoping objects to
`user_id` prefix, mirroring the `${user.id}/...` path convention the curriculum
route already uses.

**New: `GET /api/cron/video-purge`** — modeled directly on
`app/api/cron/demo-wipe/route.ts`: `dynamic = 'force-dynamic'`, `CRON_SECRET`
bearer check that **fails closed when the secret is unset**, admin client, delete
the storage object and the row together. Second entry in `vercel.json` alongside
the existing `0 7 * * *` demo-wipe.

**Flow, Path B:**
1. Browser requests a signed upload URL, uploads the file straight to Storage.
2. Browser calls `/api/uploads/analyze` with the storage path.
3. Route signs a short-lived read URL, sends it to Gemini, stores the analysis,
   returns `{ upload_id, extracted_text }`.
4. Browser calls `planner/generate` or `activities/generate` with an optional
   `upload_id`; that route reads the stored text and folds it into the prompt.

Step 4 adds one optional field to two existing schemas. The generate routes never
see a file and their time budget is untouched.

---

## Build order

Six sections. **Stop after each, report what changed and what was verified, wait
for `continue`.**

**Section 1 — `lib/ai/vision.ts` and the smoke test.**
Build the client. Before anything else is written on top of it, run a real call
against `google/gemini-3.7-flash` through OpenRouter with (a) an `image_url`
pointing at a Supabase **signed** URL and (b) a `video_url` pointing at one. The
old doc flagged this and it is still the right first move: OpenRouter documents
`video_url` support as varying by provider, and the whole Path B video design
assumes Gemini will accept an arbitrary hosted HTTPS URL rather than requiring
inline base64 or a Google-native file reference. If it refuses a signed URL, the
storage design changes and it is much cheaper to learn that now.
*Verify: a real response for each of image, video, and PDF; the fallback path
exercised by forcing a Gemini failure; `npm run typecheck`.*

**Section 2 — Storage and schema.**
Migration 013 (012 belongs to the language plan; if that ships second, renumber):
private `upload-seeds` bucket, RLS policies, `upload_analyses` table.
Regenerate types with `.\regen-types.ps1` and confirm they land.
*Verify: a signed upload from a test client succeeds; a second user cannot read
the first user's object.*

**Section 3 — Path A: images into My Curriculum.**
Add image MIME types to `ALLOWED_MIME_TYPES` and `FILE_TYPE_MAP` in
`app/api/documents/curriculum/route.ts`; branch to vision for images; add
`maxDuration = 300`. Mirror the allowlist in `components/documents/my-curriculum.tsx`
(the route's comment already warns these two lists must move together).

Also fix the pre-existing gap the old doc correctly identified:
`extractTextFromFile()` returns null for a scanned PDF with no text layer —
`pdf-parse` reads a text layer, it does not OCR — and the route currently reports
"no text extracted" and stores nothing. **Empty extraction falls back to vision.**
That was already broken before this project and is worth fixing here regardless.

Add an extraction-provenance column so a teacher (and a future debugger) can tell
a vision reading from a parsed one.
*Verify: upload a photo of a standards page, a scanned PDF with no text layer, and
a normal PDF. All three produce usable `extracted_text`. Confirm
`emergency/standards-filler` — which consumes this text — still works against a
vision-produced document.*

**Section 4 — `POST /api/uploads/analyze`.**
The shared endpoint. Auth, subscription gate, Zod validation of the storage path
and kind, size/duration enforcement, the vision call, the `upload_analyses` write,
`recordAIUsage` with the real model id.
*Verify: each of the three kinds end to end; oversized and over-length rejections;
an `api_usage` row showing `google/gemini-3.7-flash` at the right cost.*

**Section 5 — Path B wiring.**
Optional `upload_id` on `planner/generate` and `activities/generate`; the upload
slot in `components/planner/week-planner-form.tsx` and
`app/(dashboard)/activities/activities-client.tsx`. The teacher picks the output
by being in the Planner or in Activities — the upload never dictates it.
*Verify: photo → lesson, DOCX → activity, 90s video → activity. Confirm an
`upload_id` belonging to another user is rejected.*

**Section 6 — Video purge cron.**
`GET /api/cron/video-purge` plus the `vercel.json` entry.
*Verify: seed a row with `expires_at` in the past, run the job with the bearer
token, confirm both the row and the storage object are gone and that unexpired
rows survive. Confirm the route refuses an unauthenticated request and refuses to
run when `CRON_SECRET` is unset.*

---

## Open items

- **The `video_url` smoke test is a genuine unknown** and gates Section 5's
  design. Section 1 exists to resolve it first.
- **Confirm the Vercel request body limit** for the project's plan, and confirm
  whether the existing 10MB curriculum cap has been silently failing above it.
- **Confirm `curriculum-documents` bucket visibility** in the Supabase console.
  If it is public, decide whether Path A images belong there or in the private
  bucket — a photo of a curriculum page is lower risk than classroom video, but it
  is still a teacher's material sitting on an unauthenticated URL.
- **HEIC.** Gemini's accepted image list should be checked for HEIC specifically
  before it ships in the allowlist; if it is not supported, iPhone uploads need a
  client-side convert-to-JPEG step, which is a meaningful amount of extra work for
  one format.
- **Rate limiting.** `/api/uploads/analyze` is a new paid-model endpoint with no
  limiter. `lib/supabase/rate-limit-policy.ts` already has the pattern; video in
  particular wants a tighter bucket than image.
- **Demo account.** Path B writes rows and objects. `lib/demo/policy.ts` blocks
  writes for the demo account and `demo-wipe` cleans up behind it — the new table
  and bucket need to be added to both, or upload must be blocked for demo users.
  Missing this is exactly the kind of gap `demo-wipe` exists to catch.

---

## Hard rule reminder

All AI access stays on OpenRouter (+ Ollama for local, + LLMAI as a gateway only
when an Anthropic model is specifically needed). Never route through the Anthropic
API or SDK directly — standing cost-structure rule.
