import { createAdminClient } from '@/lib/supabase/admin'

/**
 * Check if a user has any access to a student (is a team member)
 */
export async function checkStudentAccess(studentId: string, userId: string): Promise<boolean> {
  const adminClient = createAdminClient()

  // Check if user is a team member
  const { data: membership } = await adminClient
    .from('student_team_members')
    .select('id')
    .eq('student_id', studentId)
    .eq('user_id', userId)
    .single()

  if (membership) {
    return true
  }

  // Check if user created the student
  const { data: student } = await adminClient
    .from('students')
    .select('created_by')
    .eq('id', studentId)
    .single()

  return student?.created_by === userId
}

/**
 * Check if a user has lead/admin access to a student
 */
export async function checkStudentLeadAccess(studentId: string, userId: string): Promise<boolean> {
  const adminClient = createAdminClient()

  // Check if user is a lead teacher or admin
  const { data: membership } = await adminClient
    .from('student_team_members')
    .select('role')
    .eq('student_id', studentId)
    .eq('user_id', userId)
    .single()

  if (membership && membership.role && ['lead_teacher', 'admin'].includes(membership.role)) {
    return true
  }

  // Check if user created the student (creator always has lead access)
  const { data: student } = await adminClient
    .from('students')
    .select('created_by')
    .eq('id', studentId)
    .single()

  return student?.created_by === userId
}

/**
 * Get user's role for a student
 */
export async function getStudentRole(studentId: string, userId: string): Promise<string | null> {
  const adminClient = createAdminClient()

  const { data: membership } = await adminClient
    .from('student_team_members')
    .select('role')
    .eq('student_id', studentId)
    .eq('user_id', userId)
    .single()

  if (membership) {
    return membership.role
  }

  // Check if user created the student
  const { data: student } = await adminClient
    .from('students')
    .select('created_by')
    .eq('id', studentId)
    .single()

  if (student?.created_by === userId) {
    return 'lead_teacher'
  }

  return null
}