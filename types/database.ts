export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string | null
          grade_level: string | null
          school_name: string | null
          district_name: string | null
          state: string | null
          subscription_status: string
          subscription_id: string | null
          onboarding_completed: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name?: string | null
          grade_level?: string | null
          school_name?: string | null
          district_name?: string | null
          state?: string | null
          subscription_status?: string
          subscription_id?: string | null
          onboarding_completed?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string | null
          grade_level?: string | null
          school_name?: string | null
          district_name?: string | null
          state?: string | null
          subscription_status?: string
          subscription_id?: string | null
          onboarding_completed?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      lesson_plans: {
        Row: {
          id: string
          user_id: string
          team_id: string | null
          week_start_date: string
          grade_level: string
          status: string
          shared_with_team: boolean
          created_from_team_plan: string | null
          school_schedule: Json | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          team_id?: string | null
          week_start_date: string
          grade_level: string
          status?: string
          shared_with_team?: boolean
          created_from_team_plan?: string | null
          school_schedule?: Json | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          team_id?: string | null
          week_start_date?: string
          grade_level?: string
          status?: string
          shared_with_team?: boolean
          created_from_team_plan?: string | null
          school_schedule?: Json | null
          created_at?: string
          updated_at?: string
        }
      }
      activities: {
        Row: {
          id: string
          type: string
          category: string | null
          title: string
          description: string
          instructions: string
          duration_minutes: number | null
          grade_levels: string[]
          materials_needed: string[]
          setup_time: string | null
          tags: string[]
          energy_level: string | null
          space_needed: string | null
          created_by: string | null
          public: boolean
          favorites_count: number
          uses_count: number
          avg_rating: number | null
          created_at: string
        }
        Insert: {
          id?: string
          type: string
          category?: string | null
          title: string
          description: string
          instructions: string
          duration_minutes?: number | null
          grade_levels: string[]
          materials_needed?: string[]
          setup_time?: string | null
          tags?: string[]
          energy_level?: string | null
          space_needed?: string | null
          created_by?: string | null
          public?: boolean
          favorites_count?: number
          uses_count?: number
          avg_rating?: number | null
          created_at?: string
        }
        Update: {
          id?: string
          type?: string
          category?: string | null
          title?: string
          description?: string
          instructions?: string
          duration_minutes?: number | null
          grade_levels?: string[]
          materials_needed?: string[]
          setup_time?: string | null
          tags?: string[]
          energy_level?: string | null
          space_needed?: string | null
          created_by?: string | null
          public?: boolean
          favorites_count?: number
          uses_count?: number
          avg_rating?: number | null
          created_at?: string
        }
      }
      api_usage: {
        Row: {
          id: string
          user_id: string
          action: string
          input_tokens: number
          output_tokens: number
          cache_read_tokens: number
          cache_creation_tokens: number
          cost_usd: number
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          action: string
          input_tokens: number
          output_tokens: number
          cache_read_tokens?: number
          cache_creation_tokens?: number
          cost_usd: number
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          action?: string
          input_tokens?: number
          output_tokens?: number
          cache_read_tokens?: number
          cache_creation_tokens?: number
          cost_usd?: number
          created_at?: string
        }
      }
      notifications: {
        Row: {
          id: string
          user_id: string
          type: string
          title: string
          message: string
          link: string | null
          metadata: Json
          read: boolean
          read_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          type: string
          title: string
          message: string
          link?: string | null
          metadata?: Json
          read?: boolean
          read_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          type?: string
          title?: string
          message?: string
          link?: string | null
          metadata?: Json
          read?: boolean
          read_at?: string | null
          created_at?: string
        }
      }
      grade_teams: {
        Row: {
          id: string
          name: string
          grade_level: string
          school_name: string | null
          description: string | null
          created_by: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          grade_level: string
          school_name?: string | null
          description?: string | null
          created_by: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          grade_level?: string
          school_name?: string | null
          description?: string | null
          created_by?: string
          created_at?: string
          updated_at?: string
        }
      }
      shared_resources: {
        Row: {
          id: string
          team_id: string
          resource_type: string
          resource_id: string | null
          title: string
          description: string | null
          subject: string | null
          standards: string | null
          content: Json | null
          url: string | null
          shared_by: string
          shared_at: string
        }
        Insert: {
          id?: string
          team_id: string
          resource_type: string
          resource_id?: string | null
          title: string
          description?: string | null
          subject?: string | null
          standards?: string | null
          content?: Json | null
          url?: string | null
          shared_by: string
          shared_at?: string
        }
        Update: {
          id?: string
          team_id?: string
          resource_type?: string
          resource_id?: string | null
          title?: string
          description?: string | null
          subject?: string | null
          standards?: string | null
          content?: Json | null
          url?: string | null
          shared_by?: string
          shared_at?: string
        }
      }
      resource_comments: {
        Row: {
          id: string
          resource_id: string
          user_id: string
          comment: string
          mentions: string[]
          created_at: string
          edited_at: string | null
        }
        Insert: {
          id?: string
          resource_id: string
          user_id: string
          comment: string
          mentions?: string[]
          created_at?: string
          edited_at?: string | null
        }
        Update: {
          id?: string
          resource_id?: string
          user_id?: string
          comment?: string
          mentions?: string[]
          created_at?: string
          edited_at?: string | null
        }
      }
      team_activity: {
        Row: {
          id: string
          student_id: string | null
          team_id: string | null
          user_id: string
          activity_type: string
          activity_data: Json
          created_at: string
        }
        Insert: {
          id?: string
          student_id?: string | null
          team_id?: string | null
          user_id: string
          activity_type: string
          activity_data?: Json
          created_at?: string
        }
        Update: {
          id?: string
          student_id?: string | null
          team_id?: string | null
          user_id?: string
          activity_type?: string
          activity_data?: Json
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}