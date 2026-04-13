import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { requireActiveSubscription } from "@/lib/supabase/subscription";

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const subscriptionBlock = await requireActiveSubscription(supabase, user.id);
    if (subscriptionBlock) return subscriptionBlock;

    const { data, error } = await supabase
      .from("shared_items")
      .select(
        `
        *,
        shared_item_students ( student_id )
      `,
      )
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Failed to fetch shared items:", error);
      return NextResponse.json(
        { error: "Failed to fetch shared items" },
        { status: 500 },
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error("Shared items GET error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
