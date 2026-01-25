import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { PageHeader } from '@/components/shared/page-header'
import { Shield } from 'lucide-react'
import { PrivacyForm } from '@/components/settings/privacy-form'

export default async function PrivacyPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Shield}
        title="Privacy & Security"
        description="Control your data and account security"
      />

      <PrivacyForm userId={user.id} />
    </div>
  )
}
