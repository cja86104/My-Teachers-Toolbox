import { createClient } from "@/lib/supabase/server";
import type { LessonPlan } from "@/types/lesson-plan";

export async function createLessonPlan(
  userId: string,
  planData: Partial<LessonPlan>,
): Promise<string | null> {
  const supabase = await createClient();

  // Extract only the fields that exist in the database schema
  const dbData: Record<string, unknown> = {
    user_id: userId,
  };

  if (planData.grade_level) dbData.grade_level = planData.grade_level;
  if (planData.week_start_date) dbData.week_start_date = planData.week_start_date;
  if (planData.status !== undefined) dbData.status = planData.status;
  if (planData.shared_with_team !== undefined) dbData.shared_with_team = planData.shared_with_team;
  if (planData.team_id !== undefined) dbData.team_id = planData.team_id;

  const { data, error } = await supabase
    .from("lesson_plans")
    .insert(dbData as any)
    .select("id")
    .single();

  if (error) {
    console.error("Error creating lesson plan:", error);
    return null;
  }

  return data?.id || null;
}
