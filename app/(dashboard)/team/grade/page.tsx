import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { GradeTeamClient } from "./grade-team-client";

export default async function GradeTeamPage() {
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

  return <GradeTeamClient profile={profile} userId={user.id} />;
}
