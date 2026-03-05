import { createClient } from "@/lib/supabase/server";
import { getCurrentTeacher } from "@/lib/teachers";

export async function POST(req: Request) {
  const supabase = await createClient();
  const teacher = await getCurrentTeacher();

  if (!teacher) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();

  const { data, error } = await supabase
    .from("shared_items")
    .insert([
      {
        title: body.title,
        type: body.type,
        content: body.content,
        scope: body.scope,
        owner_id: teacher.id,
        grade_team_id: body.gradeTeamId ?? null,
      },
    ])
    .select("*")
    .single();

  if (error) {
    console.error("Failed to create shared item:", error);
    return Response.json(
      { error: "Failed to create shared item" },
      { status: 500 },
    );
  }

  return Response.json(data, { status: 201 });
}
