import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { PageHeader } from '@/components/shared/page-header'
import { ConferencePrep } from '@/components/communication/conference-prep'
import { Users } from 'lucide-react'

export default async function ConferencesPage() {
  const supabase = await createClient()
  
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('grade_level')
    .eq('id', user.id)
    .single()

  // Get student list if available
  const { data: students } = await supabase
    .from('students')
    .select('id, first_name, last_name')
    .eq('created_by', user.id)
    .order('last_name', { ascending: true })

  // Transform students to include student_name for compatibility
  const formattedStudents = (students || []).map(s => ({
    id: s.id,
    student_name: `${s.first_name} ${s.last_name}`
  }))

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Users}
        title="Conference Prep"
        description="Prepare talking points and notes for parent-teacher conferences"
      />

      <ConferencePrep 
        gradeLevel={profile?.grade_level ?? undefined} 
        students={formattedStudents}
        userId={user.id}
      />
    </div>
  )
}
