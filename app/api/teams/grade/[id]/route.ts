import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { requireActiveSubscription } from "@/lib/supabase/subscription";
import { checkGradeTeamAccess, checkGradeTeamOwnerAccess } from "@/lib/supabase/team-access";

// GET /api/teams/grade/[id]
// Returns grade team details. The requesting user must be a confirmed member.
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

    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    const hasAccess = await checkGradeTeamAccess(id, user.id);
    if (!hasAccess) {
      return NextResponse.json(
        {
          error:
            "You're not a member of this grade team. Ask your team owner to add you if you need access.",
        },
        { status: 403 },
      );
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

// DELETE /api/teams/grade/[id]
// Only team owners can delete a team. Logic unchanged — error message updated
// to plain language consistent with the rest of the application.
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

    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    const isOwner = await checkGradeTeamOwnerAccess(id, user.id);
    if (!isOwner) {
      return NextResponse.json(
        {
          error:
            "Only the team owner can delete a grade team. Please contact your team owner if this needs to be done.",
        },
        { status: 403 },
      );
    }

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
