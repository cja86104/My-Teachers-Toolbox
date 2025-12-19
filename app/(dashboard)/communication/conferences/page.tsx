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
    .from('student_teams')
    .select('id, student_name')
    .order('student_name', { ascending: true })

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Users}
        title="Conference Prep"
        description="Prepare talking points and notes for parent-teacher conferences"
      />

      <ConferencePrep 
        gradeLevel={profile?.grade_level} 
        students={students || []}
        userId={user.id}
      />
    </div>
  )
}
