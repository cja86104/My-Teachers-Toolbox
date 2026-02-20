import { createAdminClient } from '@/lib/supabase/admin'

/**
 * Check if a user is any confirmed member of a grade team.
 * Uses the admin client to bypass RLS so the check itself is
 * always reliable regardless of table-level policies.
 */
export async function checkGradeTeamAccess(
  teamId: string,
  userId: string,
): Promise<boolean> {
  const adminClient = createAdminClient()

  const { data: membership } = await adminClient
    .from('grade_team_members')
    .select('id')
    .eq('team_id', teamId)
    .eq('user_id', userId)
    .single()

  return !!membership
}

/**
 * Check if a user has owner or admin access to a grade team.
 * Required for destructive or privileged operations.
 */
export async function checkGradeTeamOwnerAccess(
  teamId: string,
  userId: string,
): Promise<boolean> {
  const adminClient = createAdminClient()

  const { data: membership } = await adminClient
    .from('grade_team_members')
    .select('role')
    .eq('team_id', teamId)
    .eq('user_id', userId)
    .single()

  return !!(
    membership &&
    membership.role &&
    ['owner', 'admin'].includes(membership.role)
  )
}
