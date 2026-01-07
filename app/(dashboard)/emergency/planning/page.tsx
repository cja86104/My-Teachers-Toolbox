import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { PlanningClient } from "./planning-client";

export default async function PlanningPage() {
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

  return <PlanningClient profile={profile} />;
}
