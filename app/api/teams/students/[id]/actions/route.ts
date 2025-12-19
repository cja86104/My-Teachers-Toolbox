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

    const { data: actions, error } = await supabase
      .from("student_action_items")
      .select(
        `
        id,
        title,
        description,
        due_date,
        status,
        assigned_to,
        created_at,
        profiles:assigned_to (
          full_name
        )
      `,
      )
      .eq("student_id", id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching actions:", error);
      return NextResponse.json(
        { error: "Failed to fetch actions" },
        { status: 500 },
      );
    }

    return NextResponse.json(actions || []);
  } catch (error) {
    console.error("Actions GET error:", error);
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
    const { title, description, due_date, assigned_to } = body;

    if (!title) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }

    // If assigned_to is email, look up user_id
    let assignedUserId = null;
    if (assigned_to) {
      const { data: assignedUser } = await supabase
        .from("profiles")
        .select("id")
        .eq("email", assigned_to)
        .single();

      if (assignedUser) {
        assignedUserId = assignedUser.id;
      }
    }

    const { data: action, error } = await supabase
      .from("student_action_items")
      .insert({
        student_id: id,
        created_by: user.id,
        assigned_to: assignedUserId,
        title,
        description,
        due_date,
        status: "pending",
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating action:", error);
      return NextResponse.json(
        { error: "Failed to create action" },
        { status: 500 },
      );
    }

    // Notify assigned user
    if (assignedUserId) {
      await supabase.from("team_notifications").insert({
        user_id: assignedUserId,
        notification_type: "action_item",
        title: "New Action Item Assigned",
        content: title,
        link: `/team/students/${id}`,
      });
    }

    return NextResponse.json(action);
  } catch (error) {
    console.error("Actions POST error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
