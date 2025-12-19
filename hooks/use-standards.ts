"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Standard, StandardFilters } from "@/types/standard";

export function useStandards(filters?: StandardFilters) {
  const [standards, setStandards] = useState<Standard[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    async function fetchStandards() {
      let query = supabase.from("standards_library").select("*");

      if (filters?.state) {
        query = query.eq("state", filters.state);
      }

      if (filters?.grade_level) {
        query = query.eq("grade_level", filters.grade_level);
      }

      if (filters?.subject) {
        query = query.eq("subject", filters.subject);
      }

      if (filters?.search) {
        query = query.or(
          `standard_code.ilike.%${filters.search}%,standard_text.ilike.%${filters.search}%`,
        );
      }

      const { data, error } = await query.order("standard_code").limit(100);

      if (error) {
        console.error("Error fetching standards:", error);
      } else {
        setStandards(data || []);
      }

      setLoading(false);
    }

    fetchStandards();
  }, [filters, supabase]);

  return {
    standards,
    loading,
  };
}
