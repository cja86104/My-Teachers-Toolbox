import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { ResourceDetailClient } from './resource-detail-client'

export default async function ResourceDetailPage({
  params,
}: {
  params: Promise<{ id: string; resourceId: string }>
}) {
  const { id: teamId, resourceId } = await params
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, full_name, grade_level')
    .eq('id', user.id)
    .single()

  return (
    <ResourceDetailClient
      teamId={teamId}
      resourceId={resourceId}
      userId={user.id}
      profile={profile}
    />
  )
}