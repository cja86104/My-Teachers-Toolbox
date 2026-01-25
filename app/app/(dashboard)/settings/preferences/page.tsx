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

  // Note: preferences column doesn't exist yet in profiles table
  // Using empty object as default until preferences are implemented
  return (
    <div className="space-y-6">
      <PageHeader
        icon={Bell}
        title="Preferences"
        description="Customize your teaching preferences"
      />

      <PreferencesForm 
        userId={user.id} 
        initialPreferences={{}} 
      />
    </div>
  )
}
