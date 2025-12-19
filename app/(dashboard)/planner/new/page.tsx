import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { WeekPlannerForm } from "@/components/planner/week-planner-form";
import { Calendar } from "lucide-react";

export default async function NewPlannerPage() {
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
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-gradient-to-br from-orange-400 to-rose-400 rounded-lg shadow-md">
          <Calendar className="h-6 w-6 text-slate-900" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-slate-900">AI Week Planner</h1>
          <p className="text-slate-900">
            Generate a complete 5-day lesson plan with AI
          </p>
        </div>
      </div>

      <WeekPlannerForm profile={profile} />
    </div>
  );
}
