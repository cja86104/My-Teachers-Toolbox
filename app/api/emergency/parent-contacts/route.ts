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
      .from("parent_contacts")
      .select("*")
      .eq("user_id", user.id)
      .order("contact_date", { ascending: false });

    if (error) throw error;

    return NextResponse.json(data || []);
  } catch (error) {
    console.error("Parent contacts fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch contacts" },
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
      student_name,
      parent_name,
      contact_type,
      reason,
      outcome,
      follow_up_needed,
      contact_date,
    } = body;

    if (!student_name || !contact_type || !reason) {
      return NextResponse.json(
        { error: "Student name, contact type, and reason are required" },
        { status: 400 },
      );
    }

    const { data, error } = await supabase
      .from("parent_contacts")
      .insert({
        user_id: user.id,
        student_name,
        parent_name: parent_name || null,
        contact_type,
        reason,
        outcome: outcome || null,
        follow_up_needed: follow_up_needed || false,
        contact_date: contact_date || new Date().toISOString().split("T")[0],
      })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json(data);
  } catch (error) {
    console.error("Parent contact create error:", error);
    return NextResponse.json(
      { error: "Failed to create contact" },
      { status: 500 },
    );
  }
}
