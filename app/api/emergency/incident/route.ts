import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data, error } = await supabase
      .from("incidents")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) throw error;

    return NextResponse.json(data || []);
  } catch (error) {
    console.error("Incidents fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch incidents" },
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

    const body = await request.json();
    const {
      student_name,
      incident_type,
      date,
      time,
      location,
      description,
      action_taken,
      witnesses,
      parent_contacted,
      follow_up_needed,
    } = body;

    if (!student_name || !incident_type || !date || !description) {
      return NextResponse.json(
        {
          error:
            "Missing required fields: student_name, incident_type, date, description",
        },
        { status: 400 },
      );
    }

    const { data, error } = await supabase
      .from("incidents")
      .insert({
        user_id: user.id,
        student_name,
        incident_type,
        date,
        time: time || null,
        location: location || null,
        description,
        action_taken: action_taken || null,
        witnesses: witnesses || null,
        parent_contacted: parent_contacted || false,
        follow_up_needed: follow_up_needed || false,
      })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json(data);
  } catch (error) {
    console.error("Incident create error:", error);
    return NextResponse.json(
      { error: "Failed to create incident" },
      { status: 500 },
    );
  }
}
