import { createAdminClient } from '@/lib/supabase/admin'
import type { NotificationType } from '@/types/notification'
import type { Json } from '@/lib/types/database'

interface CreateNotificationParams {
  userId: string
  type: NotificationType
  title: string
  message: string
  link?: string
  metadata?: Record<string, unknown>
}

/**
 * Create a notification for a user
 * Use this server-side in API routes to notify users of events
 */
export async function createNotification({
  userId,
  type,
  title,
  message,
  link,
  metadata = {},
}: CreateNotificationParams) {
  const adminClient = createAdminClient()

  const { data, error } = await adminClient
    .from('notifications')
    .insert({
      user_id: userId,
      type,
      title,
      message,
      link,
      metadata: metadata as Json,
    })
    .select()
    .single()

  if (error) {
    console.error('Error creating notification:', error)
    return null
  }

  return data
}

/**
 * Create notifications for multiple users
 */
export async function createBulkNotifications(
  userIds: string[],
  params: Omit<CreateNotificationParams, 'userId'>
) {
  const adminClient = createAdminClient()

  const notifications = userIds.map(userId => ({
    user_id: userId,
    type: params.type,
    title: params.title,
    message: params.message,
    link: params.link,
    metadata: (params.metadata || {}) as Json,
  }))

  const { data, error } = await adminClient
    .from('notifications')
    .insert(notifications)
    .select()

  if (error) {
    console.error('Error creating bulk notifications:', error)
    return []
  }

  return data
}

/**
 * Notify team members of an event
 * Excludes the acting user from receiving the notification
 */
export async function notifyTeamMembers(
  studentId: string,
  actingUserId: string,
  params: Omit<CreateNotificationParams, 'userId'>
) {
  const adminClient = createAdminClient()

  // Get all team members except the acting user
  const { data: members } = await adminClient
    .from('student_team_members')
    .select('user_id')
    .eq('student_id', studentId)
    .neq('user_id', actingUserId)

  if (!members || members.length === 0) {
    return []
  }

  const userIds = members.map(m => m.user_id)
  return createBulkNotifications(userIds, params)
}

/**
 * Notify grade team members of an event
 * Excludes the acting user from receiving the notification
 */
export async function notifyGradeTeamMembers(
  teamId: string,
  actingUserId: string,
  params: Omit<CreateNotificationParams, 'userId'>
) {
  const adminClient = createAdminClient()

  // Get all team members except the acting user
  const { data: members } = await adminClient
    .from('grade_team_members')
    .select('user_id')
    .eq('team_id', teamId)
    .neq('user_id', actingUserId)

  if (!members || members.length === 0) {
    return []
  }

  const userIds = members.map(m => m.user_id)
  return createBulkNotifications(userIds, params)
}
