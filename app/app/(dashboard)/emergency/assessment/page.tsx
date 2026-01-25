import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { AssessmentClient } from "./assessment-client";

export default async function AssessmentPage() {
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

  return <AssessmentClient profile={profile} />;
}
