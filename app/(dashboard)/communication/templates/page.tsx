import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { TemplateLibrary } from "@/components/communication/template-library";
import { Mail } from "lucide-react";

export default async function TemplatesPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: templates } = await supabase
    .from("communication_templates")
    .select("*")
    .order("type", { ascending: true });

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Mail}
        title="Email Templates"
        description="Pre-written templates for common parent communications"
      />

      <TemplateLibrary templates={templates || []} userId={user.id} />
    </div>
  );
}
