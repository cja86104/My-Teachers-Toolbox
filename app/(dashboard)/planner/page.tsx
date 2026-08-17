import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import PlannerClient from "./planner-client";
import { isDemoAccount } from "@/lib/supabase/demo";
import { filterToOwnedPlans } from "@/lib/demo/plan-ownership";

export default async function PlannerPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: lessonPlans } = await supabase
    .from("lesson_plans")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  // Public demo: every visitor queries as the same user, so this list would
  // otherwise contain every plan every previous visitor generated. Narrow it
  // to the ones this browser created. Normal users are unaffected — the query
  // above is unchanged and this branch never runs for them.
  const visiblePlans = isDemoAccount(user.id)
    ? await filterToOwnedPlans(lessonPlans || [])
    : lessonPlans || [];

  return <PlannerClient lessonPlans={visiblePlans} />;
}
