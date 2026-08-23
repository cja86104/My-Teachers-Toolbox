export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      activities: {
        Row: {
          activity_type: string
          assessment: string
          created_at: string | null
          differentiation: string
          duration: string
          id: string
          instructions: string
          is_favorite: boolean | null
          materials: string
          subject: string
          title: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          activity_type: string
          assessment: string
          created_at?: string | null
          differentiation: string
          duration: string
          id?: string
          instructions: string
          is_favorite?: boolean | null
          materials: string
          subject: string
          title: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          activity_type?: string
          assessment?: string
          created_at?: string | null
          differentiation?: string
          duration?: string
          id?: string
          instructions?: string
          is_favorite?: boolean | null
          materials?: string
          subject?: string
          title?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      activity_ratings: {
        Row: {
          activity_id: string
          comment: string | null
          created_at: string | null
          id: string
          rating: number
          user_id: string
        }
        Insert: {
          activity_id: string
          comment?: string | null
          created_at?: string | null
          id?: string
          rating: number
          user_id: string
        }
        Update: {
          activity_id?: string
          comment?: string | null
          created_at?: string | null
          id?: string
          rating?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "activity_ratings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      anon_rate_limit_log: {
        Row: {
          created_at: string
          id: number
          ip_hash: string
          route: string
        }
        Insert: {
          created_at?: string
          id?: never
          ip_hash: string
          route: string
        }
        Update: {
          created_at?: string
          id?: never
          ip_hash?: string
          route?: string
        }
        Relationships: []
      }
      api_usage: {
        Row: {
          action: string
          cache_creation_tokens: number | null
          cache_read_tokens: number | null
          cost_usd: number
          created_at: string | null
          id: string
          input_tokens: number
          output_tokens: number
          user_id: string
        }
        Insert: {
          action: string
          cache_creation_tokens?: number | null
          cache_read_tokens?: number | null
          cost_usd: number
          created_at?: string | null
          id?: string
          input_tokens: number
          output_tokens: number
          user_id: string
        }
        Update: {
          action?: string
          cache_creation_tokens?: number | null
          cache_read_tokens?: number | null
          cost_usd?: number
          created_at?: string | null
          id?: string
          input_tokens?: number
          output_tokens?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "api_usage_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      api_usage_logs: {
        Row: {
          cost_estimate: number | null
          created_at: string | null
          feature: string
          id: string
          input_tokens: number | null
          model: string | null
          output_tokens: number | null
          user_id: string | null
        }
        Insert: {
          cost_estimate?: number | null
          created_at?: string | null
          feature: string
          id?: string
          input_tokens?: number | null
          model?: string | null
          output_tokens?: number | null
          user_id?: string | null
        }
        Update: {
          cost_estimate?: number | null
          created_at?: string | null
          feature?: string
          id?: string
          input_tokens?: number | null
          model?: string | null
          output_tokens?: number | null
          user_id?: string | null
        }
        Relationships: []
      }
      automated_reminders: {
        Row: {
          created_at: string | null
          day_of_week: string | null
          description: string
          frequency: string
          id: string
          is_active: boolean | null
          time_of_day: string
          title: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          day_of_week?: string | null
          description: string
          frequency: string
          id?: string
          is_active?: boolean | null
          time_of_day: string
          title: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          day_of_week?: string | null
          description?: string
          frequency?: string
          id?: string
          is_active?: boolean | null
          time_of_day?: string
          title?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      bell_ringers: {
        Row: {
          activity_type: string
          created_at: string | null
          daily_lesson_id: string
          description: string
          duration_minutes: number | null
          id: string
          instructions: string | null
          materials_needed: string[] | null
          title: string
        }
        Insert: {
          activity_type: string
          created_at?: string | null
          daily_lesson_id: string
          description: string
          duration_minutes?: number | null
          id?: string
          instructions?: string | null
          materials_needed?: string[] | null
          title: string
        }
        Update: {
          activity_type?: string
          created_at?: string | null
          daily_lesson_id?: string
          description?: string
          duration_minutes?: number | null
          id?: string
          instructions?: string | null
          materials_needed?: string[] | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "bell_ringers_daily_lesson_id_fkey"
            columns: ["daily_lesson_id"]
            isOneToOne: false
            referencedRelation: "daily_lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      brain_breaks: {
        Row: {
          activity_name: string
          created_at: string | null
          daily_lesson_id: string
          description: string
          duration_minutes: number | null
          id: string
          time_slot: string
        }
        Insert: {
          activity_name: string
          created_at?: string | null
          daily_lesson_id: string
          description: string
          duration_minutes?: number | null
          id?: string
          time_slot: string
        }
        Update: {
          activity_name?: string
          created_at?: string | null
          daily_lesson_id?: string
          description?: string
          duration_minutes?: number | null
          id?: string
          time_slot?: string
        }
        Relationships: [
          {
            foreignKeyName: "brain_breaks_daily_lesson_id_fkey"
            columns: ["daily_lesson_id"]
            isOneToOne: false
            referencedRelation: "daily_lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      class_portals: {
        Row: {
          access_code: string
          created_at: string | null
          grade_level: string
          id: string
          is_active: boolean | null
          name: string
          show_events: boolean | null
          show_homework: boolean | null
          show_newsletters: boolean | null
          theme_color: string | null
          updated_at: string | null
          user_id: string
          welcome_message: string | null
        }
        Insert: {
          access_code: string
          created_at?: string | null
          grade_level: string
          id?: string
          is_active?: boolean | null
          name: string
          show_events?: boolean | null
          show_homework?: boolean | null
          show_newsletters?: boolean | null
          theme_color?: string | null
          updated_at?: string | null
          user_id: string
          welcome_message?: string | null
        }
        Update: {
          access_code?: string
          created_at?: string | null
          grade_level?: string
          id?: string
          is_active?: boolean | null
          name?: string
          show_events?: boolean | null
          show_homework?: boolean | null
          show_newsletters?: boolean | null
          theme_color?: string | null
          updated_at?: string | null
          user_id?: string
          welcome_message?: string | null
        }
        Relationships: []
      }
      classroom_inventory: {
        Row: {
          category: string
          created_at: string | null
          id: string
          item_name: string
          location: string | null
          low_stock_threshold: number
          notes: string | null
          quantity: number
          updated_at: string | null
          user_id: string
        }
        Insert: {
          category: string
          created_at?: string | null
          id?: string
          item_name: string
          location?: string | null
          low_stock_threshold?: number
          notes?: string | null
          quantity?: number
          updated_at?: string | null
          user_id: string
        }
        Update: {
          category?: string
          created_at?: string | null
          id?: string
          item_name?: string
          location?: string | null
          low_stock_threshold?: number
          notes?: string | null
          quantity?: number
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      closing_circle_activities: {
        Row: {
          activity_type: string
          created_at: string | null
          daily_lesson_id: string
          description: string
          duration_minutes: number | null
          id: string
          prompts: string[] | null
          title: string
        }
        Insert: {
          activity_type: string
          created_at?: string | null
          daily_lesson_id: string
          description: string
          duration_minutes?: number | null
          id?: string
          prompts?: string[] | null
          title: string
        }
        Update: {
          activity_type?: string
          created_at?: string | null
          daily_lesson_id?: string
          description?: string
          duration_minutes?: number | null
          id?: string
          prompts?: string[] | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "closing_circle_activities_daily_lesson_id_fkey"
            columns: ["daily_lesson_id"]
            isOneToOne: false
            referencedRelation: "daily_lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      communication_logs: {
        Row: {
          created_at: string | null
          date: string
          follow_up_date: string | null
          follow_up_needed: boolean | null
          id: string
          notes: string | null
          parent_name: string | null
          student_name: string
          subject: string
          type: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          date?: string
          follow_up_date?: string | null
          follow_up_needed?: boolean | null
          id?: string
          notes?: string | null
          parent_name?: string | null
          student_name: string
          subject: string
          type?: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          date?: string
          follow_up_date?: string | null
          follow_up_needed?: boolean | null
          id?: string
          notes?: string | null
          parent_name?: string | null
          student_name?: string
          subject?: string
          type?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      communication_templates: {
        Row: {
          created_at: string | null
          customizable_fields: string[] | null
          id: string
          is_default: boolean | null
          situation: string
          subject_line: string | null
          template_text: string
          tone: string | null
          type: string
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          customizable_fields?: string[] | null
          id?: string
          is_default?: boolean | null
          situation: string
          subject_line?: string | null
          template_text: string
          tone?: string | null
          type?: string
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          customizable_fields?: string[] | null
          id?: string
          is_default?: boolean | null
          situation?: string
          subject_line?: string | null
          template_text?: string
          tone?: string | null
          type?: string
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      coverage_assignments: {
        Row: {
          absent_teacher: string
          covering_teacher: string
          created_at: string | null
          date: string
          id: string
          notes: string | null
          period: string | null
          room: string | null
          time: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          absent_teacher: string
          covering_teacher: string
          created_at?: string | null
          date: string
          id?: string
          notes?: string | null
          period?: string | null
          room?: string | null
          time?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          absent_teacher?: string
          covering_teacher?: string
          created_at?: string | null
          date?: string
          id?: string
          notes?: string | null
          period?: string | null
          room?: string | null
          time?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      coverage_settings: {
        Row: {
          created_at: string | null
          duties: Json | null
          id: string
          schedule: Json | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          duties?: Json | null
          id?: string
          schedule?: Json | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          duties?: Json | null
          id?: string
          schedule?: Json | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      curriculum_documents: {
        Row: {
          description: string | null
          document_type: string
          extracted_text: string | null
          file_name: string
          file_path: string
          file_size: number | null
          file_type: string | null
          file_url: string | null
          grade_level: string | null
          id: string
          subject: string | null
          team_id: string | null
          uploaded_at: string | null
          user_id: string | null
        }
        Insert: {
          description?: string | null
          document_type?: string
          extracted_text?: string | null
          file_name: string
          file_path: string
          file_size?: number | null
          file_type?: string | null
          file_url?: string | null
          grade_level?: string | null
          id?: string
          subject?: string | null
          team_id?: string | null
          uploaded_at?: string | null
          user_id?: string | null
        }
        Update: {
          description?: string | null
          document_type?: string
          extracted_text?: string | null
          file_name?: string
          file_path?: string
          file_size?: number | null
          file_type?: string | null
          file_url?: string | null
          grade_level?: string | null
          id?: string
          subject?: string | null
          team_id?: string | null
          uploaded_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "curriculum_documents_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "curriculum_documents_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      curriculum_maps: {
        Row: {
          created_at: string | null
          description: string | null
          grade_level: string
          id: string
          is_shared: boolean | null
          name: string
          school_year: string
          subject: string
          team_id: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          grade_level: string
          id?: string
          is_shared?: boolean | null
          name: string
          school_year: string
          subject: string
          team_id?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          description?: string | null
          grade_level?: string
          id?: string
          is_shared?: boolean | null
          name?: string
          school_year?: string
          subject?: string
          team_id?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "curriculum_maps_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "grade_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      curriculum_units: {
        Row: {
          color: string | null
          created_at: string | null
          curriculum_id: string
          description: string | null
          end_week: number
          essential_questions: string[] | null
          id: string
          name: string
          resources: string[] | null
          sort_order: number | null
          standards: string[] | null
          start_week: number
        }
        Insert: {
          color?: string | null
          created_at?: string | null
          curriculum_id: string
          description?: string | null
          end_week: number
          essential_questions?: string[] | null
          id?: string
          name: string
          resources?: string[] | null
          sort_order?: number | null
          standards?: string[] | null
          start_week: number
        }
        Update: {
          color?: string | null
          created_at?: string | null
          curriculum_id?: string
          description?: string | null
          end_week?: number
          essential_questions?: string[] | null
          id?: string
          name?: string
          resources?: string[] | null
          sort_order?: number | null
          standards?: string[] | null
          start_week?: number
        }
        Relationships: [
          {
            foreignKeyName: "curriculum_units_curriculum_id_fkey"
            columns: ["curriculum_id"]
            isOneToOne: false
            referencedRelation: "curriculum_maps"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_lessons: {
        Row: {
          closing_routine: string | null
          created_at: string | null
          date: string
          day_of_week: string
          id: string
          lesson_plan_id: string
          morning_routine: string | null
          updated_at: string | null
        }
        Insert: {
          closing_routine?: string | null
          created_at?: string | null
          date: string
          day_of_week: string
          id?: string
          lesson_plan_id: string
          morning_routine?: string | null
          updated_at?: string | null
        }
        Update: {
          closing_routine?: string | null
          created_at?: string | null
          date?: string
          day_of_week?: string
          id?: string
          lesson_plan_id?: string
          morning_routine?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "daily_lessons_lesson_plan_id_fkey"
            columns: ["lesson_plan_id"]
            isOneToOne: false
            referencedRelation: "lesson_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      demo_usage_log: {
        Row: {
          created_at: string
          id: number
          ip_hash: string
          route: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: never
          ip_hash: string
          route: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: never
          ip_hash?: string
          route?: string
          user_id?: string
        }
        Relationships: []
      }
      google_drive_connections: {
        Row: {
          connected_at: string
          google_account_email: string
          granted_scope: string
          key_version: number
          last_used_at: string | null
          refresh_token_auth_tag: string
          refresh_token_ciphertext: string
          refresh_token_iv: string
          updated_at: string
          user_id: string
        }
        Insert: {
          connected_at?: string
          google_account_email: string
          granted_scope: string
          key_version?: number
          last_used_at?: string | null
          refresh_token_auth_tag: string
          refresh_token_ciphertext: string
          refresh_token_iv: string
          updated_at?: string
          user_id: string
        }
        Update: {
          connected_at?: string
          google_account_email?: string
          granted_scope?: string
          key_version?: number
          last_used_at?: string | null
          refresh_token_auth_tag?: string
          refresh_token_ciphertext?: string
          refresh_token_iv?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      grade_team_members: {
        Row: {
          id: string
          joined_at: string | null
          role: string | null
          team_id: string
          user_id: string
        }
        Insert: {
          id?: string
          joined_at?: string | null
          role?: string | null
          team_id: string
          user_id: string
        }
        Update: {
          id?: string
          joined_at?: string | null
          role?: string | null
          team_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "grade_team_members_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "grade_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      grade_teams: {
        Row: {
          created_at: string | null
          created_by: string
          description: string | null
          grade_level: string
          id: string
          name: string
          school_name: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          created_by: string
          description?: string | null
          grade_level: string
          id?: string
          name: string
          school_name?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string
          description?: string | null
          grade_level?: string
          id?: string
          name?: string
          school_name?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      incidents: {
        Row: {
          action_taken: string | null
          created_at: string | null
          date: string
          description: string
          follow_up_needed: boolean | null
          id: string
          incident_type: string
          location: string | null
          parent_contacted: boolean | null
          student_name: string
          time: string
          updated_at: string | null
          user_id: string
          witnesses: string | null
        }
        Insert: {
          action_taken?: string | null
          created_at?: string | null
          date: string
          description: string
          follow_up_needed?: boolean | null
          id?: string
          incident_type: string
          location?: string | null
          parent_contacted?: boolean | null
          student_name: string
          time: string
          updated_at?: string | null
          user_id: string
          witnesses?: string | null
        }
        Update: {
          action_taken?: string | null
          created_at?: string | null
          date?: string
          description?: string
          follow_up_needed?: boolean | null
          id?: string
          incident_type?: string
          location?: string | null
          parent_contacted?: boolean | null
          student_name?: string
          time?: string
          updated_at?: string | null
          user_id?: string
          witnesses?: string | null
        }
        Relationships: []
      }
      lesson_plans: {
        Row: {
          created_at: string | null
          grade_level: string
          id: string
          shared_with_team: boolean | null
          status: string | null
          team_id: string | null
          updated_at: string | null
          user_id: string
          week_start_date: string
        }
        Insert: {
          created_at?: string | null
          grade_level: string
          id?: string
          shared_with_team?: boolean | null
          status?: string | null
          team_id?: string | null
          updated_at?: string | null
          user_id: string
          week_start_date: string
        }
        Update: {
          created_at?: string | null
          grade_level?: string
          id?: string
          shared_with_team?: boolean | null
          status?: string | null
          team_id?: string | null
          updated_at?: string | null
          user_id?: string
          week_start_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_lesson_plans_team"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lesson_plans_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      lesson_templates: {
        Row: {
          created_at: string | null
          description: string | null
          grade_level: string
          id: string
          is_public: boolean | null
          name: string
          subject: string | null
          tags: string[] | null
          team_id: string | null
          template_data: Json
          updated_at: string | null
          user_id: string
          uses_count: number | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          grade_level: string
          id?: string
          is_public?: boolean | null
          name: string
          subject?: string | null
          tags?: string[] | null
          team_id?: string | null
          template_data?: Json
          updated_at?: string | null
          user_id: string
          uses_count?: number | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          grade_level?: string
          id?: string
          is_public?: boolean | null
          name?: string
          subject?: string | null
          tags?: string[] | null
          team_id?: string | null
          template_data?: Json
          updated_at?: string | null
          user_id?: string
          uses_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "lesson_templates_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "grade_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      morning_circle_activities: {
        Row: {
          activity_type: string
          created_at: string | null
          daily_lesson_id: string
          description: string
          duration_minutes: number | null
          id: string
          instructions: string | null
          prompts: string[] | null
          title: string
        }
        Insert: {
          activity_type: string
          created_at?: string | null
          daily_lesson_id: string
          description: string
          duration_minutes?: number | null
          id?: string
          instructions?: string | null
          prompts?: string[] | null
          title: string
        }
        Update: {
          activity_type?: string
          created_at?: string | null
          daily_lesson_id?: string
          description?: string
          duration_minutes?: number | null
          id?: string
          instructions?: string | null
          prompts?: string[] | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "morning_circle_activities_daily_lesson_id_fkey"
            columns: ["daily_lesson_id"]
            isOneToOne: false
            referencedRelation: "daily_lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string | null
          id: string
          link: string | null
          message: string
          metadata: Json | null
          read: boolean | null
          read_at: string | null
          title: string
          type: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          link?: string | null
          message: string
          metadata?: Json | null
          read?: boolean | null
          read_at?: string | null
          title: string
          type: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          link?: string | null
          message?: string
          metadata?: Json | null
          read?: boolean | null
          read_at?: string | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      parent_contacts: {
        Row: {
          contact_date: string
          contact_type: string
          created_at: string | null
          follow_up_needed: boolean | null
          id: string
          outcome: string | null
          parent_name: string
          reason: string
          student_name: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          contact_date: string
          contact_type: string
          created_at?: string | null
          follow_up_needed?: boolean | null
          id?: string
          outcome?: string | null
          parent_name: string
          reason: string
          student_name: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          contact_date?: string
          contact_type?: string
          created_at?: string | null
          follow_up_needed?: boolean | null
          id?: string
          outcome?: string | null
          parent_name?: string
          reason?: string
          student_name?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      portal_posts: {
        Row: {
          content: string
          created_at: string | null
          due_date: string | null
          event_date: string | null
          id: string
          is_pinned: boolean | null
          is_published: boolean | null
          portal_id: string
          post_type: string
          title: string
          updated_at: string | null
        }
        Insert: {
          content: string
          created_at?: string | null
          due_date?: string | null
          event_date?: string | null
          id?: string
          is_pinned?: boolean | null
          is_published?: boolean | null
          portal_id: string
          post_type: string
          title: string
          updated_at?: string | null
        }
        Update: {
          content?: string
          created_at?: string | null
          due_date?: string | null
          event_date?: string | null
          id?: string
          is_pinned?: boolean | null
          is_published?: boolean | null
          portal_id?: string
          post_type?: string
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "portal_posts_portal_id_fkey"
            columns: ["portal_id"]
            isOneToOne: false
            referencedRelation: "class_portals"
            referencedColumns: ["id"]
          },
        ]
      }
      printable_resources: {
        Row: {
          created_at: string | null
          difficulty_level: string
          file_path: string | null
          file_url: string | null
          id: string
          resource_type: string
          subject_lesson_id: string
          title: string
        }
        Insert: {
          created_at?: string | null
          difficulty_level: string
          file_path?: string | null
          file_url?: string | null
          id?: string
          resource_type: string
          subject_lesson_id: string
          title: string
        }
        Update: {
          created_at?: string | null
          difficulty_level?: string
          file_path?: string | null
          file_url?: string | null
          id?: string
          resource_type?: string
          subject_lesson_id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "printable_resources_subject_lesson_id_fkey"
            columns: ["subject_lesson_id"]
            isOneToOne: false
            referencedRelation: "subject_lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      professional_goals: {
        Row: {
          category: string | null
          created_at: string | null
          description: string | null
          id: string
          progress_notes: Json | null
          status: string | null
          target_date: string | null
          title: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          category?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          progress_notes?: Json | null
          status?: string | null
          target_date?: string | null
          title: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          category?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          progress_notes?: Json | null
          status?: string | null
          target_date?: string | null
          title?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string | null
          district_name: string | null
          email: string
          full_name: string | null
          grade_level: string | null
          id: string
          onboarding_completed: boolean
          payment_failed_at: string | null
          preferences: Json
          school_name: string | null
          state: string | null
          stripe_customer_id: string | null
          subscription_id: string | null
          subscription_period_end: string | null
          subscription_status: string | null
          subscription_tier: string | null
          terms_accepted_at: string | null
          trial_ends_at: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          district_name?: string | null
          email: string
          full_name?: string | null
          grade_level?: string | null
          id: string
          onboarding_completed?: boolean
          payment_failed_at?: string | null
          preferences?: Json
          school_name?: string | null
          state?: string | null
          stripe_customer_id?: string | null
          subscription_id?: string | null
          subscription_period_end?: string | null
          subscription_status?: string | null
          subscription_tier?: string | null
          terms_accepted_at?: string | null
          trial_ends_at?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          district_name?: string | null
          email?: string
          full_name?: string | null
          grade_level?: string | null
          id?: string
          onboarding_completed?: boolean
          payment_failed_at?: string | null
          preferences?: Json
          school_name?: string | null
          state?: string | null
          stripe_customer_id?: string | null
          subscription_id?: string | null
          subscription_period_end?: string | null
          subscription_status?: string | null
          subscription_tier?: string | null
          terms_accepted_at?: string | null
          trial_ends_at?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      question_cache: {
        Row: {
          answers: string[]
          avg_correct_rate: number | null
          category: string
          correct_index: number
          created_at: string
          difficulty: number
          explanation: string | null
          hash: string
          id: string
          question_text: string
          sub_category: string
          times_served: number | null
          updated_at: string
        }
        Insert: {
          answers: string[]
          avg_correct_rate?: number | null
          category: string
          correct_index: number
          created_at?: string
          difficulty: number
          explanation?: string | null
          hash: string
          id?: string
          question_text: string
          sub_category: string
          times_served?: number | null
          updated_at?: string
        }
        Update: {
          answers?: string[]
          avg_correct_rate?: number | null
          category?: string
          correct_index?: number
          created_at?: string
          difficulty?: number
          explanation?: string | null
          hash?: string
          id?: string
          question_text?: string
          sub_category?: string
          times_served?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      rate_limit_log: {
        Row: {
          created_at: string
          id: number
          route: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: never
          route: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: never
          route?: string
          user_id?: string
        }
        Relationships: []
      }
      rate_limits: {
        Row: {
          created_at: string
          id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      resource_comments: {
        Row: {
          comment: string
          created_at: string | null
          edited_at: string | null
          id: string
          mentions: string[] | null
          parent_comment_id: string | null
          resource_id: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          comment: string
          created_at?: string | null
          edited_at?: string | null
          id?: string
          mentions?: string[] | null
          parent_comment_id?: string | null
          resource_id: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          comment?: string
          created_at?: string | null
          edited_at?: string | null
          id?: string
          mentions?: string[] | null
          parent_comment_id?: string | null
          resource_id?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "resource_comments_parent_comment_id_fkey"
            columns: ["parent_comment_id"]
            isOneToOne: false
            referencedRelation: "resource_comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resource_comments_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "shared_resources"
            referencedColumns: ["id"]
          },
        ]
      }
      resource_versions: {
        Row: {
          change_description: string | null
          content: Json
          created_at: string | null
          id: string
          resource_id: string
          updated_by: string
          version_number: number
        }
        Insert: {
          change_description?: string | null
          content: Json
          created_at?: string | null
          id?: string
          resource_id: string
          updated_by: string
          version_number: number
        }
        Update: {
          change_description?: string | null
          content?: Json
          created_at?: string | null
          id?: string
          resource_id?: string
          updated_by?: string
          version_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "resource_versions_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "shared_resources"
            referencedColumns: ["id"]
          },
        ]
      }
      safety_settings: {
        Row: {
          allergy_students: Json | null
          created_at: string | null
          emergency_procedures: Json | null
          id: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          allergy_students?: Json | null
          created_at?: string | null
          emergency_procedures?: Json | null
          id?: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          allergy_students?: Json | null
          created_at?: string | null
          emergency_procedures?: Json | null
          id?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      schedule_changes: {
        Row: {
          change_type: string
          created_at: string | null
          date: string
          id: string
          location: string | null
          new_activity: string | null
          notes: string | null
          original_activity: string
          time: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          change_type: string
          created_at?: string | null
          date: string
          id?: string
          location?: string | null
          new_activity?: string | null
          notes?: string | null
          original_activity: string
          time?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          change_type?: string
          created_at?: string | null
          date?: string
          id?: string
          location?: string | null
          new_activity?: string | null
          notes?: string | null
          original_activity?: string
          time?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      shared_resources: {
        Row: {
          content: Json
          created_at: string | null
          description: string | null
          files: Json | null
          id: string
          resource_type: string
          shared_by: string
          standards: string | null
          subject: string | null
          team_id: string
          title: string
          updated_at: string | null
        }
        Insert: {
          content: Json
          created_at?: string | null
          description?: string | null
          files?: Json | null
          id?: string
          resource_type: string
          shared_by: string
          standards?: string | null
          subject?: string | null
          team_id: string
          title: string
          updated_at?: string | null
        }
        Update: {
          content?: Json
          created_at?: string | null
          description?: string | null
          files?: Json | null
          id?: string
          resource_type?: string
          shared_by?: string
          standards?: string | null
          subject?: string | null
          team_id?: string
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "shared_resources_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "grade_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      standards_library: {
        Row: {
          category: string | null
          created_at: string | null
          grade_level: string
          id: string
          standard_code: string
          standard_text: string
          subject: string
        }
        Insert: {
          category?: string | null
          created_at?: string | null
          grade_level: string
          id?: string
          standard_code: string
          standard_text: string
          subject: string
        }
        Update: {
          category?: string | null
          created_at?: string | null
          grade_level?: string
          id?: string
          standard_code?: string
          standard_text?: string
          subject?: string
        }
        Relationships: []
      }
      stripe_webhook_events: {
        Row: {
          created_at: string | null
          error: string | null
          event_type: string
          id: string
          payload: Json
          processed: boolean | null
          stripe_event_id: string
        }
        Insert: {
          created_at?: string | null
          error?: string | null
          event_type: string
          id?: string
          payload: Json
          processed?: boolean | null
          stripe_event_id: string
        }
        Update: {
          created_at?: string | null
          error?: string | null
          event_type?: string
          id?: string
          payload?: Json
          processed?: boolean | null
          stripe_event_id?: string
        }
        Relationships: []
      }
      student_action_items: {
        Row: {
          assigned_to: string | null
          completed_at: string | null
          created_at: string | null
          created_by: string
          description: string | null
          due_date: string | null
          id: string
          status: string | null
          student_id: string
          title: string
          updated_at: string | null
        }
        Insert: {
          assigned_to?: string | null
          completed_at?: string | null
          created_at?: string | null
          created_by: string
          description?: string | null
          due_date?: string | null
          id?: string
          status?: string | null
          student_id: string
          title: string
          updated_at?: string | null
        }
        Update: {
          assigned_to?: string | null
          completed_at?: string | null
          created_at?: string | null
          created_by?: string
          description?: string | null
          due_date?: string | null
          id?: string
          status?: string | null
          student_id?: string
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "student_action_items_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      student_actions: {
        Row: {
          assigned_to: string | null
          completed_at: string | null
          created_at: string | null
          created_by: string | null
          description: string | null
          due_date: string | null
          id: string
          priority: string | null
          status: string | null
          student_id: string | null
          title: string
        }
        Insert: {
          assigned_to?: string | null
          completed_at?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          priority?: string | null
          status?: string | null
          student_id?: string | null
          title: string
        }
        Update: {
          assigned_to?: string | null
          completed_at?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          priority?: string | null
          status?: string | null
          student_id?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_actions_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      student_communications: {
        Row: {
          communication_date: string
          communication_type: string | null
          content: string
          created_at: string | null
          id: string
          logged_by: string | null
          participants: string[] | null
          student_id: string
          subject: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          communication_date: string
          communication_type?: string | null
          content: string
          created_at?: string | null
          id?: string
          logged_by?: string | null
          participants?: string[] | null
          student_id: string
          subject?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          communication_date?: string
          communication_type?: string | null
          content?: string
          created_at?: string | null
          id?: string
          logged_by?: string | null
          participants?: string[] | null
          student_id?: string
          subject?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_communications_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      student_data_snapshots: {
        Row: {
          created_at: string | null
          data: Json | null
          data_type: string
          description: string | null
          file_url: string | null
          id: string
          recorded_date: string | null
          student_id: string
          title: string
          uploaded_by: string
        }
        Insert: {
          created_at?: string | null
          data?: Json | null
          data_type: string
          description?: string | null
          file_url?: string | null
          id?: string
          recorded_date?: string | null
          student_id: string
          title: string
          uploaded_by: string
        }
        Update: {
          created_at?: string | null
          data?: Json | null
          data_type?: string
          description?: string | null
          file_url?: string | null
          id?: string
          recorded_date?: string | null
          student_id?: string
          title?: string
          uploaded_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_data_snapshots_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      student_goals: {
        Row: {
          created_at: string | null
          created_by: string
          description: string | null
          goal_type: string
          id: string
          progress_notes: Json | null
          status: string | null
          student_id: string
          target_date: string | null
          title: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          created_by: string
          description?: string | null
          goal_type: string
          id?: string
          progress_notes?: Json | null
          status?: string | null
          student_id: string
          target_date?: string | null
          title: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string
          description?: string | null
          goal_type?: string
          id?: string
          progress_notes?: Json | null
          status?: string | null
          student_id?: string
          target_date?: string | null
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "student_goals_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      student_notes: {
        Row: {
          content: string
          created_at: string | null
          id: string
          note_type: string | null
          student_id: string
          updated_at: string | null
          user_id: string
          visibility: string | null
        }
        Insert: {
          content: string
          created_at?: string | null
          id?: string
          note_type?: string | null
          student_id: string
          updated_at?: string | null
          user_id: string
          visibility?: string | null
        }
        Update: {
          content?: string
          created_at?: string | null
          id?: string
          note_type?: string | null
          student_id?: string
          updated_at?: string | null
          user_id?: string
          visibility?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "student_notes_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      student_team_members: {
        Row: {
          added_at: string | null
          added_by: string
          id: string
          role: string | null
          specialty: string | null
          student_id: string
          user_id: string
        }
        Insert: {
          added_at?: string | null
          added_by: string
          id?: string
          role?: string | null
          specialty?: string | null
          student_id: string
          user_id: string
        }
        Update: {
          added_at?: string | null
          added_by?: string
          id?: string
          role?: string | null
          specialty?: string | null
          student_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_team_members_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      students: {
        Row: {
          created_at: string | null
          created_by: string
          first_name: string
          grade_level: string | null
          id: string
          last_name: string
          photo_url: string | null
          student_id: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          created_by: string
          first_name: string
          grade_level?: string | null
          id?: string
          last_name: string
          photo_url?: string | null
          student_id?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string
          first_name?: string
          grade_level?: string | null
          id?: string
          last_name?: string
          photo_url?: string | null
          student_id?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      sub_feedback: {
        Row: {
          completed_work: string | null
          created_at: string | null
          date: string
          id: string
          issues: string | null
          overall_behavior: string
          positive_notes: string | null
          sub_name: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          completed_work?: string | null
          created_at?: string | null
          date: string
          id?: string
          issues?: string | null
          overall_behavior: string
          positive_notes?: string | null
          sub_name: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          completed_work?: string | null
          created_at?: string | null
          date?: string
          id?: string
          issues?: string | null
          overall_behavior?: string
          positive_notes?: string | null
          sub_name?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      sub_readiness_settings: {
        Row: {
          activities: Json | null
          created_at: string | null
          id: string
          procedures: Json | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          activities?: Json | null
          created_at?: string | null
          id?: string
          procedures?: Json | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          activities?: Json | null
          created_at?: string | null
          id?: string
          procedures?: Json | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      subject_lessons: {
        Row: {
          assessment: string | null
          created_at: string | null
          daily_lesson_id: string
          differentiation: Json | null
          duration_minutes: number
          homework: string | null
          id: string
          lesson_flow: Json | null
          materials: Json | null
          notes: string | null
          objectives: Json | null
          standards: string[] | null
          subject: string
          updated_at: string | null
        }
        Insert: {
          assessment?: string | null
          created_at?: string | null
          daily_lesson_id: string
          differentiation?: Json | null
          duration_minutes: number
          homework?: string | null
          id?: string
          lesson_flow?: Json | null
          materials?: Json | null
          notes?: string | null
          objectives?: Json | null
          standards?: string[] | null
          subject: string
          updated_at?: string | null
        }
        Update: {
          assessment?: string | null
          created_at?: string | null
          daily_lesson_id?: string
          differentiation?: Json | null
          duration_minutes?: number
          homework?: string | null
          id?: string
          lesson_flow?: Json | null
          materials?: Json | null
          notes?: string | null
          objectives?: Json | null
          standards?: string[] | null
          subject?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "subject_lessons_daily_lesson_id_fkey"
            columns: ["daily_lesson_id"]
            isOneToOne: false
            referencedRelation: "daily_lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      subscription_history: {
        Row: {
          amount_cents: number
          created_at: string | null
          currency: string | null
          id: string
          period_end: string | null
          period_start: string | null
          status: string
          stripe_invoice_id: string | null
          stripe_subscription_id: string | null
          tier: string
          user_id: string
        }
        Insert: {
          amount_cents: number
          created_at?: string | null
          currency?: string | null
          id?: string
          period_end?: string | null
          period_start?: string | null
          status: string
          stripe_invoice_id?: string | null
          stripe_subscription_id?: string | null
          tier: string
          user_id: string
        }
        Update: {
          amount_cents?: number
          created_at?: string | null
          currency?: string | null
          id?: string
          period_end?: string | null
          period_start?: string | null
          status?: string
          stripe_invoice_id?: string | null
          stripe_subscription_id?: string | null
          tier?: string
          user_id?: string
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          billing_interval: string | null
          cancel_at_period_end: boolean | null
          created_at: string | null
          current_period_end: string | null
          current_period_start: string | null
          id: string
          plan_type: string | null
          status: string | null
          stripe_customer_id: string | null
          stripe_price_id: string | null
          stripe_subscription_id: string | null
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          billing_interval?: string | null
          cancel_at_period_end?: boolean | null
          created_at?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          id?: string
          plan_type?: string | null
          status?: string | null
          stripe_customer_id?: string | null
          stripe_price_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          billing_interval?: string | null
          cancel_at_period_end?: boolean | null
          created_at?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          id?: string
          plan_type?: string | null
          status?: string | null
          stripe_customer_id?: string | null
          stripe_price_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      teacher_goals: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          status: string | null
          target_date: string | null
          title: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          status?: string | null
          target_date?: string | null
          title: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          status?: string | null
          target_date?: string | null
          title?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      teacher_preferences: {
        Row: {
          available_materials: string[] | null
          class_size: number | null
          classroom_setup: string | null
          created_at: string | null
          id: string
          preferred_activities: string[] | null
          special_considerations: string | null
          teaching_style: string | null
          tech_comfort_level: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          available_materials?: string[] | null
          class_size?: number | null
          classroom_setup?: string | null
          created_at?: string | null
          id?: string
          preferred_activities?: string[] | null
          special_considerations?: string | null
          teaching_style?: string | null
          tech_comfort_level?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          available_materials?: string[] | null
          class_size?: number | null
          classroom_setup?: string | null
          created_at?: string | null
          id?: string
          preferred_activities?: string[] | null
          special_considerations?: string | null
          teaching_style?: string | null
          tech_comfort_level?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "teacher_preferences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      teacher_reflections: {
        Row: {
          challenges: string | null
          class_name: string | null
          created_at: string | null
          embedding: string | null
          follow_up_questions: Json | null
          goal_id: string | null
          id: string
          mood: string | null
          next_steps: string | null
          raw_transcript: string
          subject: string | null
          summary: string | null
          tags: string[] | null
          user_id: string
          wins: string | null
        }
        Insert: {
          challenges?: string | null
          class_name?: string | null
          created_at?: string | null
          embedding?: string | null
          follow_up_questions?: Json | null
          goal_id?: string | null
          id?: string
          mood?: string | null
          next_steps?: string | null
          raw_transcript: string
          subject?: string | null
          summary?: string | null
          tags?: string[] | null
          user_id: string
          wins?: string | null
        }
        Update: {
          challenges?: string | null
          class_name?: string | null
          created_at?: string | null
          embedding?: string | null
          follow_up_questions?: Json | null
          goal_id?: string | null
          id?: string
          mood?: string | null
          next_steps?: string | null
          raw_transcript?: string
          subject?: string | null
          summary?: string | null
          tags?: string[] | null
          user_id?: string
          wins?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "teacher_reflections_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "teacher_goals"
            referencedColumns: ["id"]
          },
        ]
      }
      team_activity: {
        Row: {
          activity_data: Json | null
          activity_type: string
          created_at: string | null
          id: string
          student_id: string | null
          team_id: string | null
          user_id: string
        }
        Insert: {
          activity_data?: Json | null
          activity_type: string
          created_at?: string | null
          id?: string
          student_id?: string | null
          team_id?: string | null
          user_id: string
        }
        Update: {
          activity_data?: Json | null
          activity_type?: string
          created_at?: string | null
          id?: string
          student_id?: string | null
          team_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_activity_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "team_activity_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "grade_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      team_comments: {
        Row: {
          comment_text: string
          created_at: string | null
          id: string
          lesson_plan_id: string
          user_id: string
        }
        Insert: {
          comment_text: string
          created_at?: string | null
          id?: string
          lesson_plan_id: string
          user_id: string
        }
        Update: {
          comment_text?: string
          created_at?: string | null
          id?: string
          lesson_plan_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_comments_lesson_plan_id_fkey"
            columns: ["lesson_plan_id"]
            isOneToOne: false
            referencedRelation: "lesson_plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "team_comments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      team_members: {
        Row: {
          joined_at: string | null
          role: string | null
          subject_leads: string[] | null
          team_id: string
          user_id: string
        }
        Insert: {
          joined_at?: string | null
          role?: string | null
          subject_leads?: string[] | null
          team_id: string
          user_id: string
        }
        Update: {
          joined_at?: string | null
          role?: string | null
          subject_leads?: string[] | null
          team_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_members_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "team_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      team_notifications: {
        Row: {
          content: string | null
          created_at: string | null
          id: string
          link: string | null
          notification_type: string
          read: boolean | null
          title: string
          user_id: string
        }
        Insert: {
          content?: string | null
          created_at?: string | null
          id?: string
          link?: string | null
          notification_type: string
          read?: boolean | null
          title: string
          user_id: string
        }
        Update: {
          content?: string | null
          created_at?: string | null
          id?: string
          link?: string | null
          notification_type?: string
          read?: boolean | null
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      team_shared_activities: {
        Row: {
          activity_id: string
          shared_at: string | null
          shared_by: string | null
          team_id: string
        }
        Insert: {
          activity_id: string
          shared_at?: string | null
          shared_by?: string | null
          team_id: string
        }
        Update: {
          activity_id?: string
          shared_at?: string | null
          shared_by?: string | null
          team_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_shared_activities_shared_by_fkey"
            columns: ["shared_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "team_shared_activities_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      teams: {
        Row: {
          created_at: string | null
          created_by: string | null
          district_name: string | null
          grade_level: string
          id: string
          name: string
          school_name: string | null
          team_code: string
        }
        Insert: {
          created_at?: string | null
          created_by?: string | null
          district_name?: string | null
          grade_level: string
          id?: string
          name: string
          school_name?: string | null
          team_code: string
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          district_name?: string | null
          grade_level?: string
          id?: string
          name?: string
          school_name?: string | null
          team_code?: string
        }
        Relationships: [
          {
            foreignKeyName: "teams_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      transition_activities: {
        Row: {
          activity_type: string
          created_at: string | null
          daily_lesson_id: string
          from_subject: string
          id: string
          instructions: string | null
          title: string
          to_subject: string
        }
        Insert: {
          activity_type: string
          created_at?: string | null
          daily_lesson_id: string
          from_subject: string
          id?: string
          instructions?: string | null
          title: string
          to_subject: string
        }
        Update: {
          activity_type?: string
          created_at?: string | null
          daily_lesson_id?: string
          from_subject?: string
          id?: string
          instructions?: string | null
          title?: string
          to_subject?: string
        }
        Relationships: [
          {
            foreignKeyName: "transition_activities_daily_lesson_id_fkey"
            columns: ["daily_lesson_id"]
            isOneToOne: false
            referencedRelation: "daily_lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      usage_tracking: {
        Row: {
          action_type: string
          created_at: string | null
          id: string
          metadata: Json | null
          user_id: string
        }
        Insert: {
          action_type: string
          created_at?: string | null
          id?: string
          metadata?: Json | null
          user_id: string
        }
        Update: {
          action_type?: string
          created_at?: string | null
          id?: string
          metadata?: Json | null
          user_id?: string
        }
        Relationships: []
      }
      user_favorites: {
        Row: {
          activity_id: string
          created_at: string | null
          user_id: string
        }
        Insert: {
          activity_id: string
          created_at?: string | null
          user_id: string
        }
        Update: {
          activity_id?: string
          created_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_favorites_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      check_anon_rate_limit: {
        Args: {
          p_daily_limit: number
          p_ip_hash: string
          p_limit: number
          p_route: string
          p_window_seconds: number
        }
        Returns: string
      }
      check_demo_usage: {
        Args: {
          p_ip_hash: string
          p_ip_limit: number
          p_ip_window_seconds: number
          p_route: string
          p_weekly_limit: number
        }
        Returns: string
      }
      check_rate_limit:
        | {
            Args: { p_max_requests?: number; p_window_seconds?: number }
            Returns: boolean
          }
        | {
            Args: { p_limit: number; p_route: string; p_window_seconds: number }
            Returns: boolean
          }
      cleanup_unused_questions: { Args: never; Returns: number }
      extract_mentions: {
        Args: { comment_text: string; team_id_param: string }
        Returns: string[]
      }
      generate_portal_code: { Args: never; Returns: string }
      get_accessible_student_ids: {
        Args: { p_user_id: string }
        Returns: string[]
      }
      get_monthly_usage_summary: {
        Args: { p_user_id: string }
        Returns: {
          month: string
          total_cost: number
          total_generations: number
          total_tokens: number
        }[]
      }
      get_reflection_stats: {
        Args: { p_days?: number; p_user_id: string }
        Returns: {
          avg_reflections_per_week: number
          most_common_mood: string
          most_common_tags: string[]
          recent_subjects: string[]
          total_reflections: number
        }[]
      }
      is_student_creator: {
        Args: { p_student_id: string; p_user_id: string }
        Returns: boolean
      }
      is_student_lead_or_admin: {
        Args: { p_student_id: string; p_user_id: string }
        Returns: boolean
      }
      is_student_team_member: {
        Args: { p_student_id: string; p_user_id: string }
        Returns: boolean
      }
      is_team_member: { Args: { team_uuid: string }; Returns: boolean }
      match_reflections: {
        Args: {
          match_count?: number
          match_threshold?: number
          match_user_id: string
          query_embedding: string
        }
        Returns: {
          challenges: string
          class_name: string
          created_at: string
          id: string
          mood: string
          next_steps: string
          raw_transcript: string
          similarity: number
          subject: string
          summary: string
          tags: string[]
          user_id: string
          wins: string
        }[]
      }
      search_reflections: {
        Args: { p_limit?: number; p_query_embedding: string; p_user_id: string }
        Returns: {
          challenges: string[]
          created_at: string
          id: string
          similarity: number
          summary: string
          tags: string[]
          wins: string[]
        }[]
      }
      update_question_stats: {
        Args: { p_hash: string; p_was_correct: boolean }
        Returns: undefined
      }
    }
    Enums: {
      team_scope: "PRIVATE" | "STUDENT_TEAM" | "GRADE_TEAM"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      team_scope: ["PRIVATE", "STUDENT_TEAM", "GRADE_TEAM"],
    },
  },
} as const
