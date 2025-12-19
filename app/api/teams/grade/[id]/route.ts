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
