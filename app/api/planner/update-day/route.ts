import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { requireActiveSubscription } from '@/lib/supabase/subscription'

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

    const body = await request.json();
    const { id, morning_routine, closing_routine } = body;

    if (!id) {
      return NextResponse.json({ error: "Missing required field: id" }, { status: 400 });
    }

    // Verify ownership: daily_lessons → lesson_plans.user_id must match the
    // authenticated user. Without this check any user could overwrite any
    // daily_lesson row by guessing its UUID (IDOR).
    const { data: ownerCheck, error: ownerError } = await supabase
      .from("daily_lessons")
      .select("lesson_plans!inner(user_id)")
      .eq("id", id)
      .single();

    if (ownerError || !ownerCheck) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const plans = ownerCheck.lesson_plans as unknown as { user_id: string } | { user_id: string }[];
    const ownerId = Array.isArray(plans) ? plans[0]?.user_id : plans?.user_id;
    if (ownerId !== user.id) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const { error } = await supabase
      .from("daily_lessons")
      .update({
        morning_routine,
        closing_routine,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);

    if (error) {
      console.error("Error updating daily lesson:", error);
      return NextResponse.json({ error: "Failed to update" }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Update error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
