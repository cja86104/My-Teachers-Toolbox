import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { GradeTeamDetailClient } from "./grade-team-detail-client";

export default async function GradeTeamDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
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

  return (
    <GradeTeamDetailClient teamId={id} profile={profile} userId={user.id} />
  );
}
