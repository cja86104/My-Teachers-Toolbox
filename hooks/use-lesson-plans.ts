"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { LessonPlan } from "@/types/lesson-plan";

export function useLessonPlans(userId: string | undefined) {
  const [lessonPlans, setLessonPlans] = useState<LessonPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    async function fetchLessonPlans() {
      const { data, error } = await supabase
        .from("lesson_plans")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching lesson plans:", error);
      } else {
        setLessonPlans(data || []);
      }

      setLoading(false);
    }

    fetchLessonPlans();

    const subscription = supabase
      .channel("lesson_plans_changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "lesson_plans",
          filter: `user_id=eq.${userId}`,
        },
        () => {
          fetchLessonPlans();
        },
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [userId, supabase]);

  return {
    lessonPlans,
    loading,
    refresh: () => {
      setLoading(true);
      // Trigger re-fetch
    },
  };
}
