import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { PageHeader } from '@/components/shared/page-header'
import { FileStack } from 'lucide-react'
import { TemplatesClient } from './templates-client'

export default async function TemplatesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('grade_level')
    .eq('id', user.id)
    .single()

  return (
    <div className="space-y-6">
      <PageHeader
        icon={FileStack}
        title="Lesson Templates"
        description="Save and reuse your best lesson plan structures"
      />
      <TemplatesClient userId={user.id} defaultGrade={profile?.grade_level || ''} />
    </div>
  )
}
