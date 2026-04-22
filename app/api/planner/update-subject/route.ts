import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireActiveSubscription } from "@/lib/supabase/subscription";
import { parseRequestBody } from "@/lib/validation/request";

const LessonFlowItemSchema = z
  .object({
    section: z.string().max(500).optional(),
    duration_minutes: z.number().finite().optional(),
    description: z.string().max(5_000).optional(),
    teacher_actions: z.string().max(5_000).optional(),
    student_actions: z.string().max(5_000).optional(),
    management_tips: z.string().max(5_000).optional(),
  })
  .strict()

const DifferentiationSchema = z
  .record(z.string().max(100), z.string().max(5_000))
  .refine((obj) => Object.keys(obj).length <= 20, {
    message: "differentiation may not have more than 20 keys",
  })

const POSTRequestSchema = z.object({
  id: z.string().min(1).max(100),
  subject: z.string().max(500).optional(),
  duration_minutes: z.number().finite().optional(),
  standards: z.array(z.string().max(500)).max(50).nullable().optional(),
  objectives: z.array(z.string().max(500)).max(50).nullable().optional(),
  materials: z.array(z.string().max(500)).max(50).nullable().optional(),
  lesson_flow: z.array(LessonFlowItemSchema).max(50).nullable().optional(),
  differentiation: DifferentiationSchema.nullable().optional(),
  assessment: z.string().max(5_000).nullable().optional(),
  homework: z.string().max(5_000).nullable().optional(),
  notes: z.string().max(5_000).nullable().optional(),
})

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
