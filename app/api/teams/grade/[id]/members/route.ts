import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { requireActiveSubscription } from "@/lib/supabase/subscription";
import { checkGradeTeamAccess } from "@/lib/supabase/team-access";

// GET /api/teams/grade/[id]/members
// Returns the member list including names and emails.
// The requesting user must be a confirmed member of this team —
// colleague contact details should not be visible to outside accounts.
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

    const { data: members, error } = await supabase
      .from("grade_team_members")
      .select(
        `
        id,
        user_id,
        role,
        joined_at,
        profiles:user_id (
          full_name,
          email
        )
      `,
      )
      .eq("team_id", id)
      .order("joined_at", { ascending: true });

    if (error) {
      console.error("Error fetching members:", error);
      return NextResponse.json(
        { error: "Failed to fetch members" },
        { status: 500 },
      );
    }

    return NextResponse.json(members || []);
  } catch (error) {
    console.error("Members GET error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
