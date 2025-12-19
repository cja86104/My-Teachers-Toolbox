import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { ActivitiesClient } from "./activities-client";

export default async function ActivitiesPage() {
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

  return <ActivitiesClient profile={profile} />;
}
