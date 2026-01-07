export interface Standard {
  id: string
  state: string
  grade_level: string
  subject: string
  standard_code: string
  standard_text: string
  keywords?: string[]
  kid_friendly_version?: string | null
  teaching_ideas: string[]
  created_at?: string
  updated_at?: string
}

export interface StandardFilters {
  state?: string
  grade_level?: string
  subject?: string
  search?: string
}

export interface StandardWithActivities extends Standard {
  activities?: string[]
  resources?: string[]
}
