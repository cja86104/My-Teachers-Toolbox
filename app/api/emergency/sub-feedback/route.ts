import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireActiveSubscription } from "@/lib/supabase/subscription";
import { parseRequestBody } from "@/lib/validation/request";

const POSTSchema = z
  .object({
    date: z.string().trim().min(1).max(50),
    sub_name: z.string().trim().min(1).max(200),
    overall_behavior: z.enum(["excellent", "good", "fair", "challenging"]),
    completed_work: z.string().trim().max(10_000).nullable().optional(),
    issues: z.string().trim().max(10_000).nullable().optional(),
    positive_notes: z.string().trim().max(10_000).nullable().optional(),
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
      .from("sub_feedback")
      .select("*")
      .eq("user_id", user.id)
      .order("date", { ascending: false });

    if (error) {
      console.error("Error fetching sub feedback:", error);
      return NextResponse.json(
        { error: "Failed to fetch feedback" },
        { status: 500 },
      );
    }

    return NextResponse.json(data || []);
  } catch (error) {
    console.error("Sub feedback GET error:", error);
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
      sub_name,
      overall_behavior,
      completed_work,
      issues,
      positive_notes,
    } = body;

    const { data, error } = await supabase
      .from("sub_feedback")
      .insert({
        user_id: user.id,
        date,
        sub_name,
        overall_behavior,
        completed_work,
        issues,
        positive_notes,
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating sub feedback:", error);
      return NextResponse.json(
        { error: "Failed to create feedback" },
        { status: 500 },
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error("Sub feedback POST error:", error);
    return NextResponse.json(
      { error: "Failed to create feedback" },
      { status: 500 },
    );
  }
}
