export interface UserProfile {
  id: string;
  email: string;
  full_name: string | null;
  grade_level: string | null;
  school_name: string | null;
  district_name: string | null;
  state: string | null;
  subscription_status: "free" | "teacher" | "premium";
  subscription_id: string | null;
  onboarding_completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface TeacherPreferences {
  id: string;
  user_id: string;
  class_size: number | null;
  teaching_style: string | null;
  tech_comfort_level: "beginner" | "intermediate" | "advanced" | null;
  preferred_activity_types: string[];
  available_materials: string[];
  classroom_setup: string | null;
  special_considerations: string | null;
  school_schedule: SchoolSchedule | null;
  created_at: string;
  updated_at: string;
}

export interface SchoolSchedule {
  start_time: string;
  end_time: string;
  lunch_start: string;
  lunch_end: string;
  recess_start: string;
  recess_end: string;
  specials?: {
    day: number;
    subject: string;
    start_time: string;
    end_time: string;
  }[];
}

export interface ApiUsage {
  id: string;
  user_id: string;
  action: string;
  input_tokens: number;
  output_tokens: number;
  cache_read_tokens: number;
  cache_creation_tokens: number;
  cost_usd: number;
  created_at: string;
}

export interface UsageSummary {
  total_calls: number;
  total_cost: number;
  total_tokens: number;
  cache_hit_rate: number;
  calls_by_action: Record<string, number>;
  cost_by_action: Record<string, number>;
}
