import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import LessonPlanClient from "./lesson-plan-client";
import { isDemoAccount } from "@/lib/supabase/demo";
import { demoOwnsPlan } from "@/lib/demo/plan-ownership";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function LessonPlanPage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: lessonPlan, error: planError } = await supabase
    .from("lesson_plans")
    .select("*")
    .eq("id", id)
    .single();

  if (planError || !lessonPlan) {
    notFound();
  }

  if (lessonPlan.user_id !== user.id) {
    notFound();
  }

  // Public demo: the user_id check above is the real ownership guard for
  // normal users, but every demo visitor IS that user, so it passes for all of
  // them. A demo visitor may only open a plan their own browser generated —
  // otherwise pasting any plan id would expose another visitor's week.
  // notFound() rather than a redirect, so an unowned id is indistinguishable
  // from one that does not exist.
  if (isDemoAccount(user.id) && !(await demoOwnsPlan(id))) {
    notFound();
  }

  const { data: dailyLessons, error: dailyError } = await supabase
    .from("daily_lessons")
    .select("*")
    .eq("lesson_plan_id", id)
    .order("day_of_week", { ascending: true });

  if (dailyError) {
    console.error("Error fetching daily lessons:", dailyError);
    notFound();
  }

  const dailyLessonIds = dailyLessons?.map((dl) => dl.id) || [];
  const { data: subjectLessons, error: subjectError } = await supabase
    .from("subject_lessons")
    .select("*")
    .in("daily_lesson_id", dailyLessonIds)
    .order("created_at", { ascending: true });

  if (subjectError) {
    console.error("Error fetching subject lessons:", subjectError);
    notFound();
  }

  const lessonsByDay = (dailyLessons || []).map((day) => ({
    ...day,
    subjects: (subjectLessons || []).filter((s) => s.daily_lesson_id === day.id),
  }));

  return (
    <LessonPlanClient
      lessonPlan={lessonPlan}
      dailyLessons={lessonsByDay}
      userId={user.id}
    />
  );
}
