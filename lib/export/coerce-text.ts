/**
 * Flattens any JSON value into the plain text the UI and the exporters render.
 *
 * ── Why this is its own module ───────────────────────────────────────────────
 * Two callers need it and they must not each grow their own copy:
 *
 *   lib/validation/activity.ts   — coerces a model's answer into the strings
 *                                  the Activity type promises.
 *   lib/export/lesson-plan-document.ts
 *                                — renders a subject's `differentiation`,
 *                                  a jsonb column that /api/planner/regenerate-subject
 *                                  writes without validating, so it can hold a
 *                                  flat object, a nested one, or a list.
 *
 * It lives here rather than in lib/validation/activity.ts because that module
 * builds zod schemas at import time. `lesson-plan-document.ts` is pulled into a
 * client bundle, and importing it for one pure function would drag zod along
 * with it.
 *
 * ── Lossless by design ───────────────────────────────────────────────────────
 * Every leaf survives into the output. Nothing is dropped, truncated or
 * replaced with a placeholder — a teacher must never be shown content that was
 * not written for her, and must never silently lose content that was.
 *
 *   "Fold the plate"                     → "Fold the plate"
 *   ["Fold it", "Label it"]              → "Fold it\nLabel it"
 *   { below: "pre-cut", above: "mixed" } → "Below: pre-cut\nAbove: mixed"
 */

/**
 * "below_grade_level" → "Below Grade Level", "ellSupport" → "Ell Support".
 *
 * Used when a value is an object where a paragraph was expected, so the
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
 * `depth` only changes the separator. Top-level lists become one item per line,
 * matching the `whitespace-pre-line` rendering used throughout the app; a list
 * nested inside an object stays inline so a labelled line is not split across
 * several lines with its label orphaned above them.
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
  // casting keeps this total without an `as any`, and an empty value fails the
  // callers' own emptiness checks rather than passing something meaningless on.
  return ''
}
