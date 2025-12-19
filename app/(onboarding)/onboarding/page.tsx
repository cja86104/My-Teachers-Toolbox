import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { OnboardingForm } from "@/components/onboarding/onboarding-form";
import { BookOpen } from "lucide-react";

export default async function OnboardingPage() {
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

  if (profile?.onboarding_completed) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-950 via-rose-950 to-purple-950 p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <div className="flex justify-center mb-4">
            <div className="p-3 rounded-lg bg-gradient-to-br from-orange-500 to-purple-600">
              <BookOpen className="h-12 w-12 text-slate-900" />
            </div>
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-orange-300 to-rose-300 bg-clip-text text-transparent">
            Welcome to My Teachers Toolbox!
          </h1>
          <p className="text-orange-100/80 mt-2">
            Let's get your classroom set up. This will only take a minute.
          </p>
        </div>

        <OnboardingForm profile={profile} />
      </div>
    </div>
  );
}
