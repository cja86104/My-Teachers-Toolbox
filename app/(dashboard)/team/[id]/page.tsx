import { createClient } from "@/lib/supabase/server";
import PrivacyBadge from "@/components/teams/PrivacyBadge";

interface PageProps {
  params: Promise<{ id: string }>;
}

type Scope = "PRIVATE" | "STUDENT_TEAM" | "GRADE_TEAM";

interface SharedItem {
  id: string;
  title: string;
  scope: Scope;
  content: unknown;
  shared_item_students?: { student_id: string }[];
}

export default async function TeamItemPage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const { data } = await supabase
    .from("shared_items")
    .select("*, shared_item_students (student_id)")
    .eq("id", id)
    .single();

  const item = data as SharedItem | null;

  if (!item) {
    return <div className="p-6">Item not found</div>;
  }

  return (
    <div className="p-6 space-y-4 max-w-3xl mx-auto">
      <div className="flex justify-between">
        <h1 className="text-3xl font-bold">{item.title}</h1>
        <PrivacyBadge scope={item.scope} />
      </div>

      <div className="p-4 bg-white border shadow rounded-xl">
        <pre className="whitespace-pre-wrap text-sm">
          {JSON.stringify(item.content, null, 2)}
        </pre>
      </div>
    </div>
  );
}
