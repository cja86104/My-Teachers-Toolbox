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
    .from('student_teams')
    .select('id, student_name')
    .order('student_name', { ascending: true })

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Calendar}
        title="Communication Log"
        description="Track and organize all parent communications"
      />

      <CommunicationLog 
        logs={logs || []} 
        students={students || []}
        userId={user.id}
      />
    </div>
  )
}
