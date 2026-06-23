import {
  Document,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  Packer,
} from "docx";
import type { Json } from "@/lib/types/database";
import { PDFGenerator } from "./pdf-generator";

interface SubjectInput {
  name: string;
  duration: number;
  standards?: string;
  objectives?: string;
  notes?: string;
}

interface DayInput {
  day_of_week: string;
  date: string;
  subjects: SubjectInput[];
}

interface WeekPlannerInput {
  grade_level: string;
  week_start_date: string;
  days: DayInput[];
}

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

const DAY_ORDER: Record<string, number> = {
  Monday: 1,
  Tuesday: 2,
  Wednesday: 3,
  Thursday: 4,
  Friday: 5,
};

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

export class LessonPlanExporter {
  private data: ExportData;

  constructor(data: ExportData) {
    this.data = data;
  }

  toText(): string {
    const { lessonPlan, dailyLessons } = this.data;
    const sorted = [...dailyLessons].sort(
      (a, b) => DAY_ORDER[a.day_of_week] - DAY_ORDER[b.day_of_week],
    );

    let text = `LESSON PLAN - Week of ${new Date(lessonPlan.week_start_date).toLocaleDateString()}\n`;
    text += `Grade ${lessonPlan.grade_level}\n`;
    text += `=${"=".repeat(70)}\n\n`;

    sorted.forEach((day) => {
      text += `\n${day.day_of_week.toUpperCase()} - ${new Date(day.date).toLocaleDateString()}\n`;
      text += `${"-".repeat(70)}\n\n`;

      if (day.morning_routine) {
        text += `MORNING ROUTINE:\n${day.morning_routine}\n\n`;
      }

      day.subjects.forEach((subject: SubjectLesson) => {
        text += `\n[${subject.subject}] - ${subject.duration_minutes} minutes\n\n`;

        if (subject.standards?.length) {
          text += `Standards: ${subject.standards.join(", ")}\n\n`;
        }

        if (subject.objectives?.length) {
          text += `Learning Objectives:\n`;
          subject.objectives.forEach((obj) => (text += `  - ${obj}\n`));
          text += `\n`;
        }

        if (subject.materials?.length) {
          text += `Materials: ${subject.materials.join(", ")}\n\n`;
        }

        if (subject.lesson_flow?.length) {
          text += `Lesson Flow:\n`;
          subject.lesson_flow.forEach((section: LessonFlowSection) => {
            text += `\n  ${section.section} (${section.duration_minutes} min)\n`;
            if (section.description) text += `  ${section.description}\n`;
            if (section.teacher_actions)
              text += `  Teacher: ${section.teacher_actions}\n`;
            if (section.student_actions)
              text += `  Students: ${section.student_actions}\n`;
          });
          text += `\n`;
        }

        if (subject.assessment) {
          text += `Assessment: ${subject.assessment}\n\n`;
        }

        if (subject.homework) {
          text += `Homework: ${subject.homework}\n\n`;
        }

        if (subject.notes) {
          text += `Notes: ${subject.notes}\n\n`;
        }
      });

      if (day.closing_routine) {
        text += `CLOSING ROUTINE:\n${day.closing_routine}\n\n`;
      }
    });

    return text;
  }

