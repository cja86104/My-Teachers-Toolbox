export type ActivityType = 
  | 'warmup'
  | 'main'
  | 'practice'
  | 'assessment'
  | 'game'
  | 'discussion'
  | 'project'
  | 'reading'
  | 'writing'
  | 'art'
  | 'movement'
  | 'other'

export type EnergyLevel = 'low' | 'medium' | 'high'

export interface Activity {
  id: string
  title: string
  description: string
  instructions: string
  type: ActivityType
  energy_level?: EnergyLevel | null
  duration_minutes?: number | null
  grade_levels: string[]
  materials_needed: string[]
  avg_rating?: number | null
  uses_count: number
  favorites_count: number
  created_at: string
  updated_at?: string
  created_by?: string
  is_favorite?: boolean | null
}

export interface ActivityFilters {
  type?: ActivityType[]
  grade_levels?: string[]
  energy_level?: EnergyLevel[]
  duration_min?: number
  duration_max?: number
  search?: string
}

export interface ActivityWithFavorite extends Activity {
  is_favorite?: boolean
}
