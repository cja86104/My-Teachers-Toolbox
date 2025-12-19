export interface Activity {
  id: string;
  type: ActivityType;
  category: string | null;
  title: string;
  description: string;
  instructions: string;
  duration_minutes: number | null;
  grade_levels: string[];
  materials_needed: string[];
  setup_time: "none" | "5min" | "10min" | "30min" | null;
  tags: string[];
  energy_level: "calm" | "moderate" | "high" | null;
  space_needed: "desk" | "carpet" | "gym" | "outside" | null;
  created_by: string | null;
  public: boolean;
  favorites_count: number;
  uses_count: number;
  avg_rating: number | null;
  created_at: string;
}

export type ActivityType =
  | "bell_ringer"
  | "brain_break"
  | "transition"
  | "morning_circle"
  | "closing_circle"
  | "filler"
  | "fast_finisher";

export interface ActivityFilters {
  type?: ActivityType[];
  grade_levels?: string[];
  duration_min?: number;
  duration_max?: number;
  energy_level?: ("calm" | "moderate" | "high")[];
  materials_needed?: boolean;
  setup_time?: string[];
  space_needed?: string[];
  tags?: string[];
  search?: string;
}

export interface ActivityRating {
  id: string;
  activity_id: string;
  user_id: string;
  rating: number;
  comment: string | null;
  created_at: string;
}

export interface UserFavorite {
  user_id: string;
  activity_id: string;
  created_at: string;
}