  toMarkdown(): string {
    const { lessonPlan, dailyLessons } = this.data;
    const sorted = [...dailyLessons].sort(
      (a, b) => DAY_ORDER[a.day_of_week] - DAY_ORDER[b.day_of_week],
    );

    let md = `# Lesson Plan - Week of ${new Date(lessonPlan.week_start_date).toLocaleDateString()}\n\n`;
    md += `**Grade:** ${lessonPlan.grade_level}\n\n`;
    md += `---\n\n`;

    sorted.forEach((day) => {
      md += `## ${day.day_of_week} - ${new Date(day.date).toLocaleDateString()}\n\n`;

      if (day.morning_routine) {
        md += `### ☀️ Morning Routine\n${day.morning_routine}\n\n`;
      }

      day.subjects.forEach((subject: SubjectLesson) => {
        md += `### 📚 ${subject.subject} (${subject.duration_minutes} minutes)\n\n`;

        if (subject.standards?.length) {
          md += `**Standards:** ${subject.standards.join(", ")}\n\n`;
        }

        if (subject.objectives?.length) {
          md += `**Learning Objectives:**\n`;
          subject.objectives.forEach((obj) => (md += `- ${obj}\n`));
          md += `\n`;
        }

        if (subject.materials?.length) {
          md += `**Materials:** ${subject.materials.join(", ")}\n\n`;
        }

        if (subject.lesson_flow?.length) {
          md += `**Lesson Flow:**\n\n`;
          subject.lesson_flow.forEach((section: LessonFlowSection) => {
            md += `#### ${section.section} (${section.duration_minutes} min)\n`;
            if (section.description) md += `${section.description}\n\n`;
            if (section.teacher_actions)
              md += `**Teacher Actions:** ${section.teacher_actions}\n\n`;
            if (section.student_actions)
              md += `**Student Actions:** ${section.student_actions}\n\n`;
          });
        }

        if (subject.assessment)
          md += `**Assessment:** ${subject.assessment}\n\n`;
        if (subject.homework) md += `**Homework:** ${subject.homework}\n\n`;
        if (subject.notes) md += `**Notes:** ${subject.notes}\n\n`;
      });

      if (day.closing_routine) {
        md += `### 🌙 Closing Routine\n${day.closing_routine}\n\n`;
      }

      md += `---\n\n`;
    });

    return md;
  }

