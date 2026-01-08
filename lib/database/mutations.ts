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

export async function updateLessonPlan(
  planId: string,
  updates: Partial<LessonPlan>,
): Promise<boolean> {
  const supabase = await createClient();

  // Extract only the fields that exist in the database schema
  const dbUpdates: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  
  if (updates.grade_level !== undefined) dbUpdates.grade_level = updates.grade_level;
  if (updates.week_start_date !== undefined) dbUpdates.week_start_date = updates.week_start_date;
  if (updates.status !== undefined) dbUpdates.status = updates.status;
  if (updates.shared_with_team !== undefined) dbUpdates.shared_with_team = updates.shared_with_team;
  if (updates.team_id !== undefined) dbUpdates.team_id = updates.team_id;

  const { error } = await supabase
    .from("lesson_plans")
    .update(dbUpdates as any)
    .eq("id", planId);

  if (error) {
    console.error("Error updating lesson plan:", error);
    return false;
  }

  return true;
}

export async function deleteLessonPlan(planId: string): Promise<boolean> {
  const supabase = await createClient();

  const { error } = await supabase
    .from("lesson_plans")
    .delete()
    .eq("id", planId);

  if (error) {
    console.error("Error deleting lesson plan:", error);
    return false;
  }

  return true;
}

export async function toggleFavoriteActivity(
  userId: string,
  activityId: string,
  isFavorite: boolean,
): Promise<boolean> {
  const supabase = await createClient();

  if (isFavorite) {
    const { error } = await supabase
      .from("user_favorites")
      .delete()
      .match({ user_id: userId, activity_id: activityId });

    if (error) {
      console.error("Error removing favorite:", error);
      return false;
    }
  } else {
    const { error } = await supabase
      .from("user_favorites")
      .insert({ user_id: userId, activity_id: activityId });

    if (error) {
      console.error("Error adding favorite:", error);
      return false;
    }
  }

  return true;
}

export async function rateActivity(
  userId: string,
  activityId: string,
  rating: number,
  comment?: string,
): Promise<boolean> {
  const supabase = await createClient();

  const { error } = await supabase.from("activity_ratings").upsert({
    user_id: userId,
    activity_id: activityId,
    rating,
    comment,
  });

  if (error) {
    console.error("Error rating activity:", error);
    return false;
  }

  return true;
}

export async function logApiUsage(
  userId: string,
  action: string,
  inputTokens: number,
  outputTokens: number,
  cacheReadTokens: number,
  cacheCreationTokens: number,
  costUsd: number,
): Promise<boolean> {
  const supabase = await createClient();

  const { error } = await supabase.from("api_usage").insert({
    user_id: userId,
    action,
    input_tokens: inputTokens,
    output_tokens: outputTokens,
    cache_read_tokens: cacheReadTokens,
    cache_creation_tokens: cacheCreationTokens,
    cost_usd: costUsd,
  });

  if (error) {
    console.error("Error logging API usage:", error);
    return false;
  }

  return true;
}

export async function updateUserProfile(
  userId: string,
  updates: {
    full_name?: string;
    grade_level?: string;
    school_name?: string;
    district_name?: string;
    state?: string;
    onboarding_completed?: boolean;
  },
): Promise<boolean> {
  const supabase = await createClient();

  const { error } = await supabase
    .from("profiles")
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq("id", userId);

  if (error) {
    console.error("Error updating profile:", error);
    return false;
  }

  return true;
}
