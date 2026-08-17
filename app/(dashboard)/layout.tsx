import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Sidebar } from "@/components/dashboard/sidebar";
import { Header } from "@/components/dashboard/header";
import { Toaster } from "@/components/ui/toaster";
import { isDemoAccount } from "@/lib/supabase/demo";
import { DemoLockedProvider } from "@/components/demo/demo-locked-provider";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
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

  if (!profile || !profile.onboarding_completed) {
    redirect("/onboarding");
  }

  // Public demo: the server refuses saves, edits and exports with a structured
  // demo_locked 403 (lib/demo/policy.ts). Without something catching it, a
  // dozen client components each surface that as their own red error toast
  // reading "demo_locked" — a broken-looking product at the exact moment we
  // want a reason to sign up. The provider turns those refusals into the trial
  // offer. For real users it is inert: `enabled={false}` patches nothing.
  const isDemo = isDemoAccount(user.id);

  return (
    <DemoLockedProvider enabled={isDemo}>
      <div className="min-h-screen bg-[#e2ebf5]">
        <Sidebar user={user} profile={profile} />
        <div className="lg:pl-64">
          <Header user={user} profile={profile} />
          <main className="py-6 px-4 sm:px-6 lg:px-8">{children}</main>
        </div>
        <Toaster />
      </div>
    </DemoLockedProvider>
  );
}
