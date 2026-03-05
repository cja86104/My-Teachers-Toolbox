import { createClient } from "@/lib/supabase/server";
import { getCurrentTeacher } from "@/lib/teachers";

export async function GET() {
  const supabase = await createClient();
  const teacher = await getCurrentTeacher();

  if (!teacher) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("shared_items")
    .select(
      `
      *,
      shared_item_students ( student_id )
    `,
    )
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Failed to fetch shared items:", error);
    return Response.json(
      { error: "Failed to fetch shared items" },
      { status: 500 },
    );
  }

  return Response.json(data);
}
