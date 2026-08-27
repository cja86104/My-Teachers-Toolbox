import { z } from 'zod'
import { coerceAIText } from '@/lib/export/coerce-text'

/**
 * The one definition of what a subject lesson's content may look like, and the
 * coercion that turns a model's answer into it.
 *
 * ── Why this file exists ─────────────────────────────────────────────────────
 * On 2026-04-21 a validation pass gave POST /api/planner/update-subject — the
 * Save route — a strict schema: `.strict()` on every lesson_flow item, and
 * `differentiation` as a flat Record<string, string>. Before that it did a bare
 * `await request.json()` and stored whatever arrived.
 *
 * The routes that PRODUCE that content did not get the same treatment.
 * /api/planner/regenerate-day validates the model with a permissive JsonSchema
 * (any JSON at all), and /api/planner/regenerate-subject does a bare
 * `JSON.parse` with no validation whatsoever. Both write straight to jsonb.
 *
 * So one half of the pipe became strict and the other stayed open, and the
 * result is the bug teachers actually hit: generate a plan and Save works;
 * regenerate a day and Save returns 400, because the model put an extra key in
 * a lesson_flow step or nested an object under differentiation.
 *
 * Everything here is shared by both ends. `SubjectContentSchema` is what Save
 * accepts; `normalizeSubjectContent` is what regeneration runs its model output
 * through. They cannot drift, because there is only one of each.
 */

/** Bounds POST /api/planner/update-subject has enforced since 2026-04-21. */
export const SUBJECT_LIMITS = {
  id: 100,
  subject: 500,
  shortText: 500,
  longText: 5_000,
  arrayItems: 50,
  differentiationKeys: 20,
  differentiationKey: 100,
} as const

/**
 * A lesson-flow step.
 *
 * `.strict()` is deliberate and load-bearing on the Save path: an unrecognised
 * key means the model invented structure the renderer will not display, and
 * silently storing it produces a lesson that looks complete in the database and
 * incomplete on screen. Regeneration does not hand raw model output to this —
 * it runs `normalizeSubjectContent` first, which keeps the recognised fields
 * and folds anything else into the description rather than discarding it.
 */
export const LessonFlowItemSchema = z
  .object({
    section: z.string().max(SUBJECT_LIMITS.shortText).optional(),
    duration_minutes: z.number().finite().optional(),
    description: z.string().max(SUBJECT_LIMITS.longText).optional(),
    teacher_actions: z.string().max(SUBJECT_LIMITS.longText).optional(),
    student_actions: z.string().max(SUBJECT_LIMITS.longText).optional(),
    management_tips: z.string().max(SUBJECT_LIMITS.longText).optional(),
  })
  .strict()

export const DifferentiationSchema = z
  .record(
    z.string().max(SUBJECT_LIMITS.differentiationKey),
    z.string().max(SUBJECT_LIMITS.longText),
  )
  .refine((obj) => Object.keys(obj).length <= SUBJECT_LIMITS.differentiationKeys, {
    message: `differentiation may not have more than ${SUBJECT_LIMITS.differentiationKeys} keys`,
  })

const textArray = z
  .array(z.string().max(SUBJECT_LIMITS.shortText))
  .max(SUBJECT_LIMITS.arrayItems)
  .nullable()
  .optional()

const longText = z.string().max(SUBJECT_LIMITS.longText).nullable().optional()

/** The content fields of a subject lesson, exactly as Save accepts them. */
export const SubjectContentSchema = z.object({
  subject: z.string().max(SUBJECT_LIMITS.subject).optional(),
  duration_minutes: z.number().finite().optional(),
  standards: textArray,
  objectives: textArray,
  materials: textArray,
  lesson_flow: z
    .array(LessonFlowItemSchema)
    .max(SUBJECT_LIMITS.arrayItems)
    .nullable()
    .optional(),
  differentiation: DifferentiationSchema.nullable().optional(),
  assessment: longText,
  homework: longText,
  notes: longText,
})

/** The full POST /api/planner/update-subject request body. */
export const SubjectUpdateSchema = SubjectContentSchema.extend({
  id: z.string().min(1).max(SUBJECT_LIMITS.id),
})

export type SubjectContent = z.infer<typeof SubjectContentSchema>

/** The six keys a lesson-flow step may carry, in render order. */
const FLOW_TEXT_KEYS = [
  'description',
  'teacher_actions',
  'student_actions',
  'management_tips',
] as const

function clampText(value: unknown, max: number): string | null {
  const text = coerceAIText(value)
  if (!text) return null
  return text.length > max ? text.slice(0, max) : text
}

