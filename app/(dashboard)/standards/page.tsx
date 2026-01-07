import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { PageHeader } from '@/components/shared/page-header'
import { StandardsSearch } from '@/components/standards/standards-search'
import { BookMarked } from 'lucide-react'

export default async function StandardsPage() {
  const supabase = await createClient()
  
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Get user's profile for default state
  const { data: profile } = await supabase
    .from('profiles')
    .select('grade_level, state')
    .eq('id', user.id)
    .single()

  return (
    <div className="space-y-6">
      <PageHeader
        icon={BookMarked}
        title="Standards Library"
        description="Search for accurate, state-specific educational standards using AI"
      />

      <StandardsSearch 
        defaultState={profile?.state ?? undefined}
        defaultGradeLevel={profile?.grade_level ?? undefined}
      />
    </div>
  )
}
