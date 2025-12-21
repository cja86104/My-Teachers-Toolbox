import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { PageHeader } from '@/components/shared/page-header'
import { Bell } from 'lucide-react'
import { PreferencesForm } from '@/components/settings/preferences-form'

export default async function PreferencesPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('preferences')
    .eq('id', user.id)
    .single()

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Bell}
        title="Preferences"
        description="Customize your teaching preferences"
      />

      <PreferencesForm 
        userId={user.id} 
        initialPreferences={profile?.preferences || {}} 
      />
    </div>
  )
}
