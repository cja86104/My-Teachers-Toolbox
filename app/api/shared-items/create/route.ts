import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { requireActiveSubscription } from "@/lib/supabase/subscription";

export async function POST(req: NextRequest) {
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

    const body = await req.json();

    if (!body.title || !body.type || !body.content) {
      return NextResponse.json(
        { error: "Missing required fields: title, type, content" },
        { status: 400 },
      );
    }

    const { data, error } = await supabase
      .from("shared_items")
      .insert([
        {
          title: body.title,
          type: body.type,
          content: body.content,
          scope: body.scope,
          owner_id: user.id,
          grade_team_id: body.gradeTeamId ?? null,
        },
      ])
      .select("*")
      .single();

    if (error) {
      console.error("Failed to create shared item:", error);
      return NextResponse.json(
        { error: "Failed to create shared item" },
        { status: 500 },
      );
    }

    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    console.error("Shared items POST error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
