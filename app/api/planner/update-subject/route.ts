import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { requireActiveSubscription } from "@/lib/supabase/subscription";
import { parseRequestBody } from "@/lib/validation/request";
import { SubjectUpdateSchema } from "@/lib/validation/subject-lesson";

// The identical bounds this route has enforced since 2026-04-21, now read from
// the one definition the regenerate routes normalise their model output
// against. They were separate copies: Save became strict while regeneration
// stayed open, so a regenerated subject could no longer be saved.
const POSTRequestSchema = SubjectUpdateSchema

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
      POSTRequestSchema,
    );
    if (invalid) return invalid;
    const {
      id,
      subject,
      duration_minutes,
      standards,
      objectives,
      materials,
      lesson_flow,
      differentiation,
      assessment,
      homework,
      notes,
    } = body;

    const { error } = await supabase
      .from("subject_lessons")
      .update({
        subject,
        duration_minutes,
        standards,
        objectives,
        materials,
        lesson_flow,
        differentiation,
        assessment,
        homework,
        notes,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);

    if (error) {
      console.error("Error updating subject lesson:", error);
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
