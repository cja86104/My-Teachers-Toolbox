import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import PlannerClient from "./planner-client";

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

  return <PlannerClient lessonPlans={lessonPlans || []} />;
}
