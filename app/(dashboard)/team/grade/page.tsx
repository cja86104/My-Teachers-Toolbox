import { createClient } from "@/lib/supabase/server"
import { getCurrentTeacher } from "@/lib/teachers"
import PrivacyBadge from "@/components/teams/PrivacyBadge"

export default async function GradeTeamPage() {
  const supabase = await createClient()
  const teacher = await getCurrentTeacher()

  const { data: items } = await supabase
    .from("shared_items")
    .select("*")
    .eq("scope", "GRADE_TEAM")
    .order("created_at", { ascending: false })

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold">Grade Team</h1>

      <div className="grid grid-cols-1 gap-4">
        {items?.map((item) => (
          
            key={item.id}
            href={`/team/item/${item.id}`}
            className="p-4 bg-white border shadow rounded-xl hover:bg-gray-50"
          >
            <div className="flex justify-between">
              <h2 className="text-xl font-semibold">{item.title}</h2>
              <PrivacyBadge scope={item.scope} />
            </div>
            <p className="text-sm text-gray-600">{item.type}</p>
          </a>
        ))}
      </div>
    </div>
  )
}