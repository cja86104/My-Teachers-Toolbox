import { z } from 'zod'

/**
 * The one definition of what an Activity is, shared by the route that
 * generates one and the route that saves one.
 *
 * ── Why this file exists ─────────────────────────────────────────────────────
 * `/api/activities/generate` used to stream the model's raw JSON straight to
 * the browser, where `parseStreamedJSON<Activity>(text)` cast it to the
 * `Activity` interface without a single runtime check. The interface says every
 * field is a string; the model frequently disagrees. Asked for
 * `"materials": "..."`, DeepSeek regularly answers with a list:
 *
 *   "materials": ["Paper plates", "Markers", "Scissors"]
 *
 * React renders an array of strings without complaint, so the activity looked
 * perfectly normal on screen. Then every consumer that actually requires a
 * string rejected it:
 *
 *   Save   → POST /api/activities  → 400 → "Failed to save activity"
 *   Refine → POST /api/ai/refine   → 400 → "Refinement Failed: Invalid request body"
 *
 * The bug was never in those two routes. It was that nothing validated the
 * model's output at the point it entered the system, so a bad shape travelled
 * all the way to the write path before anyone noticed.
 *
 * ── The contract ─────────────────────────────────────────────────────────────
 * `AIActivityContentSchema` coerces whatever the model returned into the text
 * the rest of the app is typed for. `ActivitySchema` is the strict shape both
 * the generate response and the save request must satisfy. They share
 * `ACTIVITY_LIMITS`, so the two can no longer drift apart — which is the
 * failure this module exists to make impossible, not merely unlikely.
 */

/**
 * Maximum length of each Activity text field.
 *
 * These are the bounds POST /api/activities has always enforced. They live here
 * so the generate route can guarantee, in code, that anything it returns is
 * something the save route will accept.
 */
export const ACTIVITY_LIMITS = {
  title: 500,
  subject: 200,
  duration: 100,
  activity_type: 100,
  instructions: 20_000,
  materials: 10_000,
  assessment: 10_000,
  differentiation: 10_000,
} as const

/**
 * Appended to the requested duration to build the stored value ("30" → "30 min").
 *
 * Exported because the generate route's own input schema has to reserve room
 * for it: a duration that fits on the way in must still fit after the suffix,
 * or generate would produce an activity save refuses.
 */
export const DURATION_SUFFIX = ' min'

/**
 * "below_grade_level" → "Below Grade Level", "ellSupport" → "Ell Support".
 *
 * Used when the model returns an object where a paragraph was asked for, so the
 * flattened text keeps the labels rather than dropping them.
 */
function humaniseKey(key: string): string {
  return key
    .replace(/[_-]+/g, ' ')
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .trim()
    .replace(/\b\w/g, (character) => character.toUpperCase())
}

/**
 * Flattens any JSON value the model returned into the plain text the UI renders.
 *
 * Lossless by design: every leaf the model produced survives into the output.
 * Nothing is dropped, truncated or replaced with a placeholder — a teacher must
 * never be shown content the model did not write, and must never silently lose
 * content it did.
 *
 *   "Fold the plate"                     → "Fold the plate"
 *   ["Fold it", "Label it"]              → "Fold it\nLabel it"
 *   { below: "pre-cut", above: "mixed" } → "Below: pre-cut\nAbove: mixed"
 *
 * `depth` only changes the separator. Top-level lists become one item per line,
 * matching the `whitespace-pre-line` rendering the activity cards already use;
 * a list nested inside an object stays inline so a labelled line is not split
 * across several lines with its label orphaned above them.
 */
export function coerceAIText(value: unknown, depth = 0): string {
  if (value === null || value === undefined) return ''

  if (typeof value === 'string') return value.trim()

  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value)
  }

  if (Array.isArray(value)) {
    const parts = value
      .map((item) => coerceAIText(item, depth + 1))
      .filter((part) => part.length > 0)
    return parts.join(depth === 0 ? '\n' : '; ')
  }

  if (typeof value === 'object') {
    const parts = Object.entries(value as Record<string, unknown>)
      .map(([key, nested]) => {
        const text = coerceAIText(nested, depth + 1)
        return text.length > 0 ? `${humaniseKey(key)}: ${text}` : ''
      })
      .filter((part) => part.length > 0)
    return parts.join('\n')
  }

  // Unreachable for anything JSON.parse can produce. Returning '' rather than
  // casting keeps this total without an `as any`, and an empty field fails the
  // .min(1) below rather than passing something meaningless downstream.
  return ''
}

/**
 * A model-authored text field: coerce first, then hold it to the real bound.
 *
 * `.min(1)` is what turns "the model skipped this section" into a retryable
 * 502 instead of an empty card the teacher cannot save.
 */
function aiText(max: number) {
  return z.preprocess((value) => coerceAIText(value), z.string().min(1).max(max))
}

/**
 * The five fields the model actually writes.
 *
 * `subject`, `duration` and `activity_type` are deliberately absent: the server
 * already knows them from the request, so echoing the model's copy back would
 * only invite drift between what was asked for and what was returned.
 */
export const AIActivityContentSchema = z.object({
  title: aiText(ACTIVITY_LIMITS.title),
  instructions: aiText(ACTIVITY_LIMITS.instructions),
  materials: aiText(ACTIVITY_LIMITS.materials),
  assessment: aiText(ACTIVITY_LIMITS.assessment),
  differentiation: aiText(ACTIVITY_LIMITS.differentiation),
})

/**
 * A complete Activity: strict strings, no coercion.
 *
 * Used twice on purpose — as the request schema for POST /api/activities, and
 * as the generate route's own exit check. One schema on both sides of the wire
 * is what makes "if it generated, it saves" a property of the code rather than
 * something that happens to hold today.
 */
export const ActivitySchema = z.object({
  title: z.string().min(1).max(ACTIVITY_LIMITS.title),
  subject: z.string().min(1).max(ACTIVITY_LIMITS.subject),
  duration: z.string().min(1).max(ACTIVITY_LIMITS.duration),
  activity_type: z.string().min(1).max(ACTIVITY_LIMITS.activity_type),
  instructions: z.string().min(1).max(ACTIVITY_LIMITS.instructions),
  materials: z.string().min(1).max(ACTIVITY_LIMITS.materials),
  assessment: z.string().min(1).max(ACTIVITY_LIMITS.assessment),
  differentiation: z.string().min(1).max(ACTIVITY_LIMITS.differentiation),
})

export type Activity = z.infer<typeof ActivitySchema>
