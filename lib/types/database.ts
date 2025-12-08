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
          subscription_status: string
          subscription_id: string | null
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
          subscription_status?: string
          subscription_id?: string | null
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
          subscription_status?: string
          subscription_id?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      lesson_plans: {
        Row: {
          id: string
          user_id: string
          week_start_date: string
          grade_level: string
          status: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          week_start_date: string
          grade_level: string
          status?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          week_start_date?: string
          grade_level?: string
          status?: string
          created_at?: string
          updated_at?: string
        }
      }
      daily_lessons: {
        Row: {
          id: string
          lesson_plan_id: string
          day_of_week: number
          date: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          lesson_plan_id: string
          day_of_week: number
          date: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          lesson_plan_id?: string
          day_of_week?: number
          date?: string
          created_at?: string
          updated_at?: string
        }
      }
      subject_lessons: {
        Row: {
          id: string
          daily_lesson_id: string
          subject: string
          duration_minutes: number
          learning_target: string
          standards: string[]
          mini_lesson: string | null
          guided_practice: string | null
          independent_work: string | null
          materials_needed: string[]
          differentiation_notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          daily_lesson_id: string
          subject: string
          duration_minutes: number
          learning_target: string
          standards: string[]
          mini_lesson?: string | null
          guided_practice?: string | null
          independent_work?: string | null
          materials_needed?: string[]
          differentiation_notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          daily_lesson_id?: string
          subject?: string
          duration_minutes?: number
          learning_target?: string
          standards?: string[]
          mini_lesson?: string | null
          guided_practice?: string | null
          independent_work?: string | null
          materials_needed?: string[]
          differentiation_notes?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      bell_ringers: {
        Row: {
          id: string
          daily_lesson_id: string
          activity_type: string
          title: string
          description: string
          instructions: string | null
          materials_needed: string[]
          duration_minutes: number
          created_at: string
        }
        Insert: {
          id?: string
          daily_lesson_id: string
          activity_type: string
          title: string
          description: string
          instructions?: string | null
          materials_needed?: string[]
          duration_minutes?: number
          created_at?: string
        }
        Update: {
          id?: string
          daily_lesson_id?: string
          activity_type?: string
          title?: string
          description?: string
          instructions?: string | null
          materials_needed?: string[]
          duration_minutes?: number
          created_at?: string
        }
      }
      morning_circle_activities: {
        Row: {
          id: string
          daily_lesson_id: string
          activity_type: string
          title: string
          description: string
          instructions: string | null
          prompts: string[]
          duration_minutes: number
          created_at: string
        }
        Insert: {
          id?: string
          daily_lesson_id: string
          activity_type: string
          title: string
          description: string
          instructions?: string | null
          prompts?: string[]
          duration_minutes?: number
          created_at?: string
        }
        Update: {
          id?: string
          daily_lesson_id?: string
          activity_type?: string
          title?: string
          description?: string
          instructions?: string | null
          prompts?: string[]
          duration_minutes?: number
          created_at?: string
        }
      }
      closing_circle_activities: {
        Row: {
          id: string
          daily_lesson_id: string
          activity_type: string
          title: string
          description: string
          prompts: string[]
          duration_minutes: number
          created_at: string
        }
        Insert: {
          id?: string
          daily_lesson_id: string
          activity_type: string
          title: string
          description: string
          prompts?: string[]
          duration_minutes?: number
          created_at?: string
        }
        Update: {
          id?: string
          daily_lesson_id?: string
          activity_type?: string
          title?: string
          description?: string
          prompts?: string[]
          duration_minutes?: number
          created_at?: string
        }
      }
      printable_resources: {
        Row: {
          id: string
          subject_lesson_id: string
          resource_type: string
          difficulty_level: string
          title: string
          file_path: string | null
          file_url: string | null
          created_at: string
        }
        Insert: {
          i