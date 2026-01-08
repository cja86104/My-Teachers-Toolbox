import { createClient } from "@/lib/supabase/server";
import type { LessonPlan, DailyLesson } from "@/types/lesson-plan";
import type { Activity, ActivityFilters } from "@/types/activity";
import type { Standard, StandardFilters } from "@/types/standard";
import type { UserProfile } from "@/types/user";

export async function getUserProfile(
  userId: string,
): Promise<UserProfile | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();

  if (error) {
    console.error("Error fetching user profile:", error);
    return null;
  }

  return data as UserProfile;
}

export async function getLessonPlans(
  userId: string,
  limit: number = 10,
): Promise<LessonPlan[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("lesson_plans")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("Error fetching lesson plans:", error);
    return [];
  }

  return (data || []) as LessonPlan[];
}

export async function getLessonPlanById(
  planId: string,
): Promise<LessonPlan | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("lesson_plans")
    .select(
      `
      *,
      daily_lessons (
        *,
        bell_ringers (*),
        morning_circle_activities (*),
        closing_circle_activities (*),
        subject_lessons (*),
        brain_breaks (*),
        transition_activities (*)
      )
    `,
    )
    .eq("id", planId)
    .single();

  if (error) {
    console.error("Error fetching lesson plan:", error);
    return null;
  }

  return data as LessonPlan;
}

export async function searchActivities(
  filters: ActivityFilters,
  limit: number = 50,
): Promise<Activity[]> {
  const supabase = await createClient();

  let query = supabase.from("activities").select("*").eq("public", true);

  if (filters.type && filters.type.length > 0) {
    query = query.in("type", filters.type);
  }

  if (filters.grade_levels && filters.grade_levels.length > 0) {
    query = query.overlaps("grade_levels", filters.grade_levels);
  }

  if (filters.energy_level && filters.energy_level.length > 0) {
    query = query.in("energy_level", filters.energy_level);
  }

  if (filters.duration_min) {
    query = query.gte("duration_minutes", filters.duration_min);
  }

  if (filters.duration_max) {
    query = query.lte("duration_minutes", filters.duration_max);
  }

  if (filters.search) {
    query = query.or(
      `title.ilike.%${filters.search}%,description.ilike.%${filters.search}%`,
    );
  }

  const { data, error } = await query
    .order("uses_count", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("Error searching activities:", error);
    return [];
  }

  return (data || []) as unknown as Activity[];
}

export async function getUserFavoriteActivities(
  userId: string,
): Promise<Activity[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("user_favorites")
    .select("activity_id, activities (*)")
    .eq("user_id", userId);

  if (error) {
    console.error("Error fetching favorites:", error);
    return [];
  }

  return (data?.map((item) => item.activities).filter(Boolean) || []) as unknown as Activity[];
}

export async function searchStandards(
  filters: StandardFilters,
  limit: number = 100,
): Promise<Standard[]> {
  const supabase = await createClient();

  let query = supabase.from("standards_library").select("*");

  if (filters.state) {
    query = query.eq("state", filters.state);
  }

  if (filters.grade_level) {
    query = query.eq("grade_level", filters.grade_level);
  }

  if (filters.subject) {
    query = query.eq("subject", filters.subject);
  }

  if (filters.search) {
    query = query.or(
      `standard_code.ilike.%${filters.search}%,standard_text.ilike.%${filters.search}%,keywords.cs.{${filters.search}}`,
    );
  }

  const { data, error } = await query.order("standard_code").limit(limit);

  if (error) {
    console.error("Error searching standards:", error);
    return [];
  }

  return (data || []) as unknown as Standard[];
}

export async function getApiUsageSummary(userId: string, days: number = 30) {
  const supabase = await createClient();

  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const { data, error } = await supabase
    .from("api_usage")
    .select("*")
    .eq("user_id", userId)
    .gte("created_at", startDate.toISOString());

  if (error) {
    console.error("Error fetching API usage:", error);
    return null;
  }

  const totalCalls = data.length;
  const totalCost = data.reduce(
    (sum, record) => sum + Number(record.cost_usd),
    0,
  );
  const totalTokens = data.reduce(
    (sum, record) => sum + record.input_tokens + record.output_tokens,
    0,
  );
  const cacheReads = data.reduce(
    (sum, record) => sum + (record.cache_read_tokens || 0),
    0,
  );
  const cacheHitRate = totalTokens > 0 ? cacheReads / totalTokens : 0;

  return {
    total_calls: totalCalls,
    total_cost: totalCost,
    total_tokens: totalTokens,
    cache_hit_rate: cacheHitRate,
  };
}
