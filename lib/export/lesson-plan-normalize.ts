import type { Json } from "@/lib/types/database";

/**
 * Shared week-plan shapes and the coercion that produces them.
 *
 * ── Why these are not in lesson-plan-exporter.ts ────────────────────────────
 * They used to be. That module also imports `docx` and `./pdf-generator`, and
 * pdf-generator.ts does `import jsPDF from "jspdf"` — the DEFAULT import, which
 * resolves to jspdf's CJS build in Node (where the default happens to be the
 * constructor) and to its ESM build in the browser (where the default is a
 * plain object and `new` throws). See the note at the top of
 * lib/export/document-exporter.ts, which hit exactly this.
 *
 * That was fine while the only caller was the server export route. The moment a
 * client component needed `normalizeDailyLesson` — the planner, to build the
 * document it sends to Google Drive — importing it dragged docx and a
 * browser-unsafe jsPDF into the page bundle.
 *
 * This module is pure data coercion: no docx, no jsPDF, safe in either runtime.
 * lesson-plan-exporter.ts re-exports everything here, so existing server-side
 * imports are unchanged.
 */

export interface LessonFlowSection {
  section: string
  duration_minutes?: number
  description?: string
  teacher_actions?: string
  student_actions?: string
}

export interface SubjectLesson {
  subject: string
  duration_minutes?: number
  standards?: string[] | null
  objectives?: string[] | null
  materials?: string[] | null
  lesson_flow?: LessonFlowSection[] | null
  assessment?: string | null
  homework?: string | null
  notes?: string | null
  differentiation?: Json | null
}

export interface DailyLesson {
  day_of_week: string
  date: string
  morning_routine?: string | null
  closing_routine?: string | null
  subjects: SubjectLesson[]
}

export interface LessonPlanMeta {
  week_start_date: string
  grade_level: string
}

export interface ExportData {
  lessonPlan: LessonPlanMeta
  dailyLessons: DailyLesson[]
}

// ---------------------------------------------------------------------------
// Normalizers
//
// Several columns on subject_lessons are stored as Postgres `jsonb` and arrive
// from Supabase typed as `Json`. The exporters need concrete `string[]` /
// `LessonFlowSection[]` shapes, so we coerce here at the boundary instead of
// scattering type guards through every render path.
// ---------------------------------------------------------------------------

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
}

function normalizeLessonFlow(value: unknown): LessonFlowSection[] {
  if (!Array.isArray(value)) return [];
  const sections: LessonFlowSection[] = [];
  for (const entry of value) {
    if (!isPlainObject(entry)) continue;
    const section = entry.section;
    if (typeof section !== "string") continue;
    const duration = entry.duration_minutes;
    const description = entry.description;
    const teacherActions = entry.teacher_actions;
    const studentActions = entry.student_actions;
    sections.push({
      section,
      duration_minutes: typeof duration === "number" ? duration : undefined,
      description: typeof description === "string" ? description : undefined,
      teacher_actions:
        typeof teacherActions === "string" ? teacherActions : undefined,
      student_actions:
        typeof studentActions === "string" ? studentActions : undefined,
    });
  }
  return sections;
}

function normalizeNullableString(value: unknown): string | null {
  return typeof value === "string" ? value : null;
}

function normalizeNullableNumber(value: unknown): number | undefined {
  return typeof value === "number" ? value : undefined;
}

export interface RawSubjectLessonLike {
  subject?: unknown
  duration_minutes?: unknown
  standards?: unknown
  objectives?: unknown
  materials?: unknown
  lesson_flow?: unknown
  assessment?: unknown
  homework?: unknown
  notes?: unknown
  differentiation?: unknown
}

export interface RawDailyLessonLike {
  day_of_week?: unknown
  date?: unknown
  morning_routine?: unknown
  closing_routine?: unknown
  subjects?: RawSubjectLessonLike[]
}

export function normalizeSubjectLesson(
  raw: RawSubjectLessonLike,
): SubjectLesson {
  return {
    subject: typeof raw.subject === "string" ? raw.subject : "",
    duration_minutes: normalizeNullableNumber(raw.duration_minutes),
    standards: normalizeStringArray(raw.standards),
    objectives: normalizeStringArray(raw.objectives),
    materials: normalizeStringArray(raw.materials),
    lesson_flow: normalizeLessonFlow(raw.lesson_flow),
    assessment: normalizeNullableString(raw.assessment),
    homework: normalizeNullableString(raw.homework),
    notes: normalizeNullableString(raw.notes),
    differentiation: (raw.differentiation ?? null) as Json | null,
  };
}

export function normalizeDailyLesson(raw: RawDailyLessonLike): DailyLesson {
  return {
    day_of_week:
      typeof raw.day_of_week === "string" ? raw.day_of_week : "",
    date: typeof raw.date === "string" ? raw.date : "",
    morning_routine: normalizeNullableString(raw.morning_routine),
    closing_routine: normalizeNullableString(raw.closing_routine),
    subjects: (raw.subjects ?? []).map(normalizeSubjectLesson),
  };
}
