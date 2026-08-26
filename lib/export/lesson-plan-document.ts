import { coerceAIText } from '@/lib/export/coerce-text'
import type {
  DailyLesson,
  ExportData,
  LessonFlowSection,
  SubjectLesson,
} from '@/lib/export/lesson-plan-normalize'
import type {
  DocumentSection,
  GeneratedDocument,
} from '@/lib/export/document-exporter'

/**
 * Turns a week plan into the shared document shape so it can be saved to a
 * teacher's Google Drive through the same route as everything else.
 *
 * ── Why this exists rather than a second Drive route ─────────────────────────
 * `/api/google/drive/save` takes a `GeneratedDocument` and nothing
 * feature-specific: it validates the structure, builds the .docx server-side
 * and uploads it. "Save to Google Drive" is therefore the same operation
 * everywhere in the app — one route, one set of Google credentials, one
 * behaviour a teacher can learn once. A week plan does not need its own
 * upload path; it needs to be described in the shape that route speaks.
 *
 * ── What this does NOT change ────────────────────────────────────────────────
 * The planner's existing Download menu is untouched. Those files are built by
 * `LessonPlanExporter` on the server (/api/planner/export/[id]) and keep their
 * purpose-built week-plan layout. This module feeds Drive only.
 *
 * Content is taken from the same normalised `ExportData` the download route
 * uses, so the Google Doc carries the same material as the Word download —
 * plus `differentiation`, which `LessonPlanExporter.toText()` currently omits.
 */

/**
 * Limits enforced by `SaveSchema` in app/api/google/drive/save/route.ts.
 *
 * Mirrored here so a document is built to fit rather than rejected at the
 * boundary. A week plan that downloads perfectly but 400s on the way to Drive
 * is the exact class of split this codebase has already been bitten by.
 */
const DRIVE = {
  title: 300,
  description: 2_000,
  header: 1_000,
  sections: 60,
  sectionTitle: 500,
  sectionContent: 20_000,
} as const

const DAY_ORDER: Record<string, number> = {
  Monday: 1,
  Tuesday: 2,
  Wednesday: 3,
  Thursday: 4,
  Friday: 5,
  Saturday: 6,
  Sunday: 7,
}

/** Locale-formatted date, or the raw value when it is not parseable. */
function formatDate(value: string): string {
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? value : parsed.toLocaleDateString()
}

function sortDays(days: readonly DailyLesson[]): DailyLesson[] {
  return [...days].sort(
    (a, b) => (DAY_ORDER[a.day_of_week] ?? 99) - (DAY_ORDER[b.day_of_week] ?? 99),
  )
}

/** Renders one lesson-flow step, skipping the parts the model did not fill in. */
function renderFlowSection(step: LessonFlowSection): string {
  const minutes =
    typeof step.duration_minutes === 'number' ? ` (${step.duration_minutes} min)` : ''
  const lines = [`${step.section}${minutes}`]
  if (step.description) lines.push(step.description)
  if (step.teacher_actions) lines.push(`Teacher: ${step.teacher_actions}`)
  if (step.student_actions) lines.push(`Students: ${step.student_actions}`)
  return lines.join('\n')
}

/**
 * One subject, as the body of a document section.
 *
 * Field order matches LessonPlanExporter.toText() so the Google Doc reads the
 * same way as the Word download. Every field is emitted only when it has
 * content — an absent homework line is better than an empty "Homework:".
 */
function renderSubject(subject: SubjectLesson): string {
  const blocks: string[] = []

  if (subject.standards?.length) {
    blocks.push(`Standards: ${subject.standards.join(', ')}`)
  }

  if (subject.objectives?.length) {
    blocks.push(
      ['Learning Objectives:', ...subject.objectives.map((o) => `  - ${o}`)].join('\n'),
    )
  }

  if (subject.materials?.length) {
    blocks.push(`Materials: ${subject.materials.join(', ')}`)
  }

  if (subject.lesson_flow?.length) {
    blocks.push(
      ['Lesson Flow:', ...subject.lesson_flow.map(renderFlowSection)].join('\n\n'),
    )
  }

  // jsonb, and /api/planner/regenerate-subject writes it without validating,
  // so it may be a flat object of strings, a nested one, or a list. The shared
  // flattener handles all three without losing a leaf.
  const differentiation = coerceAIText(subject.differentiation)
  if (differentiation) {
    blocks.push(`Differentiation:\n${differentiation}`)
  }

  if (subject.assessment) blocks.push(`Assessment: ${subject.assessment}`)
  if (subject.homework) blocks.push(`Homework: ${subject.homework}`)
  if (subject.notes) blocks.push(`Notes: ${subject.notes}`)

  return blocks.join('\n\n')
}

