import { z } from 'zod'
import { coerceAIText } from '@/lib/export/coerce-text'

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
 * Re-exported so callers that reason about an Activity find the coercion
 * alongside the schema that applies it. The implementation lives in
 * lib/export/coerce-text.ts because the exporters need it too and that
 * module carries no zod import into their client bundles.
 */
export { coerceAIText }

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
