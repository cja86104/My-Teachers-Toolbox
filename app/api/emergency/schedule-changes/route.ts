import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireActiveSubscription } from "@/lib/supabase/subscription";
import { parseRequestBody } from "@/lib/validation/request";

const POSTSchema = z
  .object({
    date: z.string().trim().min(1).max(50),
    change_type: z.enum([
      "special_cancelled",
      "special_rescheduled",
      "assembly",
      "testing",
      "field_trip",
      "early_dismissal",
      "other",
    ]),
    original_activity: z.string().trim().min(1).max(500),
    new_activity: z.string().trim().max(500).nullable().optional(),
    time: z.string().trim().max(100).nullable().optional(),
    location: z.string().trim().max(500).nullable().optional(),
    notes: z.string().trim().max(5_000).nullable().optional(),
  })
  .strict();

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    const { data, error } = await supabase
      .from("schedule_changes")
      .select("*")
      .eq("user_id", user.id)
      .order("date", { ascending: false });

    if (error) {
      console.error("Error fetching schedule changes:", error);
      return NextResponse.json(
        { error: "Failed to fetch changes" },
        { status: 500 },
      );
    }

    return NextResponse.json(data || []);
  } catch (error) {
    console.error("Schedule changes GET error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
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

    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    const { data: body, response: invalid } = await parseRequestBody(
      request,
      POSTSchema,
    );
    if (invalid) return invalid;
    const {
      date,
      change_type,
      original_activity,
      new_activity,
      time,
      location,
      notes,
    } = body;

    const { data, error } = await supabase
      .from("schedule_changes")
      .insert({
        user_id: user.id,
        date,
        change_type,
        original_activity,
        new_activity,
        time,
        location,
        notes,
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating schedule change:", error);
      return NextResponse.json(
        { error: "Failed to create change" },
        { status: 500 },
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error("Schedule changes POST error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
