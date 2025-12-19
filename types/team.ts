export interface Team {
  id: string;
  name: string;
  team_code: string;
  school_name: string | null;
  district_name: string | null;
  grade_level: string;
  created_by: string;
  created_at: string;
}

export interface TeamMember {
  team_id: string;
  user_id: string;
  role: "admin" | "member";
  subject_leads: string[];
  joined_at: string;
  profile?: {
    full_name: string | null;
    email: string;
  };
}

export interface TeamComment {
  id: string;
  lesson_plan_id: string;
  user_id: string;
  comment_text: string;
  created_at: string;
  user?: {
    full_name: string | null;
    email: string;
  };
}

export interface TeamSharedActivity {
  team_id: string;
  activity_id: string;
  shared_by: string;
  shared_at: string;
  activity?: Activity;
  sharer?: {
    full_name: string | null;
  };
}

export interface TeamCalendarEvent {
  id: string;
  team_id: string;
  title: string;
  description: string | null;
  event_date: string;
  event_time: string | null;
  created_by: string;
  created_at: string;
}

import type { Activity } from "./activity";
