import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { requireActiveSubscription } from "@/lib/supabase/subscription";
import {
  LessonPlanExporter,
  normalizeDailyLesson,
} from "@/lib/export/lesson-plan-exporter";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const supabase = await createClient();
    const { searchParams } = new URL(request.url);
    const format = searchParams.get("format") || "txt";

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    const { data: lessonPlan } = await supabase
      .from("lesson_plans")
      .select("*")
      .eq("id", id)
      .single();

    if (!lessonPlan || lessonPlan.user_id !== user.id) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const { data: dailyLessons } = await supabase
      .from("daily_lessons")
      .select("*")
      .eq("lesson_plan_id", id)
      .order("day_of_week", { ascending: true });

    const dailyLessonIds = dailyLessons?.map((dl) => dl.id) || [];
    const { data: subjectLessons } = await supabase
      .from("subject_lessons")
      .select("*")
      .in("daily_lesson_id", dailyLessonIds);

    const lessonsByDay = (dailyLessons ?? []).map((day) =>
      normalizeDailyLesson({
        ...day,
        subjects:
          subjectLessons?.filter((s) => s.daily_lesson_id === day.id) ?? [],
      }),
    );

    const exporter = new LessonPlanExporter({
      lessonPlan,
      dailyLessons: lessonsByDay,
    });

    const weekDate = new Date(lessonPlan.week_start_date)
      .toISOString()
      .split("T")[0];

    switch (format) {
      case "txt":
        return new NextResponse(exporter.toText(), {
          headers: {
            "Content-Type": "text/plain",
            "Content-Disposition": `attachment; filename="lesson-plan-${weekDate}.txt"`,
          },
        });

      case "md":
        return new NextResponse(exporter.toMarkdown(), {
          headers: {
            "Content-Type": "text/markdown",
            "Content-Disposition": `attachment; filename="lesson-plan-${weekDate}.md"`,
          },
        });

      case "html":
        return new NextResponse(exporter.toHTML(), {
          headers: {
            "Content-Type": "text/html",
            "Content-Disposition": `attachment; filename="lesson-plan-${weekDate}.html"`,
          },
        });

      case "json":
        return new NextResponse(exporter.toJSON(), {
          headers: {
            "Content-Type": "application/json",
            "Content-Disposition": `attachment; filename="lesson-plan-${weekDate}.json"`,
          },
        });

      case "docx":
        const docxBlob = await exporter.toDOCX();
        const docxBuffer = await docxBlob.arrayBuffer();
        return new NextResponse(docxBuffer, {
          headers: {
            "Content-Type":
              "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            "Content-Disposition": `attachment; filename="lesson-plan-${weekDate}.docx"`,
          },
        });

      case "pdf":
        const pdfBlob = await exporter.toPDF();
        const pdfBuffer = await pdfBlob.arrayBuffer();
        return new NextResponse(pdfBuffer, {
          headers: {
            "Content-Type": "application/pdf",
            "Content-Disposition": `attachment; filename="lesson-plan-${weekDate}.pdf"`,
          },
        });

      default:
        return NextResponse.json({ error: "Invalid format" }, { status: 400 });
    }
  } catch (error) {
    console.error("Export error:", error);
    return NextResponse.json({ error: "Export failed" }, { status: 500 });
  }
}
