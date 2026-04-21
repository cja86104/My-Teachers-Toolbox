import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { requireActiveSubscription } from "@/lib/supabase/subscription";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";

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

    const body = await request.json();
    const {
      date,
      grade_level,
      schedule_blocks,
      emergency_procedures,
      backup_lesson,
      important_contacts,
    } = body;

    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([612, 792]);
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    let yPosition = 750;

    page.drawText("DAY AT A GLANCE", {
      x: 50,
      y: yPosition,
      size: 24,
      font: boldFont,
      color: rgb(0.2, 0.2, 0.2),
    });
    yPosition -= 20;
    page.drawText(
      `${new Date(date).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}`,
      {
        x: 50,
        y: yPosition,
        size: 12,
        font: font,
        color: rgb(0.4, 0.4, 0.4),
      },
    );
    yPosition -= 10;
    page.drawText(`Grade ${grade_level}`, {
      x: 50,
      y: yPosition,
      size: 12,
      font: font,
      color: rgb(0.4, 0.4, 0.4),
    });
    yPosition -= 40;

    page.drawText("DAILY SCHEDULE", {
      x: 50,
      y: yPosition,
      size: 16,
      font: boldFont,
      color: rgb(0.2, 0.2, 0.2),
    });
    yPosition -= 25;

    schedule_blocks.forEach((block: any) => {
      if (yPosition < 100) return;
      page.drawText(`${block.time} - ${block.activity}`, {
        x: 60,
        y: yPosition,
        size: 11,
        font: boldFont,
        color: rgb(0, 0, 0),
      });
      yPosition -= 15;
      if (block.notes) {
        page.drawText(`   ${block.notes}`, {
          x: 60,
          y: yPosition,
          size: 9,
          font: font,
          color: rgb(0.3, 0.3, 0.3),
        });
        yPosition -= 15;
      }
      yPosition -= 5;
    });
    yPosition -= 15;

    if (emergency_procedures) {
      page.drawText("EMERGENCY PROCEDURES", {
        x: 50,
        y: yPosition,
        size: 16,
        font: boldFont,
        color: rgb(0.8, 0, 0),
      });
      yPosition -= 20;

      const lines = emergency_procedures.split("\n");
      lines.forEach((line: string) => {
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

    if (backup_lesson) {
      page.drawText("BACKUP LESSON", {
        x: 50,
        y: yPosition,
        size: 16,
        font: boldFont,
        color: rgb(0.2, 0.2, 0.2),
      });
      yPosition -= 20;

      const lines = backup_lesson.split("\n");
      lines.forEach((line: string) => {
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

    if (important_contacts) {
      page.drawText("IMPORTANT CONTACTS", {
        x: 50,
        y: yPosition,
        size: 16,
        font: boldFont,
        color: rgb(0.2, 0.2, 0.2),
      });
      yPosition -= 20;

      const lines = important_contacts.split("\n");
      lines.forEach((line: string) => {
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
        "Content-Disposition": `attachment; filename="day-at-glance-${date}.pdf"`,
      },
    });
  } catch (error) {
    console.error("Day at glance error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
