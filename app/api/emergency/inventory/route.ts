import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireActiveSubscription } from "@/lib/supabase/subscription";
import { parseRequestBody } from "@/lib/validation/request";

// No UI allowlist found for classroom_inventory.category at the time of this
// pass (UI surfaces a preset list but accepts any string on the back end);
// bounded as a string. Consider tightening to z.enum(...) if an allowlist is
// defined later.
const POSTSchema = z
  .object({
    item_name: z.string().trim().min(1).max(200),
    category: z.string().trim().min(1).max(100),
    quantity: z.number().int().min(0).max(1_000_000).optional(),
    low_stock_threshold: z.number().int().min(0).max(1_000_000).optional(),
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
      .from("classroom_inventory")
      .select("*")
      .eq("user_id", user.id)
      .order("category", { ascending: true })
      .order("item_name", { ascending: true });

    if (error) throw error;

    return NextResponse.json(data || []);
  } catch (error) {
    console.error("Inventory fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch inventory" },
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
      item_name,
      category,
      quantity,
      low_stock_threshold,
      location,
      notes,
    } = body;

    const { data, error } = await supabase
      .from("classroom_inventory")
      .insert({
        user_id: user.id,
        item_name,
        category,
        quantity: quantity || 0,
        low_stock_threshold: low_stock_threshold || 5,
        location: location || null,
        notes: notes || null,
      })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json(data);
  } catch (error) {
    console.error("Inventory create error:", error);
    return NextResponse.json(
      { error: "Failed to create inventory item" },
      { status: 500 },
    );
  }
}
