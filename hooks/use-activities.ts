"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Activity, ActivityFilters } from "@/types/activity";

export function useActivities(filters?: ActivityFilters) {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    async function fetchActivities() {
      let query = supabase.from("activities").select("*").eq("public", true);

      if (filters?.type && filters.type.length > 0) {
        query = query.in("type", filters.type);
      }

      if (filters?.grade_levels && filters.grade_levels.length > 0) {
        query = query.overlaps("grade_levels", filters.grade_levels);
      }

      if (filters?.energy_level && filters.energy_level.length > 0) {
        query = query.in("energy_level", filters.energy_level);
      }

      if (filters?.search) {
        query = query.or(
          `title.ilike.%${filters.search}%,description.ilike.%${filters.search}%`,
        );
      }

      const { data, error } = await query
        .order("uses_count", { ascending: false })
        .limit(50);

      if (error) {
        console.error("Error fetching activities:", error);
      } else {
        setActivities(data || []);
      }

      setLoading(false);
    }

    fetchActivities();
  }, [filters, supabase]);

  return {
    activities,
    loading,
  };
}
