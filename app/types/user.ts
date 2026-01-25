export interface UserProfile {
  id: string
  email?: string | null
  full_name?: string | null
  grade_level?: string | null
  school_name?: string | null
  subjects?: string[] | null
  avatar_url?: string | null
  subscription_tier?: 'free' | 'essential' | 'professional' | null
  subscription_status?: 'active' | 'cancelled' | 'past_due' | 'trialing' | null
  subscription_id?: string | null
  subscription_period_end?: string | null
  stripe_customer_id?: string | null
  trial_ends_at?: string | null
  onboarding_completed?: boolean
  created_at: string
  updated_at?: string
}

export interface UserPreferences {
  id: string
  user_id: string
  theme?: 'light' | 'dark' | 'system'
  notifications_enabled?: boolean
  email_notifications?: boolean
  created_at?: string
  updated_at?: string
}
