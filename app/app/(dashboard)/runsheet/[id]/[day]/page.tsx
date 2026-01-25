import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, Printer, Download } from "lucide-react";
import { getDayName } from "@/lib/utils/date-utils";

export default async function RunsheetDayPage({
  params,
}: {
  params: Promise<{ id: string; day: string }>;
}) {
  const { id, day } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: dailyLesson } = await supabase
    .from("daily_lessons")
    .select(
      `
      *,
      lesson_plans (week_start_date, grade_level)
    `,
    )
    .eq("lesson_plan_id", id)
    .eq("day_of_week", day)
    .single();

  if (!dailyLesson) {
    redirect("/dashboard");
  }

  const dayName = getDayName(parseInt(dailyLesson.day_of_week));
  const lessonPlan = (dailyLesson as any).lesson_plans;

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Calendar}
        title={`Daily Runsheet - ${dayName}`}
        description={`Grade ${lessonPlan?.grade_level} • ${dailyLesson.date}`}
        action={{
          label: "Print",
          onClick: () => window.print(),
          icon: Printer,
        }}
      />

      <Card>
        <CardContent className="py-6">
          <div className="prose prose-invert max-w-none">
            <p className="text-muted-foreground">
              Loading runsheet generator...
            </p>
            <div className="mt-4 space-y-2">
              <Button variant="outline">
                <Download className="mr-2 h-4 w-4" />
                Generate Runsheet
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
