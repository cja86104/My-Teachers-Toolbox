import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { ManagementClient } from "./management-client";

export default async function ManagementPage() {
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

  return <ManagementClient profile={profile} />;
}
