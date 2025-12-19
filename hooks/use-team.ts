"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Team, TeamMember } from "@/types/team";

export function useTeam(userId: string | undefined) {
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    async function fetchTeams() {
      const { data: teamMembers } = await supabase
        .from("team_members")
        .select("team_id")
        .eq("user_id", userId);

      if (!teamMembers || teamMembers.length === 0) {
        setLoading(false);
        return;
      }

      const teamIds = teamMembers.map((tm) => tm.team_id);

      const { data: teamsData, error } = await supabase
        .from("teams")
        .select("*")
        .in("id", teamIds);

      if (error) {
        console.error("Error fetching teams:", error);
      } else {
        setTeams(teamsData || []);
      }

      setLoading(false);
    }

    fetchTeams();
  }, [userId, supabase]);

  return {
    teams,
    loading,
  };
}
