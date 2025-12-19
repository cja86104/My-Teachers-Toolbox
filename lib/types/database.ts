export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          grade_level: string | null;
          school_name: string | null;
          district_name: string | null;
          state: string | null;
          subscription_status: string;
          subscription_id: string | null;
          onboarding_completed: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string | null;
          grade_level?: string | null;
          school_name?: string | null;
          district_name?: string | null;
          state?: string | null;
          subscription_status?: string;
          subscription_id?: string | null;
          onboarding_completed?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string | null;
          grade_level?: string | null;
          school_name?: string | null;
          district_name?: string | null;
          state?: string | null;
          subscription_status?: string;
          subscription_id?: string | null;
          onboarding_completed?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      lesson_plans: {
        Row: {
          id: string;
          user_id: string;
          team_id: string | null;
          week_start_date: string;
          grade_level: string;
          status: string;
          shared_with_team: boolean;
          created_from_team_plan: string | null;
          school_schedule: Json | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          team_id?: string | null;
          week_start_date: string;
          grade_level: string;
          status?: string;
          shared_with_team?: boolean;
          created_from_team_plan?: string | null;
          school_schedule?: Json | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          team_id?: string | null;
          week_start_date?: string;
          grade_level?: string;
          status?: string;
          shared_with_team?: boolean;
          created_from_team_plan?: string | null;
          school_schedule?: Json | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      daily_lessons: {
        Row: {
          id: string;
          lesson_plan_id: string;
          day_of_week: number;
          date: string;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          lesson_plan_id: string;
          day_of_week: number;
          date: string;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          lesson_plan_id?: string;
          day_of_week?: number;
          date?: string;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      subject_lessons: {
        Row: {
          id: string;
          daily_lesson_id: string;
          subject: string;
          duration_minutes: number;
          start_time: string | null;
          learning_target: string;
          standards: string[];
          mini_lesson: string | null;
          guided_practice: string | null;
          independent_work: string | null;
          materials_needed: string[];
          differentiation_below: string | null;
          differentiation_on_level: string | null;
          differentiation_above: string | null;
          fast_finisher_activity: string | null;
          teaching_tips: string[];
          estimated_actual_time: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          daily_lesson_id: string;
          subject: string;
          duration_minutes: number;
          start_time?: string | null;
          learning_target: string;
          standards: string[];
          mini_lesson?: string | null;
          guided_practice?: string | null;
          independent_work?: string | null;
          materials_needed?: string[];
          differentiation_below?: string | null;
          differentiation_on_level?: string | null;
          differentiation_above?: string | null;
          fast_finisher_activity?: string | null;
          teaching_tips?: string[];
          estimated_actual_time?: number | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          daily_lesson_id?: string;
          subject?: string;
          duration_minutes?: number;
          start_time?: string | null;
          learning_target?: string;
          standards?: string[];
          mini_lesson?: string | null;
          guided_practice?: string | null;
          independent_work?: string | null;
          materials_needed?: string[];
          differentiation_below?: string | null;
          differentiation_on_level?: string | null;
          differentiation_above?: string | null;
          fast_finisher_activity?: string | null;
          teaching_tips?: string[];
          estimated_actual_time?: number | null;
          created_at?: string;
        };
      };
      api_usage: {
        Row: {
          id: string;
          user_id: string;
          action: string;
          input_tokens: number;
          output_tokens: number;
          cache_read_tokens: number;
          cache_creation_tokens: number;
          cost_usd: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          action: string;
          input_tokens: number;
          output_tokens: number;
          cache_read_tokens?: number;
          cache_creation_tokens?: number;
          cost_usd: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          action?: string;
          input_tokens?: number;
          output_tokens?: number;
          cache_read_tokens?: number;
          cache_creation_tokens?: number;
          cost_usd?: string;
          created_at?: string;
        };
      };
    };
  };
}
