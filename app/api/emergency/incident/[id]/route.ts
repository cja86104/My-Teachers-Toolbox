import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireActiveSubscription } from "@/lib/supabase/subscription";
import { parseRequestBody } from "@/lib/validation/request";

const PUTSchema = z
  .object({
    student_name: z.string().trim().min(1).max(200).optional(),
    incident_type: z
      .enum(["injury", "illness", "behavior", "nurse_visit", "other"])
      .optional(),
    date: z.string().trim().min(1).max(50).optional(),
    time: z.string().trim().min(1).max(50).optional(),
    location: z.string().trim().max(500).nullable().optional(),
    description: z.string().trim().min(1).max(10_000).optional(),
    action_taken: z.string().trim().max(10_000).nullable().optional(),
    witnesses: z.string().trim().max(2_000).nullable().optional(),
    parent_contacted: z.boolean().nullable().optional(),
    follow_up_needed: z.boolean().nullable().optional(),
  })
  .strict();

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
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

    const { id } = await params;

    const { data: body, response: invalid } = await parseRequestBody(
      request,
      PUTSchema,
    );
    if (invalid) return invalid;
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

    const { data, error } = await supabase
      .from("incidents")
      .update({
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
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .eq("user_id", user.id)
      .select()
      .single();

    if (error) throw error;

    if (!data) {
      return NextResponse.json(
        { error: "Incident not found" },
        { status: 404 },
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error("Incident update error:", error);
    return NextResponse.json(
      { error: "Failed to update incident" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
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

    const { id } = await params;

    const { error } = await supabase
      .from("incidents")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Incident delete error:", error);
    return NextResponse.json(
      { error: "Failed to delete incident" },
      { status: 500 },
    );
  }
}
