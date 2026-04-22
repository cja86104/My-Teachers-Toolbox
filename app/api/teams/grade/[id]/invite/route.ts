import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireActiveSubscription } from "@/lib/supabase/subscription";
import { parseRequestBody } from "@/lib/validation/request";

const POSTSchema = z
  .object({
    email: z.string().trim().toLowerCase().email().max(320),
  })
  .strict();

export async function POST(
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

    const { data: body, response: invalid } = await parseRequestBody(
      request,
      POSTSchema,
    );
    if (invalid) return invalid;
    const { email } = body;

    // Check if inviting user is owner/admin
    const { data: membership } = await supabase
      .from("grade_team_members")
      .select("role")
      .eq("team_id", id)
      .eq("user_id", user.id)
      .single();

    if (!membership || !membership.role || !["owner", "admin"].includes(membership.role)) {
      return NextResponse.json(
        { error: "Only team owners and admins can invite members" },
        { status: 403 },
      );
    }

    // Find user by email
    const { data: invitedUser } = await supabase
      .from("profiles")
      .select("id")
      .eq("email", email)
      .single();

    if (!invitedUser) {
      return NextResponse.json(
        { error: "User not found with that email" },
        { status: 404 },
      );
    }

    // Check if already a member
    const { data: existing } = await supabase
      .from("grade_team_members")
      .select("id")
      .eq("team_id", id)
      .eq("user_id", invitedUser.id)
      .single();

    if (existing) {
      return NextResponse.json(
        { error: "User is already a team member" },
        { status: 400 },
      );
    }

    // Add as member
    const { data: newMember, error } = await supabase
      .from("grade_team_members")
      .insert({
        team_id: id,
        user_id: invitedUser.id,
        role: "member",
      })
      .select()
      .single();

    if (error) {
      console.error("Error adding member:", error);
      return NextResponse.json(
        { error: "Failed to add member" },
        { status: 500 },
      );
    }

    // Send notification
    await supabase.from("team_notifications").insert({
      user_id: invitedUser.id,
      notification_type: "team_invite",
      title: "Added to Grade Team",
      content: "You have been added to a grade team",
      link: `/team/grade/${id}`,
    });

    void newMember;
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Invite POST error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
