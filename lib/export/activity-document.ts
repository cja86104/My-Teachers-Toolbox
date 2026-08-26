import type { GeneratedDocument } from '@/lib/export/document-exporter'

/**
 * Turns a generated or saved Activity into the structured document every
 * export path in the app already understands.
 *
 * ── Why an adapter and not a second exporter ─────────────────────────────────
 * Documents, Activities and the Planner must offer a teacher the same set of
 * save options. The way to get that is one document shape and one set of
 * exporters, not three parallel implementations that drift.
 *
 * `GeneratedDocument` (lib/export/document-exporter.ts) is already generic —
 * a title, a header, and a list of typed sections. `DocumentExporter` turns
 * that into PDF, Word and HTML, and `/api/google/drive/save` accepts exactly
 * that shape and nothing feature-specific. So an Activity does not need any
 * new export code, any new Drive route, or any new OAuth scope. It needs to
 * be described in the shape those existing pieces already speak.
 *
 * ── Lossless ─────────────────────────────────────────────────────────────────
 * Every field a teacher can see on the Activities page appears in the exported
 * document. Nothing is summarised or dropped.
 */

/**
 * Everything the exporter needs from an Activity.
 *
 * Structural rather than an import of the client's `Activity` interface, so a
 * freshly generated activity (component state) and a saved one (a row from
 * `activities`, where all eight columns are NOT NULL) both satisfy it without
 * either side having to know about the other.
 */
export interface ExportableActivity {
  title: string
  subject: string
  duration: string
  activity_type: string
  instructions: string
  materials: string
  assessment: string
  differentiation: string
}

/**
 * Longest title POST /api/google/drive/save will accept.
 *
 * Mirrors `SaveSchema.document.title` in app/api/google/drive/save/route.ts.
 * An Activity title may be up to 500 characters (ACTIVITY_LIMITS.title), so
 * the two do not automatically agree — and a document that downloads fine but
 * is rejected by Drive is exactly the kind of split this codebase has been
 * bitten by before.
 *
 * When the planner adapter lands this constant should move to a shared module
 * both adapters and the route read from, so there is one number rather than
 * two that happen to match.
 */
const DRIVE_TITLE_MAX = 300

/**
 * `subject · 30 min · individual` — the same three chips shown above the
 * activity on screen, so the exported file identifies itself.
 */
function buildDescription(activity: ExportableActivity): string {
  return [activity.subject, activity.duration, activity.activity_type]
    .map((part) => part.trim())
    .filter((part) => part.length > 0)
    .join(' · ')
}

/**
 * Section titles carry no emoji.
 *
 * The on-screen headings use them ("📋 Instructions"), but these strings become
 * Word headings, PDF text drawn by jsPDF, and the name of a file in someone's
 * Google Drive. jsPDF's standard fonts have no glyph for an emoji and render a
 * blank or a substituted box, so the PDF would quietly look broken.
 */
function textSection(title: string, content: string) {
  return { type: 'text' as const, section_title: title, content: content.trim() }
}

/**
 * Builds the exportable document for one activity.
 *
 * A section is included only when it has content: an activity with no homework
 * section should produce a document without an empty "Homework" heading, not
 * one with a blank space under it.
 */
export function activityToDocument(activity: ExportableActivity): GeneratedDocument {
  const title = activity.title.trim() || 'Activity'

  const sections = [
    textSection('Instructions', activity.instructions),
    textSection('Materials', activity.materials),
    textSection('Assessment', activity.assessment),
    textSection('Differentiation', activity.differentiation),
  ].filter((section) => section.content.length > 0)

  return {
    // Clamped only for Drive's benefit. Nothing is lost: the full, unclamped
    // title is the document header below, so it is still the first line a
    // teacher reads in the PDF, the Word file and the Google Doc.
    title: title.slice(0, DRIVE_TITLE_MAX),
    description: buildDescription(activity),
    content: {
      header: title,
      sections,
    },
  }
}
