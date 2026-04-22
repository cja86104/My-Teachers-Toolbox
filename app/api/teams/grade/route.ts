import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireActiveSubscription } from "@/lib/supabase/subscription";
import { parseRequestBody } from "@/lib/validation/request";

const POSTSchema = z
  .object({
    name: z.string().trim().min(1).max(200),
    grade_level: z.string().trim().min(1).max(100),
    school_name: z.string().trim().max(200).nullable().optional(),
    description: z.string().trim().max(5_000).nullable().optional(),
  })
  .strict();

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    // First get team IDs where user is a member
    const { data: memberships, error: memberError } = await supabase
      .from("grade_team_members")
      .select("team_id")
      .eq("user_id", user.id);

    if (memberError) {
      console.error("Error fetching memberships:", memberError);
      return NextResponse.json(
        { error: "Failed to fetch memberships" },
        { status: 500 },
      );
    }

    const teamIds = (memberships || []).map((m) => m.team_id);

    if (teamIds.length === 0) {
      return NextResponse.json([]);
    }

    // Get teams
    const { data: teams, error } = await supabase
      .from("grade_teams")
      .select(
        `
        id,
        name,
        grade_level,
        school_name,
        description,
        created_at
      `,
      )
      .in("id", teamIds)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching teams:", error);
      return NextResponse.json(
        { error: "Failed to fetch teams" },
        { status: 500 },
      );
    }

    // Get member counts and resource counts for each team
    const teamsWithCounts = await Promise.all(
      (teams || []).map(async (team) => {
        const { count: memberCount } = await supabase
          .from("grade_team_members")
          .select("*", { count: "exact", head: true })
          .eq("team_id", team.id);

        const { count: resourceCount } = await supabase
          .from("shared_resources")
          .select("*", { count: "exact", head: true })
          .eq("team_id", team.id);

        return {
          ...team,
          member_count: memberCount || 0,
          resource_count: resourceCount || 0,
        };
      }),
    );

    return NextResponse.json(teamsWithCounts);
  } catch (error) {
    console.error("Grade teams GET error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    const { data: body, response: invalid } = await parseRequestBody(
      request,
      POSTSchema,
    );
    if (invalid) return invalid;
    const { name, grade_level, school_name, description } = body;

    // Create team
    const { data: team, error: teamError } = await supabase
      .from("grade_teams")
      .insert({
        name,
        grade_level,
        school_name,
        description,
        created_by: user.id,
      })
      .select()
      .single();

    if (teamError) {
      console.error("Error creating team:", teamError);
      return NextResponse.json(
        { error: "Failed to create team" },
        { status: 500 },
      );
    }

    // Add creator as owner
    const { error: memberError } = await supabase
      .from("grade_team_members")
      .insert({
        team_id: team.id,
        user_id: user.id,
        role: "owner",
      });

    if (memberError) {
      console.error("Error adding team member:", memberError);
      return NextResponse.json(
        { error: "Failed to add team member" },
        { status: 500 },
      );
    }

    return NextResponse.json(team);
  } catch (error) {
    console.error("Grade teams POST error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
