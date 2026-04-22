import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireActiveSubscription } from "@/lib/supabase/subscription";
import { parseRequestBody } from "@/lib/validation/request";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";

const SnapshotStudentSchema = z
  .object({
    name: z.string().trim().min(1).max(200),
    notes: z.string().trim().max(1_000).optional(),
  })
  .strict();

const POSTSchema = z
  .object({
    grade_level: z.string().trim().max(100).nullable().optional(),
    students: z.array(SnapshotStudentSchema).max(200),
    classroom_helpers: z.string().trim().max(5_000).optional(),
    seating_chart: z.string().trim().max(5_000).optional(),
    key_routines: z.string().trim().max(10_000).optional(),
    emergency_contacts: z.string().trim().max(5_000).optional(),
  })
  .strict();

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    const { data: body, response: invalid } = await parseRequestBody(
      request,
      POSTSchema,
    );
    if (invalid) return invalid;
    const {
      grade_level,
      students,
      classroom_helpers,
      seating_chart,
      key_routines,
      emergency_contacts,
    } = body;

    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([612, 792]);
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    let yPosition = 750;

    page.drawText("CLASS SNAPSHOT", {
      x: 50,
      y: yPosition,
      size: 24,
      font: boldFont,
      color: rgb(0.2, 0.2, 0.2),
    });
    yPosition -= 20;
    page.drawText(`Grade ${grade_level ?? ""}`, {
      x: 50,
      y: yPosition,
      size: 14,
      font: font,
      color: rgb(0.4, 0.4, 0.4),
    });
    yPosition -= 40;

    page.drawText("STUDENTS", {
      x: 50,
      y: yPosition,
      size: 16,
      font: boldFont,
      color: rgb(0.2, 0.2, 0.2),
    });
    yPosition -= 25;

    students.forEach((student) => {
      if (yPosition < 100) {
        return;
      }

      const studentText = `${student.name}${student.notes ? ` - ${student.notes}` : ""}`;
      page.drawText(`• ${studentText}`, {
        x: 60,
        y: yPosition,
        size: 10,
        font: font,
        color: rgb(0, 0, 0),
      });
      yPosition -= 15;
    });
    yPosition -= 15;

    if (classroom_helpers) {
      page.drawText("CLASSROOM HELPERS", {
        x: 50,
        y: yPosition,
        size: 16,
        font: boldFont,
        color: rgb(0.2, 0.2, 0.2),
      });
      yPosition -= 20;

      const lines = classroom_helpers.split("\n");
      lines.forEach((line) => {
        if (yPosition < 100) return;
        page.drawText(line, {
          x: 60,
          y: yPosition,
          size: 10,
          font: font,
          color: rgb(0, 0, 0),
        });
        yPosition -= 15;
      });
      yPosition -= 15;
    }

    if (seating_chart) {
      page.drawText("SEATING CHART", {
        x: 50,
        y: yPosition,
        size: 16,
        font: boldFont,
        color: rgb(0.2, 0.2, 0.2),
      });
      yPosition -= 20;

      const lines = seating_chart.split("\n");
      lines.forEach((line) => {
        if (yPosition < 100) return;
        page.drawText(line, {
          x: 60,
          y: yPosition,
          size: 10,
          font: font,
          color: rgb(0, 0, 0),
        });
        yPosition -= 15;
      });
      yPosition -= 15;
    }

    if (key_routines) {
      page.drawText("KEY ROUTINES", {
        x: 50,
        y: yPosition,
        size: 16,
        font: boldFont,
        color: rgb(0.2, 0.2, 0.2),
      });
      yPosition -= 20;

      const lines = key_routines.split("\n");
      lines.forEach((line) => {
        if (yPosition < 100) return;
        page.drawText(line, {
          x: 60,
          y: yPosition,
          size: 10,
          font: font,
          color: rgb(0, 0, 0),
        });
        yPosition -= 15;
      });
      yPosition -= 15;
    }

    if (emergency_contacts) {
      page.drawText("EMERGENCY CONTACTS", {
        x: 50,
        y: yPosition,
        size: 16,
        font: boldFont,
        color: rgb(0.2, 0.2, 0.2),
      });
      yPosition -= 20;

      const lines = emergency_contacts.split("\n");
      lines.forEach((line) => {
        if (yPosition < 100) return;
        page.drawText(line, {
          x: 60,
          y: yPosition,
          size: 10,
          font: font,
          color: rgb(0, 0, 0),
        });
        yPosition -= 15;
      });
    }

    const pdfBytes = await pdfDoc.save();

    return new NextResponse(Buffer.from(pdfBytes), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="class-snapshot-${new Date().toISOString().split("T")[0]}.pdf"`,
      },
    });
  } catch (error) {
    console.error("Class snapshot error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
