import { supabaseServer } from "@/lib/supabase/server";
import { getCurrentTeacher } from "@/lib/teachers";

export async function GET() {
  const supabase = supabaseServer();
  const teacher = await getCurrentTeacher();
  if (!teacher) return Response.json([]);

  const { data, error } = await supabase
    .from("shared_items")
    .select(
      `
      *,
      shared_item_students ( student_id )
    `,
    )
    .order("created_at", { ascending: false });

  return Response.json(data || []);
}
