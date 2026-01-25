import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { NewsletterBuilder } from "@/components/communication/newsletter-builder";
import { FileText } from "lucide-react";

export default async function NewslettersPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("grade_level")
    .eq("id", user.id)
    .single();

  return (
    <div className="space-y-6">
      <PageHeader
        icon={FileText}
        title="Newsletter Generator"
        description="Create weekly parent newsletters with AI"
      />

      <NewsletterBuilder gradeLevel={profile?.grade_level ?? undefined} />
    </div>
  );
}
