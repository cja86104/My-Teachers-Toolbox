import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireActiveSubscription } from "@/lib/supabase/subscription";
import { parseRequestBody } from "@/lib/validation/request";

// No UI allowlist found for classroom_inventory.category at the time of this
// pass (UI surfaces a preset list but accepts any string on the back end);
// bounded as a string. Consider tightening to z.enum(...) if an allowlist is
// defined later.
const PUTSchema = z
  .object({
    item_name: z.string().trim().min(1).max(200).optional(),
    category: z.string().trim().min(1).max(100).optional(),
    quantity: z.number().int().min(0).max(1_000_000).optional(),
    low_stock_threshold: z.number().int().min(0).max(1_000_000).optional(),
    location: z.string().trim().max(500).nullable().optional(),
    notes: z.string().trim().max(5_000).nullable().optional(),
  })
  .strict();

export async function PUT(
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
      PUTSchema,
    );
    if (invalid) return invalid;

    const { data, error } = await supabase
      .from("classroom_inventory")
      .update({
        ...body,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .eq("user_id", user.id)
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json(data);
  } catch (error) {
    console.error("Inventory update error:", error);
    return NextResponse.json(
      { error: "Failed to update inventory item" },
      { status: 500 },
    );
  }
}

export async function DELETE(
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

    const { error } = await supabase
      .from("classroom_inventory")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Inventory delete error:", error);
    return NextResponse.json(
      { error: "Failed to delete inventory item" },
      { status: 500 },
    );
  }
}
