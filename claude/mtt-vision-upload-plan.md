MTT — Vision / Multimodal Upload Plan

Decided: 2026-08-27 · Status: Architecture, retention policy, and file-type scope settled. Route-level design and a couple of small items remain before implementation.

Companion to claude/ai-model-routing-plan.md (which covers the text-authoring model tiers). This doc covers the vision/multimodal piece specifically: uploading images, video, and documents so the AI can act on them directly — "a photo of a book page becomes a lesson," "a short video becomes an activity" — not just the original narrower "analyze an uploaded pacing guide" idea.

Note: PPTX was considered and explicitly rejected (2026-08-27). It was briefly on the plan (with a slide-render-to-vision approach), but the infrastructure it required — a paid third-party conversion vendor (ConvertAPI / Aspose Slides Cloud / GroupDocs / Slidize), since no serverless- native way to render real PowerPoint visuals exists — wasn't worth it. Do not add PPTX support. If this comes up again later, this section is the context for why it was passed on the first time.

Models
Tier	Model	Role
Primary	google/gemini-3.7-flash	Verified real: 1M token context, multimodal, on OpenRouter. Chosen specifically for broad input support (image, video, screenshots, documents).
Fallback	qwen/qwen3-vl-235b-a22b-instruct	Backup document/image vision.
Two separate upload paths (confirmed — "Both")
Path A — Documents / My Curriculum (reference material)

Extends the existing app/api/documents/curriculum/route.ts. Today that route only accepts PDF/DOC/DOCX/TXT and runs pdf-parse/mammoth text extraction — it makes zero AI calls. The extracted text is stored (curriculum_documents.extracted_text) and consumed later as background context by other routes (e.g. emergency/standards-filler).

The upgrade: add image MIME types to the upload allowlist (a photo of a curriculum page, a scanned standards doc, etc.), and for image files run vision analysis (Gemini 3.7 Flash / Qwen3-VL fallback) in place of the pdf-parse/mammoth branch, producing the same kind of extracted_text output so downstream consumers don't need to change. This path stays a durable reference library — nothing here is one-shot. Retention: kept indefinitely, same as every other curriculum document today.

Video is not part of Path A — a video clip isn't a reference document you file away for later; it's a generation seed, which is Path B.

