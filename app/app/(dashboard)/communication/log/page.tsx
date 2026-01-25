import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { PageHeader } from '@/components/shared/page-header'
import { CommunicationLog } from '@/components/communication/communication-log'
import { Calendar } from 'lucide-react'

export default async function CommunicationLogPage() {
  const supabase = await createClient()
  
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Get communication logs
  const { data: logs } = await supabase
    .from('communication_logs')
    .select('*')
    .eq('user_id', user.id)
    .order('date', { ascending: false })
    .limit(50)

  // Get students for the dropdown
  const { data: students } = await supabase
    .from('students')
    .select('id, first_name, last_name')
    .eq('created_by', user.id)
    .order('last_name', { ascending: true })

  // Format students for the component
  const formattedStudents = (students || []).map(s => ({
    id: s.id,
    student_name: `${s.first_name} ${s.last_name}`
  }))

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Calendar}
        title="Communication Log"
        description="Track and organize all parent communications"
      />

      <CommunicationLog 
        logs={logs || []} 
        students={formattedStudents}
        userId={user.id}
      />
    </div>
  )
}
