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

    // Get student IDs where user is a team member
    const { data: memberships } = await supabase
      .from("student_team_members")
      .select("student_id")
      .eq("user_id", user.id);

    const studentIds = (memberships || []).map((m) => m.student_id);

    if (studentIds.length === 0) {
      return NextResponse.json([]);
    }

    // Get students
    const { data: students, error } = await supabase
      .from("students")
      .select("*")
      .in("id", studentIds)
      .order("last_name", { ascending: true });

    if (error) {
      console.error("Error fetching students:", error);
      return NextResponse.json(
        { error: "Failed to fetch students" },
        { status: 500 },
      );
    }

    // Get counts for each student
    const studentsWithCounts = await Promise.all(
      (students || []).map(async (student) => {
        const { count: teamCount } = await supabase
          .from("student_team_members")
          .select("*", { count: "exact", head: true })
          .eq("student_id", student.id);

        const { count: notesCount } = await supabase
          .from("student_notes")
          .select("*", { count: "exact", head: true })
          .eq("student_id", student.id);

        const { count: goalsCount } = await supabase
          .from("student_goals")
          .select("*", { count: "exact", head: true })
          .eq("student_id", student.id);

        return {
          ...student,
          team_member_count: teamCount || 0,
          notes_count: notesCount || 0,
          goals_count: goalsCount || 0,
        };
      }),
    );

    return NextResponse.json(studentsWithCounts);
  } catch (error) {
    console.error("Students GET error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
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
    const { first_name, last_name, student_id, grade_level } = body;

    if (!first_name || !last_name) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    // Create student
    const { data: student, error: studentError } = await supabase
      .from("students")
      .insert({
        created_by: user.id,
        first_name,
        last_name,
        student_id,
        grade_level,
      })
      .select()
      .single();

    if (studentError) {
      console.error("Error creating student:", studentError);
      return NextResponse.json(
        { error: "Failed to create student" },
        { status: 500 },
      );
    }

    // Add creator as lead teacher
    const { error: memberError } = await supabase
      .from("student_team_members")
      .insert({
        student_id: student.id,
        user_id: user.id,
        role: "lead_teacher",
        added_by: user.id,
      });

    if (memberError) {
      console.error("Error adding team member:", memberError);
      return NextResponse.json(
        { error: "Failed to add team member" },
        { status: 500 },
      );
    }

    return NextResponse.json(student);
  } catch (error) {
    console.error("Students POST error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