Text-extraction fallback (applies to Path A today, and to Path B's document branch below): extractTextFromFile() can return empty/null for a perfectly valid PDF if it's a scanned image with no embedded text layer — pdf-parse only reads a text layer, it doesn't OCR. When extraction comes back empty, fall back to running the file through vision instead of silently reporting "no text extracted." This was a real gap even before this project; worth fixing as part of this work either way.

Path B — "Create from Upload" (generation seed, new)

A new capability inside the existing Planner (lesson generation) and Activities (activity generation) creation flows — not a new top-level section. Accepts the same file types as Path A — PDF, DOC, DOCX, TXT — plus images and video. A teacher handing the AI a Word doc unit outline and saying "make an activity from this" is just as much "Create from Upload" as a photo of a book page. Confirmed design:

Teacher picks the output, not the upload. Whichever they're already creating (a lesson in Planner, an activity in Activities) gets an optional upload slot that feeds in as extra context for that one generation. Upload type doesn't dictate output type, and doesn't dictate the kind of file either — document, image, or video all work in either place.
Two processing sub-paths, reusing Path A's logic where possible:
Document (PDF/DOC/DOCX/TXT) → same extractTextFromFile() text extraction as Path A, with the vision-fallback behavior above.
Image or video → vision model call (Gemini 3.7 Flash / Qwen3-VL fallback), producing a text description that feeds into the generation prompt the same way extracted document text does.
Example flows: a photo of a book page → planner/generate → a lesson built around that page. A Word doc of a unit outline → activities/generate → an activity built from that outline. A 60-90 second video of a science demo → activities/generate → an activity built around it.
Chromebook reality check (2026-08-27)

Schools are overwhelmingly Chromebook + Google Workspace. Practical implications for what actually shows up as an "upload":

Chromebook screenshots save as PNG — already covered by the proposed image allowlist.
Camera-roll / phone-transferred photos are typically JPG or HEIC — already covered.
Chromebooks' built-in screen recorder typically outputs WebM (some tools produce MP4) — both are in Gemini's supported video format list, so this is covered without extra work.
Google Docs/Slides downloaded from Drive on a Chromebook normally export as .docx or .pdf — already covered (a Slides deck exported as PDF works fine through the existing document path; native .pptx is intentionally not supported — see note at top).
Deferred — Google Drive import/export (later, not this build)

Picking a file directly from a teacher's connected Google Drive (rather than local-upload-only) came up as a natural fit given how Chromebook users actually work, but Chris is currently dealing with existing issues in MTT's Google Drive integration — explicitly scoped out of this build.

When that work does happen: build both directions together — import (pick a file from Drive to feed into Path A or Path B) alongside whatever fix/improvement the existing export path (google/drive/save, used by Documents/Planner/Activities save-to-Drive today) needs — since that code will already be open. Not scheduled; revisit when Chris raises it. Related existing context: claude/known-issues-and-next-up.md already tracks Drive save-path work (Section C: document-generator.tsx's inline fetch should move to useSaveToDrive()).

Retention policy (decided 2026-08-27)

Path B uploads are persisted — not processed-and-discarded as originally assumed — but on two different schedules depending on file type:

Images (and documents): kept indefinitely, same as Path A curriculum documents. Deliberate choice — vision models can misread an image (e.g. mistake a diagram for something it isn't), so the teacher needs to be able to go back to the original to see what was actually uploaded and re-run or correct the generation. Deleting it immediately would make a bad read unrecoverable.
Video: temporary, auto-purged. Default window: 7 days (explicitly a starting point, not a hard requirement — easy to shorten or lengthen later, just needs some expiry rather than indefinite retention given video is far more likely to contain identifiable footage of a classroom).
Implementation precedent already exists in this codebase: app/api/cron/demo-wipe/route.ts implements a time-based cleanup job for demo data. The video-purge job should follow the same pattern rather than inventing a new one — a scheduled route that deletes Path-B video uploads (Supabase Storage object + DB row) older than the retention window.
Technical grounding (verified 2026-08-27)
OpenRouter's chat completions API has a dedicated video_url content type (parallel to image_url), but support "varies by model/provider" per their own docs — needs a real smoke-test call against google/gemini-3.7-flash through OpenRouter specifically before building the full pipeline, to confirm it accepts video_url at all and whether it accepts an arbitrary hosted HTTPS URL (i.e. a Supabase Storage public URL, which is how MTT already stores uploads) versus requiring inline base64 or a Google-native file reference.
Video formats Gemini accepts: mp4, mpeg/mpg, mov, avi, webm, wmv, x-flv, 3gpp. Size: inline data capped under 100MB; hosted URL / cloud storage up to 2GB. Duration: up to ~1 hour at default resolution on a 1M-context model.
Video token cost scales with length: ~300 tokens/sec visual + ~32 tokens/sec audio at default resolution ≈ ~20,000 tokens/minute. This is the reason for a hard duration cap, not an arbitrary UX choice.
Video duration cap: 60-90 seconds — decided, to keep per-generation token cost small and predictable.
Image formats: proposing jpg/jpeg, png, heic (iPhone default), and webp (screenshots) — matches actual Chromebook/phone output, confirmed above. Flag if you want this narrower or wider.
Document formats: PDF, DOC, DOCX, TXT — confirmed for both Path A and Path B. No PPTX — see note at top of doc.
Architecture changes needed (implementation phase, not started)
documents/curriculum/route.ts: add image MIME types to ALLOWED_MIME_TYPES; add an image branch to extractTextFromFile() that calls the vision model instead of pdf-parse/mammoth; add the empty-extraction → vision fallback for scanned PDFs.
New vision client module — cannot reuse lib/ai/deepseek.ts as-is. Its ChatMessage interface only supports content: string (plain text); a vision call needs content as an array of parts (text + image_url / video_url), a different request shape entirely. This will be new code, not a parameter tweak.
Path B needs new route(s) wiring an upload step into planner/generate and activities/generate, branching on file type (document → text extraction, image/video → vision) before the analysis becomes part of the prompt context for those Pro-tier calls. Not yet designed at the route level.
Path B needs actual storage (Supabase Storage + a DB table, image/document rows kept indefinitely / video rows flagged with an expiry).
New scheduled cleanup job for expired video uploads, modeled on app/api/cron/demo-wipe/route.ts.
Open items — need a decision before implementation
Video/image retention for Path B — decided.
Path B file type scope — decided: documents (PDF/DOC/DOCX/TXT, no PPTX) + images + video.
Google Drive import — deferred, see section above.
PPTX support — decided against, see note at top of doc.
Confirm the proposed image format allowlist (jpg/png/heic/webp) or adjust.
Smoke-test video_url support on google/gemini-3.7-flash via OpenRouter before committing to the Supabase-public-URL delivery approach.
Route-level design for Path B (one unified upload-analysis endpoint feeding both planner/generate and activities/generate, vs. separate wiring in each).
Exact video retention window — 7 days is the working default; confirm or adjust whenever it matters (no urgency, easy to change later).
Hard rule reminder

All AI access stays on OpenRouter (+ Ollama for local,