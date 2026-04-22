import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireActiveSubscription } from "@/lib/supabase/subscription";
import { parseRequestBody } from "@/lib/validation/request";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";

const StudentSchema = z
  .object({
    id: z.string().max(100).optional(),
    name: z.string().trim().min(1).max(200),
    allergies: z.string().trim().min(1).max(2_000),
    severity: z.enum(["severe", "moderate", "mild"]),
    emergency_contact: z.string().trim().max(200).optional(),
    emergency_phone: z.string().trim().max(50).optional(),
    medications: z.string().trim().max(2_000).optional(),
    special_instructions: z.string().trim().max(5_000).optional(),
  })
  .strict();

const POSTSchema = z
  .object({
    grade_level: z.string().trim().max(100).nullable().optional(),
    students: z.array(StudentSchema).min(1).max(100),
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
    const { grade_level, students } = body;

    const pdfDoc = await PDFDocument.create();
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    students.forEach((student) => {
      const page = pdfDoc.addPage([612, 792]);
      let yPosition = 700;

      // Severity color
      const severityColor =
        student.severity === "severe"
          ? rgb(0.9, 0.1, 0.1)
          : student.severity === "moderate"
            ? rgb(0.9, 0.6, 0.1)
            : rgb(0.9, 0.8, 0.2);

      // Border based on severity
      page.drawRectangle({
        x: 30,
        y: 30,
        width: 552,
        height: 732,
        borderColor: severityColor,
        borderWidth: 8,
      });

      // Severity banner
      page.drawRectangle({
        x: 40,
        y: 680,
        width: 532,
        height: 60,
        color: severityColor,
      });

      page.drawText("⚠ ALLERGY ALERT ⚠", {
        x: 50,
        y: 710,
        size: 24,
        font: boldFont,
        color: rgb(1, 1, 1),
      });

      page.drawText(student.severity.toUpperCase(), {
        x: 50,
        y: 685,
        size: 16,
        font: boldFont,
        color: rgb(1, 1, 1),
      });

      yPosition = 640;

      // Student name
      page.drawText("STUDENT:", {
        x: 50,
        y: yPosition,
        size: 14,
        font: boldFont,
        color: rgb(0.2, 0.2, 0.2),
      });
      yPosition -= 25;
      page.drawText(student.name, {
        x: 50,
        y: yPosition,
        size: 20,
        font: boldFont,
        color: rgb(0, 0, 0),
      });
      yPosition -= 40;

      // Allergies
      page.drawText("ALLERGIES:", {
        x: 50,
        y: yPosition,
        size: 14,
        font: boldFont,
        color: rgb(0.2, 0.2, 0.2),
      });
      yPosition -= 25;
      page.drawText(student.allergies, {
        x: 50,
        y: yPosition,
        size: 16,
        font: boldFont,
        color: rgb(0.8, 0, 0),
      });
      yPosition -= 40;

      // Emergency contact
      if (student.emergency_contact) {
        page.drawText("EMERGENCY CONTACT:", {
          x: 50,
          y: yPosition,
          size: 12,
          font: boldFont,
          color: rgb(0.2, 0.2, 0.2),
        });
        yPosition -= 20;
        page.drawText(
          `${student.emergency_contact} - ${student.emergency_phone || "No phone"}`,
          {
            x: 50,
            y: yPosition,
            size: 12,
            font: font,
            color: rgb(0, 0, 0),
          },
        );
        yPosition -= 30;
      }

      // Medications
      if (student.medications) {
        page.drawText("MEDICATIONS/LOCATION:", {
          x: 50,
          y: yPosition,
          size: 12,
          font: boldFont,
          color: rgb(0.2, 0.2, 0.2),
        });
        yPosition -= 20;
        page.drawText(student.medications, {
          x: 50,
          y: yPosition,
          size: 12,
          font: font,
          color: rgb(0, 0, 0),
        });
        yPosition -= 30;
      }

      // Special instructions
      if (student.special_instructions) {
        page.drawText("SPECIAL INSTRUCTIONS:", {
          x: 50,
          y: yPosition,
          size: 12,
          font: boldFont,
          color: rgb(0.2, 0.2, 0.2),
        });
        yPosition -= 20;

        const lines = student.special_instructions.split("\n");
        lines.forEach((line) => {
          if (yPosition < 100) return;
          page.drawText(line, {
            x: 50,
            y: yPosition,
            size: 11,
            font: font,
            color: rgb(0, 0, 0),
          });
          yPosition -= 18;
        });
      }

      // Footer
      page.drawText(
        `Grade ${grade_level ?? ""} | Keep this card accessible at all times`,
        {
          x: 50,
          y: 50,
          size: 10,
          font: font,
          color: rgb(0.5, 0.5, 0.5),
        },
      );
    });

    const pdfBytes = await pdfDoc.save();

    return new NextResponse(Buffer.from(pdfBytes), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="allergy-cards-${new Date().toISOString().split("T")[0]}.pdf"`,
      },
    });
  } catch (error) {
    console.error("Allergy cards error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