function textSection(title: string, content: string): DocumentSection {
  return {
    type: 'text',
    section_title: title.slice(0, DRIVE.sectionTitle),
    content,
  }
}

/**
 * Splits a section whose body exceeds Drive's per-section cap.
 *
 * Splits on blank lines so a lesson step is never cut in half, and carries the
 * heading forward as "(continued)". Truncating instead would silently drop a
 * teacher's work, which is never the right trade.
 */
function fitSection(section: DocumentSection): DocumentSection[] {
  if (section.type !== 'text' || section.content.length <= DRIVE.sectionContent) {
    return [section]
  }

  const parts: string[] = []
  let current = ''

  for (const block of section.content.split('\n\n')) {
    const candidate = current ? `${current}\n\n${block}` : block

    if (candidate.length <= DRIVE.sectionContent) {
      current = candidate
      continue
    }

    if (current) parts.push(current)

    // A single block over the cap cannot be split on blank lines; slice it so
    // the content still arrives whole across consecutive parts.
    if (block.length > DRIVE.sectionContent) {
      for (let i = 0; i < block.length; i += DRIVE.sectionContent) {
        parts.push(block.slice(i, i + DRIVE.sectionContent))
      }
      current = ''
    } else {
      current = block
    }
  }

  if (current) parts.push(current)

  return parts.map((content, index) =>
    textSection(
      index === 0 ? section.section_title : `${section.section_title} (continued)`,
      content,
    ),
  )
}

/** One section per subject, plus a routines section per day that has them. */
function buildSections(days: readonly DailyLesson[]): DocumentSection[] {
  const sections: DocumentSection[] = []

  for (const day of days) {
    const label = `${day.day_of_week}${day.date ? ` — ${formatDate(day.date)}` : ''}`

    const routines: string[] = []
    if (day.morning_routine) routines.push(`Morning Routine:\n${day.morning_routine}`)
    if (day.closing_routine) routines.push(`Closing Routine:\n${day.closing_routine}`)
    if (routines.length) {
      sections.push(textSection(`${label} — Routines`, routines.join('\n\n')))
    }

    for (const subject of day.subjects) {
      const body = renderSubject(subject)
      if (!body) continue
      const minutes =
        typeof subject.duration_minutes === 'number'
          ? ` (${subject.duration_minutes} min)`
          : ''
      sections.push(textSection(`${label} · ${subject.subject}${minutes}`, body))
    }
  }

  return sections
}

/**
 * Builds the Drive-ready document for one week plan.
 *
 * Never throws: it is called during render, so a bad plan must produce a poor
 * document rather than an unmounted page.
 */
export function lessonPlanToDocument(data: ExportData): GeneratedDocument {
  const { lessonPlan } = data
  const week = formatDate(lessonPlan.week_start_date)
  const title = `Week Plan — Grade ${lessonPlan.grade_level} — Week of ${week}`

  const sections = buildSections(sortDays(data.dailyLessons)).flatMap(fitSection)

  let fitted = sections
  if (sections.length > DRIVE.sections) {
    // Unreachable for a real week plan — it would take well over a megabyte of
    // text. Handled anyway, and handled out loud: the teacher is told what is
    // missing and where to get it, rather than receiving a short document that
    // looks complete.
    console.warn(
      `[lesson-plan-document] ${sections.length} sections exceeds the Drive limit of ${DRIVE.sections}.`,
    )
    const kept = sections.slice(0, DRIVE.sections - 1)
    kept.push(
      textSection(
        'Not included in this Google Doc',
        `This week plan was too long to fit in a single Google Doc, so ${
          sections.length - kept.length
        } section(s) were left out. Use Download → Word Document to get the complete plan.`,
      ),
    )
    fitted = kept
  }

  return {
    title: title.slice(0, DRIVE.title),
    description: `Week plan for Grade ${lessonPlan.grade_level}, week of ${week}`.slice(
      0,
      DRIVE.description,
    ),
    content: {
      header: title.slice(0, DRIVE.header),
      sections: fitted,
    },
  }
}
