import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data: team, error } = await supabase
      .from("grade_teams")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      console.error("Error fetching team:", error);
      return NextResponse.json(
        { error: "Failed to fetch team" },
        { status: 500 },
      );
    }

    return NextResponse.json(team);
  } catch (error) {
    console.error("Team GET error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check if user is the owner of the team
    const { data: membership } = await supabase
      .from("grade_team_members")
      .select("role")
      .eq("team_id", id)
      .eq("user_id", user.id)
      .single();

    if (!membership || membership.role !== "owner") {
      return NextResponse.json(
        { error: "Only team owners can delete teams" },
        { status: 403 },
      );
    }

    // Delete team (cascade will handle members, resources, etc.)
    const { error } = await supabase
      .from("grade_teams")
      .delete()
      .eq("id", id);

    if (error) {
      console.error("Error deleting team:", error);
      return NextResponse.json(
        { error: "Failed to delete team" },
        { status: 500 },
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Team DELETE error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
