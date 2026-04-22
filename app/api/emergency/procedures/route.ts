import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireActiveSubscription } from "@/lib/supabase/subscription";
import { parseRequestBody } from "@/lib/validation/request";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";

const POSTSchema = z
  .object({
    grade_level: z.string().trim().max(100).nullable().optional(),
    fire: z.string().max(20_000),
    lockdown: z.string().max(20_000),
    medical: z.string().max(20_000),
    allergy: z.string().max(20_000),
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
    const { grade_level, fire, lockdown, medical, allergy } = body;

    const pdfDoc = await PDFDocument.create();
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    const procedures = [
      { title: "FIRE EMERGENCY", content: fire, color: rgb(0.8, 0.2, 0.2) },
      {
        title: "LOCKDOWN EMERGENCY",
        content: lockdown,
        color: rgb(0.9, 0.5, 0.1),
      },
      {
        title: "MEDICAL EMERGENCY",
        content: medical,
        color: rgb(0.8, 0.2, 0.6),
      },
      {
        title: "ALLERGIC REACTION",
        content: allergy,
        color: rgb(0.6, 0.2, 0.8),
      },
    ];

    procedures.forEach((proc) => {
      const page = pdfDoc.addPage([612, 792]);
      let yPosition = 700;

      // Title with color
      page.drawText(proc.title, {
        x: 50,
        y: yPosition,
        size: 28,
        font: boldFont,
        color: proc.color,
      });
      yPosition -= 40;

      page.drawText(`Grade ${grade_level ?? ""} - Emergency Procedures`, {
        x: 50,
        y: yPosition,
        size: 12,
        font: font,
        color: rgb(0.4, 0.4, 0.4),
      });
      yPosition -= 40;

      // Draw border
      page.drawRectangle({
        x: 40,
        y: 100,
        width: 532,
        height: yPosition - 100,
        borderColor: proc.color,
        borderWidth: 3,
      });

      yPosition -= 20;

      // Content
      const lines = proc.content.split("\n");
      lines.forEach((line) => {
        if (yPosition < 120) return;
        page.drawText(line, {
          x: 60,
          y: yPosition,
          size: 14,
          font: line.match(/^\d+\./) ? boldFont : font,
          color: rgb(0, 0, 0),
        });
        yPosition -= 22;
      });

      // Footer
      page.drawText("⚠ POST THIS CARD IN A VISIBLE LOCATION ⚠", {
        x: 50,
        y: 50,
        size: 12,
        font: boldFont,
        color: rgb(0.6, 0.6, 0.6),
      });
    });

    const pdfBytes = await pdfDoc.save();

    return new NextResponse(Buffer.from(pdfBytes), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="emergency-procedures-${new Date().toISOString().split("T")[0]}.pdf"`,
      },
    });
  } catch (error) {
    console.error("Emergency procedures error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
