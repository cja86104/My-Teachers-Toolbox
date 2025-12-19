import { createClient } from "@/lib/supabase/server";
import type { LessonPlan } from "@/types/lesson-plan";

export async function createLessonPlan(
  userId: string,
  planData: Partial<LessonPlan>,
): Promise<string | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("lesson_plans")
    .insert({
      user_id: userId,
      ...planData,
    })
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

  const { error } = await supabase
    .from("lesson_plans")
    .update({ ...updates, updated_at: new Date().toISOString() })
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
