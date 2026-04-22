import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireActiveSubscription } from "@/lib/supabase/subscription";
import { parseRequestBody } from "@/lib/validation/request";

const POSTSchema = z
  .object({
    goal_type: z.enum(["iep", "intervention", "behavior", "academic"]).optional(),
    title: z.string().trim().min(1).max(500),
    description: z.string().trim().max(10_000).nullable().optional(),
    target_date: z.string().trim().max(50).nullable().optional(),
  })
  .strict();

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

    const { data: goals, error } = await supabase
      .from("student_goals")
      .select("*")
      .eq("student_id", id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching goals:", error);
      return NextResponse.json(
        { error: "Failed to fetch goals" },
        { status: 500 },
      );
    }

    return NextResponse.json(goals || []);
  } catch (error) {
    console.error("Goals GET error:", error);
    return NextResponse.json(
      { error: "Failed to fetch goals" },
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

    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    const { data: body, response: invalid } = await parseRequestBody(
      request,
      POSTSchema,
    );
    if (invalid) return invalid;
    const { goal_type, title, description, target_date } = body;

    const { data: goal, error } = await supabase
      .from("student_goals")
      .insert({
        student_id: id,
        created_by: user.id,
        goal_type: goal_type || "academic",
        title,
        description,
        target_date,
        status: "active",
        progress_notes: [],
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating goal:", error);
      return NextResponse.json(
        { error: "Failed to create goal" },
        { status: 500 },
      );
    }

    // Create activity log
    await supabase.from("team_activity").insert({
      student_id: id,
      user_id: user.id,
      activity_type: "updated_goal",
      activity_data: {
        goal_id: goal.id,
        action: "created",
        title,
      },
    });

    return NextResponse.json(goal);
  } catch (error) {
    console.error("Goals POST error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
