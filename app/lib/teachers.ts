import { createClient } from "./supabase/server";

export async function getCurrentTeacher() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: teacher } = await supabase
    .from("teachers")
    .select("*")
    .eq("user_id", user.id)
    .single();

  return teacher;
}
