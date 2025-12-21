import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { PageHeader } from '@/components/shared/page-header'
import { Users } from 'lucide-react'
import { PortalSettingsClient } from './portal-settings-client'

export default async function PortalSettingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('grade_level, full_name')
    .eq('id', user.id)
    .single()

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Users}
        title="Parent Portal"
        description="Share class information with parents"
      />
      <PortalSettingsClient 
        userId={user.id} 
        defaultGrade={profile?.grade_level || ''} 
        teacherName={profile?.full_name || ''}
      />
    </div>
  )
}
