import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { StudentTeamClient } from "./student-team-client";

export default async function StudentTeamPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile) {
    redirect("/onboarding");
  }

  return <StudentTeamClient profile={profile} userId={user.id} />;
}
