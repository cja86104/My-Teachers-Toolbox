export type NotificationType = 
  | 'team_invite'
  | 'team_join'
  | 'team_leave'
  | 'resource_shared'
  | 'resource_comment'
  | 'action_assigned'
  | 'action_completed'
  | 'subscription_update'
  | 'subscription_cancelled'
  | 'subscription_renewed'
  | 'payment_failed'
  | 'system'
  | 'mention'

export interface Notification {
  id: string
  user_id: string
  type: NotificationType
  title: string
  message: string
  link?: string | null
  metadata?: Record<string, unknown> | null
  read: boolean
  read_at?: string | null
  created_at: string
}

export interface NotificationsResponse {
  notifications: Notification[]
  unreadCount: number
}

// Activity type used in dashboard activity feed
export interface Activity {
  id: string
  type: string
  title: string
  message: string
  created_at: string
  metadata?: Record<string, unknown>
  actor?: {
    id: string
    name: string
  } | null
  student?: {
    id: string
    name: string
  } | null
  team?: {
    id: string
    name: string
  } | null
  data?: Record<string, string> | null
}