  toHTML(): string {
    const { lessonPlan, dailyLessons } = this.data;
    const sorted = [...dailyLessons].sort(
      (a, b) => DAY_ORDER[a.day_of_week] - DAY_ORDER[b.day_of_week],
    );

    let html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Lesson Plan - ${new Date(lessonPlan.week_start_date).toLocaleDateString()}</title>
  <style>
    body { font-family: Arial, sans-serif; max-width: 900px; margin: 40px auto; padding: 20px; line-height: 1.6; }
    h1 { color: #f97316; border-bottom: 3px solid #fb923c; padding-bottom: 10px; }
    h2 { color: #fb7185; margin-top: 40px; border-bottom: 2px solid #fda4af; padding-bottom: 8px; }
    h3 { color: #334155; margin-top: 30px; }
    h4 { color: #475569; margin-top: 20px; }
    .subject { background: #fef2f2; padding: 20px; margin: 20px 0; border-radius: 8px; border-left: 4px solid #fb7185; }
    .routine { background: #fff7ed; padding: 15px; margin: 15px 0; border-radius: 8px; }
    .lesson-section { background: #f8fafc; padding: 15px; margin: 10px 0; border-radius: 6px; }
    strong { color: #1e293b; }
    @media print { body { margin: 20px; } }
  </style>
</head>
<body>
  <h1>Lesson Plan - Week of ${new Date(lessonPlan.week_start_date).toLocaleDateString()}</h1>
  <p><strong>Grade:</strong> ${lessonPlan.grade_level}</p>
`;

    sorted.forEach((day) => {
      html += `<h2>${day.day_of_week} - ${new Date(day.date).toLocaleDateString()}</h2>`;

      if (day.morning_routine) {
        html += `<div class="routine"><h3>☀️ Morning Routine</h3><p>${day.morning_routine}</p></div>`;
      }

      day.subjects.forEach((subject: SubjectLesson) => {
        html += `<div class="subject">`;
        html += `<h3>📚 ${subject.subject} (${subject.duration_minutes} minutes)</h3>`;

        if (subject.standards?.length) {
          html += `<p><strong>Standards:</strong> ${subject.standards.join(", ")}</p>`;
        }

        if (subject.objectives?.length) {
          html += `<p><strong>Learning Objectives:</strong></p><ul>`;
          subject.objectives.forEach(
            (obj) => (html += `<li>${obj}</li>`),
          );
          html += `</ul>`;
        }

        if (subject.materials?.length) {
          html += `<p><strong>Materials:</strong> ${subject.materials.join(", ")}</p>`;
        }

        if (subject.lesson_flow?.length) {
          html += `<h4>Lesson Flow</h4>`;
          subject.lesson_flow.forEach((section: LessonFlowSection) => {
            html += `<div class="lesson-section">`;
            html += `<strong>${section.section} (${section.duration_minutes} min)</strong>`;
            if (section.description) html += `<p>${section.description}</p>`;
            if (section.teacher_actions)
              html += `<p><em>Teacher:</em> ${section.teacher_actions}</p>`;
            if (section.student_actions)
              html += `<p><em>Students:</em> ${section.student_actions}</p>`;
            html += `</div>`;
          });
        }

        if (subject.assessment)
          html += `<p><strong>Assessment:</strong> ${subject.assessment}</p>`;
        if (subject.homework)
          html += `<p><strong>Homework:</strong> ${subject.homework}</p>`;
        if (subject.notes)
          html += `<p><strong>Notes:</strong> ${subject.notes}</p>`;

        html += `</div>`;
      });

      if (day.closing_routine) {
        html += `<div class="routine"><h3>🌙 Closing Routine</h3><p>${day.closing_routine}</p></div>`;
      }
    });

    html += `</body></html>`;
    return html;
  }

  toJSON(): string {
    return JSON.stringify(this.data, null, 2);
  }

  async toDOCX(): Promise<Blob> {
    const { lessonPlan, dailyLessons } = this.data;
    const sorted = [...dailyLessons].sort(
      (a, b) => DAY_ORDER[a.day_of_week] - DAY_ORDER[b.day_of_week],
    );

    const sections = [];

    sections.push(
      new Paragraph({
        text: `Lesson Plan - Week of ${new Date(lessonPlan.week_start_date).toLocaleDateString()}`,
        heading: HeadingLevel.HEADING_1,
        alignment: AlignmentType.CENTER,
      }),
      new Paragraph({
        text: `Grade ${lessonPlan.grade_level}`,
        alignment: AlignmentType.CENTER,
      }),
      new Paragraph({ text: "" }),
    );

    sorted.forEach((day) => {
      sections.push(
        new Paragraph({
          text: `${day.day_of_week} - ${new Date(day.date).toLocaleDateString()}`,
          heading: HeadingLevel.HEADING_2,
        }),
      );

      if (day.morning_routine) {
        sections.push(
          new Paragraph({
            text: "Morning Routine",
            heading: HeadingLevel.HEADING_3,
          }),
          new Paragraph({ text: day.morning_routine }),
          new Paragraph({ text: "" }),
        );
      }

      day.subjects.forEach((subject: SubjectLesson) => {
        sections.push(
          new Paragraph({
            text: `${subject.subject} (${subject.duration_minutes} minutes)`,
            heading: HeadingLevel.HEADING_3,
          }),
        );

        if (subject.objectives?.length) {
          sections.push(
            new Paragraph({
              children: [new TextRun({ text: "Learning Objectives:", bold: true })],
            }),
          );
          subject.objectives.forEach((obj) => {
            sections.push(
              new Paragraph({ text: `• ${obj}`, bullet: { level: 0 } }),
            );
          });
          sections.push(new Paragraph({ text: "" }));
        }

        if (subject.assessment) {
          sections.push(
            new Paragraph({
              children: [new TextRun({ text: "Assessment:", bold: true })],
            }),
            new Paragraph({ text: subject.assessment }),
            new Paragraph({ text: "" }),
          );
        }
      });

      if (day.closing_routine) {
        sections.push(
          new Paragraph({
            text: "Closing Routine",
            heading: HeadingLevel.HEADING_3,
          }),
          new Paragraph({ text: day.closing_routine }),
          new Paragraph({ text: "" }),
        );
      }
    });

    const doc = new Document({
      sections: [{ children: sections }],
    });

    return await Packer.toBlob(doc);
  }

  async toPDF(): Promise<Blob> {
    const generator = new PDFGenerator(this.data);
    return generator.generate();
  }
}
