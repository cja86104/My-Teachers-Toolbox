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

    const { data: members, error } = await supabase
      .from("student_team_members")
      .select(
        `
        id,
        user_id,
        role,
        specialty,
        added_at,
        profiles:user_id (
          full_name,
          email
        )
      `,
      )
      .eq("student_id", id)
      .order("added_at", { ascending: true });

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

    const body = await request.json();
    const { email, role, specialty } = body;

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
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
      .from("student_team_members")
      .select("id")
      .eq("student_id", id)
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
      .from("student_team_members")
      .insert({
        student_id: id,
        user_id: invitedUser.id,
        role: role || "co_teacher",
        specialty,
        added_by: user.id,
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
      notification_type: "student_update",
      title: "Added to Student Team",
      content: "You have been added to a student team",
      link: `/team/students/${id}`,
    });

    return NextResponse.json(newMember);
  } catch (error) {
    console.error("Members POST error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
