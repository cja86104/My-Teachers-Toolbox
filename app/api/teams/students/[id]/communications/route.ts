import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireActiveSubscription } from "@/lib/supabase/subscription";
import { checkStudentAccess } from "@/lib/supabase/student-access";
import { parseRequestBody } from "@/lib/validation/request";

const POSTSchema = z
  .object({
    communication_type: z
      .enum(["parent_meeting", "team_meeting", "email", "phone", "note"])
      .optional(),
    subject: z.string().trim().max(500).nullable().optional(),
    content: z.string().trim().min(1).max(20_000),
    participants: z
      .array(z.string().trim().min(1).max(200))
      .max(50)
      .optional(),
    date: z.string().trim().max(50).optional(),
  })
  .strict();

// GET /api/teams/students/[id]/communications
// Returns the full parent/guardian communication log for a student.
// The requesting user must be a confirmed team member or creator.
export async function GET(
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

    const hasAccess = await checkStudentAccess(id, user.id);
    if (!hasAccess) {
      return NextResponse.json(
        {
          error:
            "You don't have access to this student's communication log. Contact your team lead if you believe this is a mistake.",
        },
        { status: 403 },
      );
    }

    const { data: communications, error } = await supabase
      .from("student_communications")
      .select("*")
      .eq("student_id", id)
      .order("communication_date", { ascending: false }); // fixed: was "date", column is "communication_date"

    if (error) {
      console.error("Error fetching communications:", error);
      return NextResponse.json(
        { error: "Failed to fetch communications" },
        { status: 500 },
      );
    }

    return NextResponse.json(communications || []);
  } catch (error) {
    console.error("Communications GET error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

// POST /api/teams/students/[id]/communications
// Any confirmed team member or creator may log a communication entry
// for a student.
export async function POST(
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

    const hasAccess = await checkStudentAccess(id, user.id);
    if (!hasAccess) {
      return NextResponse.json(
        {
          error:
            "You don't have access to log communications for this student. Contact your team lead if you believe this is a mistake.",
        },
        { status: 403 },
      );
    }

    const { data: body, response: invalid } = await parseRequestBody(
      request,
      POSTSchema,
    );
    if (invalid) return invalid;
    const { communication_type, subject, content, participants, date } = body;

    const { data: communication, error } = await supabase
      .from("student_communications")
      .insert({
        student_id: id,
        user_id: user.id,
        communication_type: communication_type || "email",
        subject,
        content,
        participants: participants || [],
        communication_date: date || new Date().toISOString().split("T")[0],
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating communication:", error);
      return NextResponse.json(
        { error: "Failed to create communication" },
        { status: 500 },
      );
    }

    // Activity log — non-critical, failure should not block the response
    await supabase
      .from("team_activity")
      .insert({
        student_id: id,
        user_id: user.id,
        activity_type: "student_update",
        activity_data: {
          communication_id: communication.id,
          type: communication_type,
        },
      })
      .then(({ error: logError }) => {
        if (logError) {
          console.error("Failed to log communication activity:", logError);
        }
      });

    return NextResponse.json(communication);
  } catch (error) {
    console.error("Communications POST error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
