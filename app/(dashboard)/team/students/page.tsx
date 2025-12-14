import { createClient } from "@/lib/supabase/server"
import { getCurrentTeacher } from "@/lib/teachers"
import PrivacyBadge from "@/components/teams/PrivacyBadge"

export default async function StudentTeamPage() {
  const supabase = await createClient()
  const teacher = await getCurrentTeacher()

  const { data: items } = await supabase
    .from("shared_items")
    .select("*, shared_item_students (*)")
    .eq("scope", "STUDENT_TEAM")

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold">Student Team</h1>

      <div className="space-y-4">
        {items?.map((item) => (
          
            key={item.id}
            href={`/team/item/${item.id}`}
            className="p-4 bg-white border shadow rounded-xl hover:bg-gray-50"
          >
            <div className="flex justify-between">
              <h2 className="text-xl font-semibold">{item.title}</h2>
              <PrivacyBadge scope={item.scope}/>
            </div>
            <p className="text-sm text-gray-500">{item.type}</p>
          </a>
        ))}
      </div>
    </div>
  )
}