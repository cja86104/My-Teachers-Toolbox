import { supabaseServer } from "@/lib/supabase/server";
import { getCurrentTeacher } from "@/lib/teachers";

export async function POST(req: Request) {
  const supabase = await supabaseServer();
  const teacher = await getCurrentTeacher();
  if (!teacher) return Response.json({ error: "no-user" });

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

  return Response.json(data);
}
