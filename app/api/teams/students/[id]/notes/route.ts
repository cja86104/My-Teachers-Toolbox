import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { checkStudentAccess } from "@/lib/supabase/student-access";
import { requireActiveSubscription } from '@/lib/supabase/subscription'
import { parseRequestBody } from "@/lib/validation/request";

const POSTSchema = z
  .object({
    note_type: z
      .enum(["observation", "behavior", "academic", "social", "medical"])
      .optional(),
    content: z.string().trim().min(1).max(10_000),
    visibility: z.enum(["team", "private"]).optional(),
  })
  .strict();

// GET /api/teams/students/[id]/notes
// Returns notes for a student. The requesting user must be a confirmed team
// member or creator. Notes marked "private" are only returned to their author —
// all other team members see team-visible notes only.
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
            "You don't have access to this student's notes. Contact your team lead if you believe this is a mistake.",
        },
        { status: 403 },
      );
    }

    const { data: notes, error } = await supabase
      .from("student_notes")
      .select(
        `
        id,
        note_type,
        content,
        visibility,
        created_at,
        user_id,
        profiles:user_id (
          full_name
        )
      `,
      )
      .eq("student_id", id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching notes:", error);
      return NextResponse.json(
        { error: "Failed to fetch notes" },
        { status: 500 },
      );
    }

    // Private notes are only visible to their author.
    // All other visibility levels (e.g. "team") are returned to any team member.
    const visibleNotes = (notes || []).filter(
      (note) => note.visibility !== "private" || note.user_id === user.id,
    );

    return NextResponse.json(visibleNotes);
  } catch (error) {
    console.error("Notes GET error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

// POST /api/teams/students/[id]/notes
// Any confirmed team member or creator may add a note for a student.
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
            "You don't have access to add notes for this student. Contact your team lead if you believe this is a mistake.",
        },
        { status: 403 },
      );
    }

    const { data: body, response: invalid } = await parseRequestBody(
      request,
      POSTSchema,
    );
    if (invalid) return invalid;
    const { note_type, content, visibility } = body;

    const { data: note, error } = await supabase
      .from("student_notes")
      .insert({
        student_id: id,
        user_id: user.id,
        note_type: note_type || "observation",
        content,
        visibility: visibility || "team",
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating note:", error);
      return NextResponse.json(
        { error: "Failed to create note" },
        { status: 500 },
      );
    }

    // Activity log — non-critical, failure should not block the response
    await supabase
      .from("team_activity")
      .insert({
        student_id: id,
        user_id: user.id,
        activity_type: "added_note",
        activity_data: {
          note_id: note.id,
          note_type,
        },
      })
      .then(({ error: logError }) => {
        if (logError) {
          console.error("Failed to log note activity:", logError);
        }
      });

    return NextResponse.json(note);
  } catch (error) {
    console.error("Notes POST error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