function normalizeStringArray(value: unknown): string[] | null {
  if (value === null || value === undefined) return null

  // A model asked for a list sometimes answers with one string, sometimes with
  // a list of objects. Both become a list of strings rather than being dropped.
  const items = Array.isArray(value) ? value : [value]
  const out = items
    .map((item) => clampText(item, SUBJECT_LIMITS.shortText))
    .filter((item): item is string => item !== null)
    .slice(0, SUBJECT_LIMITS.arrayItems)

  return out.length > 0 ? out : null
}

/**
 * Coerces a lesson-flow array into the six-key shape Save accepts.
 *
 * Unrecognised keys are not thrown away — they are appended to that step's
 * description as `Label: value`. A teacher's regenerated lesson must never come
 * back with less in it than the model produced; that is the difference between
 * a validation layer and a data-loss bug.
 */
function normalizeLessonFlow(value: unknown): SubjectContent['lesson_flow'] {
  if (!Array.isArray(value)) return null

  const steps = value
    .filter((step): step is Record<string, unknown> =>
      step !== null && typeof step === 'object' && !Array.isArray(step),
    )
    .map((step) => {
      const out: Record<string, string | number> = {}

      const section = clampText(step.section, SUBJECT_LIMITS.shortText)
      out.section = section ?? 'Section'

      const duration = step.duration_minutes
      if (typeof duration === 'number' && Number.isFinite(duration)) {
        out.duration_minutes = duration
      } else {
        // Models often answer "15" or "15 min" where a number was asked for.
        const parsed = Number.parseInt(coerceAIText(duration), 10)
        if (Number.isFinite(parsed)) out.duration_minutes = parsed
      }

      const extras: string[] = []
      for (const [key, nested] of Object.entries(step)) {
        if (key === 'section' || key === 'duration_minutes') continue
        if ((FLOW_TEXT_KEYS as readonly string[]).includes(key)) continue
        const text = coerceAIText(nested, 1)
        if (text) extras.push(`${key.replace(/[_-]+/g, ' ')}: ${text}`)
      }

      for (const key of FLOW_TEXT_KEYS) {
        const text = clampText(step[key], SUBJECT_LIMITS.longText)
        if (text) out[key] = text
      }

      if (extras.length > 0) {
        const merged = [out.description, ...extras].filter(Boolean).join('\n')
        out.description = merged.slice(0, SUBJECT_LIMITS.longText)
      }

      return out
    })
    .slice(0, SUBJECT_LIMITS.arrayItems)

  return steps.length > 0 ? (steps as SubjectContent['lesson_flow']) : null
}

/**
 * Coerces differentiation into the flat Record<string, string> Save accepts.
 *
 * A nested object or a list under a key is flattened by `coerceAIText` rather
 * than rejected, so "ell_support: { visuals: [...] }" survives as readable text
 * instead of failing the save.
 */
function normalizeDifferentiation(value: unknown): Record<string, string> | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    // A bare string is still useful content; keep it under a general heading.
    const text = clampText(value, SUBJECT_LIMITS.longText)
    return text ? { general: text } : null
  }

  const out: Record<string, string> = {}
  for (const [key, nested] of Object.entries(value as Record<string, unknown>)) {
    if (Object.keys(out).length >= SUBJECT_LIMITS.differentiationKeys) break
    const text = clampText(nested, SUBJECT_LIMITS.longText)
    if (text) out[key.slice(0, SUBJECT_LIMITS.differentiationKey)] = text
  }

  return Object.keys(out).length > 0 ? out : null
}

/**
 * Turns one subject's raw model output into content Save will accept.
 *
 * Returns only the fields the model actually supplied, so a caller can spread
 * it into an update without blanking columns the model said nothing about —
 * a regeneration that omits `homework` must leave the teacher's homework alone,
 * not erase it.
 */
export function normalizeSubjectContent(raw: unknown): SubjectContent {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {}

  const source = raw as Record<string, unknown>
  const out: SubjectContent = {}

  const has = (key: string) => Object.prototype.hasOwnProperty.call(source, key)

  if (has('standards')) out.standards = normalizeStringArray(source.standards)
  if (has('objectives')) out.objectives = normalizeStringArray(source.objectives)
  if (has('materials')) out.materials = normalizeStringArray(source.materials)
  if (has('lesson_flow')) out.lesson_flow = normalizeLessonFlow(source.lesson_flow)
  if (has('differentiation')) {
    out.differentiation = normalizeDifferentiation(source.differentiation)
  }
  if (has('assessment')) out.assessment = clampText(source.assessment, SUBJECT_LIMITS.longText)
  if (has('homework')) out.homework = clampText(source.homework, SUBJECT_LIMITS.longText)
  if (has('notes')) out.notes = clampText(source.notes, SUBJECT_LIMITS.longText)

  return out
}

/** Normalised comparison key for matching a model's subject to a stored row. */
export function subjectKey(name: unknown): string {
  return coerceAIText(name).toLowerCase().replace(/\s+/g, ' ').trim()
}
