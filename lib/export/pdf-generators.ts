import jsPDF from "jspdf";
import type { ExportData, SubjectLesson, LessonFlowSection } from "./lesson-plan-exporter";

const DAY_ORDER: Record<string, number> = {
  Monday: 1,
  Tuesday: 2,
  Wednesday: 3,
  Thursday: 4,
  Friday: 5,
};

export class PDFGenerator {
  private doc: jsPDF;
  private data: ExportData;
  private yPosition: number = 20;
  private pageHeight: number = 280;
  private margin: number = 20;

  constructor(data: ExportData) {
    this.data = data;
    this.doc = new jsPDF();
  }

  private checkPageBreak(requiredSpace: number = 20) {
    if (this.yPosition + requiredSpace > this.pageHeight) {
      this.doc.addPage();
      this.yPosition = 20;
    }
  }

  private addText(
    text: string,
    fontSize: number = 10,
    isBold: boolean = false,
  ) {
    this.doc.setFontSize(fontSize);
    this.doc.setFont("helvetica", isBold ? "bold" : "normal");

    const lines = this.doc.splitTextToSize(text, 170);
    const lineHeight = fontSize * 0.5;

    this.checkPageBreak(lines.length * lineHeight + 5);

    lines.forEach((line: string) => {
      this.doc.text(line, this.margin, this.yPosition);
      this.yPosition += lineHeight;
    });
  }

  private addHeading(text: string, level: number = 1) {
    const sizes = { 1: 18, 2: 14, 3: 12 };
    const fontSize = sizes[level as keyof typeof sizes] || 10;

    this.checkPageBreak(fontSize * 0.5 + 8);
    this.yPosition += 5;
    this.addText(text, fontSize, true);
    this.yPosition += 3;
  }

  private addBulletPoint(text: string) {
    this.checkPageBreak(15);
    this.doc.setFontSize(10);
    this.doc.setFont("helvetica", "normal");

    const bulletX = this.margin + 5;
    const textX = this.margin + 10;

    this.doc.text("•", bulletX, this.yPosition);

    const lines = this.doc.splitTextToSize(text, 160);
    lines.forEach((line: string, idx: number) => {
      if (idx > 0) this.checkPageBreak(5);
      this.doc.text(line, textX, this.yPosition);
      this.yPosition += 5;
    });
  }

  private addSection(title: string, content: string) {
    this.checkPageBreak(20);
    this.doc.setFontSize(10);
    this.doc.setFont("helvetica", "bold");
    this.doc.text(title, this.margin, this.yPosition);
    this.yPosition += 5;

    this.doc.setFont("helvetica", "normal");
    const lines = this.doc.splitTextToSize(content, 170);
    lines.forEach((line: string) => {
      this.checkPageBreak(5);
      this.doc.text(line, this.margin, this.yPosition);
      this.yPosition += 5;
    });
    this.yPosition += 2;
  }

  generate(): Blob {
    const { lessonPlan, dailyLessons } = this.data;
    const sorted = [...dailyLessons].sort(
      (a, b) => DAY_ORDER[a.day_of_week] - DAY_ORDER[b.day_of_week],
    );

    this.addHeading(`Lesson Plan`, 1);
    this.addText(
      `Week of ${new Date(lessonPlan.week_start_date).toLocaleDateString()}`,
      12,
      true,
    );
    this.addText(`Grade ${lessonPlan.grade_level}`, 11);
    this.yPosition += 10;

    sorted.forEach((day, dayIdx) => {
      if (dayIdx > 0) this.yPosition += 5;

      this.addHeading(
        `${day.day_of_week} - ${new Date(day.date).toLocaleDateString()}`,
        2,
      );

      if (day.morning_routine) {
        this.addSection("Morning Routine", day.morning_routine);
      }

      day.subjects.forEach((subject: SubjectLesson) => {
        this.checkPageBreak(30);
        this.addHeading(
          `${subject.subject} (${subject.duration_minutes} min)`,
          3,
        );

        if (subject.standards?.length) {
          this.addText("Standards:", 10, true);
          subject.standards.forEach((std: string) => this.addBulletPoint(std));
          this.yPosition += 2;
        }

        if (subject.objectives?.length) {
          this.addText("Learning Objectives:", 10, true);
          subject.objectives.forEach((obj: string) => this.addBulletPoint(obj));
          this.yPosition += 2;
        }

        if (subject.materials?.length) {
          this.addSection("Materials", subject.materials.join(", "));
        }

        if (subject.lesson_flow?.length) {
          this.addText("Lesson Flow:", 10, true);
          subject.lesson_flow.forEach((section: LessonFlowSection) => {
            this.checkPageBreak(25);
            this.yPosition += 2;
            this.addText(
              `${section.section} (${section.duration_minutes} min)`,
              10,
              true,
            );
            if (section.description) {
              this.addText(section.description, 9);
            }
          });
          this.yPosition += 2;
        }

        if (subject.assessment) {
          this.addSection("Assessment", subject.assessment);
        }

        if (subject.homework) {
          this.addSection("Homework", subject.homework);
        }

        if (subject.notes) {
          this.addSection("Notes", subject.notes);
        }

        this.yPosition += 3;
      });

      if (day.closing_routine) {
        this.addSection("Closing Routine", day.closing_routine);
      }
    });

    return this.doc.output("blob");
  }
}
