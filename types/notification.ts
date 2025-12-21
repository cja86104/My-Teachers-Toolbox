export type NotificationType =
  | 'team_invite'
  | 'team_join'
  | 'resource_shared'
  | 'comment_added'
  | 'action_assigned'
  | 'action_due'
  | 'goal_updated'
  | 'mention'
  | 'system'

export interface Notification {
  id: string
  user_id: string
  type: NotificationType
  title: string
  message: string
  link: string | null
  metadata: Record<string, unknown>
  read: boolean
  read_at: string | null
  created_at: string
}

export interface NotificationsResponse {
  notifications: Notification[]
  unreadCount: number
}

export type ActivityType =
  | 'student_created'
  | 'student_updated'
  | 'note_added'
  | 'goal_created'
  | 'goal_updated'
  | 'goal_completed'
  | 'action_created'
  | 'action_completed'
  | 'communication_logged'
  | 'member_added'
  | 'member_removed'
  | 'resource_shared'
  | 'comment_added'
  | 'deleted_resource'
  | 'shared_resource'

export interface Activity {
  id: string
  type: ActivityType | string
  data: Record<string, unknown>
  createdAt: string
  student: {
    id: string
    name: string
  } | null
  team: {
    id: string
    name: string
  } | null
  actor: {
    id: string
    name: string
  } | null
}