import { NextRequest, NextResponse } from "next/server";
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

    const body = await request.json();
    const {
      item_name,
      category,
      quantity,
      low_stock_threshold,
      location,
      notes,
    } = body;

    if (!item_name || !category) {
      return NextResponse.json(
        { error: "Item name and category are required" },
        { status: 400 },
      );
    }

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
