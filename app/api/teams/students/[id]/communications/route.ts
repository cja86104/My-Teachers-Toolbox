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

    const { data: communications, error } = await supabase
      .from("student_communications")
      .select("*")
      .eq("student_id", id)
      .order("date", { ascending: false });

    if (error) {
      console.error("Error fetching communications:", error);
      return NextResponse.json(
        { error: "Failed to fetch communications" },
        { status: 500 },
      );
    }

    return NextResponse.json(communications || []);
  } catch (error) {
    console.error("Communications GET error:", error);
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
    const { communication_type, subject, content, participants, date } = body;

    if (!content) {
      return NextResponse.json(
        { error: "Content is required" },
        { status: 400 },
      );
    }

    const { data: communication, error } = await supabase
      .from("student_communications")
      .insert({
        student_id: id,
        user_id: user.id,
        communication_type: communication_type || "email",
        subject,
        content,
        participants: participants || [],
        communication_date: date || new Date().toISOString().split("T")[0],
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating communication:", error);
      return NextResponse.json(
        { error: "Failed to create communication" },
        { status: 500 },
      );
    }

    // Create activity log
    await supabase.from("team_activity").insert({
      student_id: id,
      user_id: user.id,
      activity_type: "student_update",
      activity_data: {
        communication_id: communication.id,
        type: communication_type,
      },
    });

    return NextResponse.json(communication);
  } catch (error) {
    console.error("Communications POST error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
