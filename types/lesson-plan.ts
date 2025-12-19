export interface LessonPlan {
  id: string;
  user_id: string;
  team_id: string | null;
  week_start_date: string;
  grade_level: string;
  status: "draft" | "published" | "archived";
  shared_with_team: boolean;
  created_from_team_plan: string | null;
  school_schedule: SchoolSchedule | null;
  created_at: string;
  updated_at: string;
  daily_lessons?: DailyLesson[];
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

export interface DailyLesson {
  id: string;
  lesson_plan_id: string;
  day_of_week: number;
  date: string;
  notes: string | null;
  created_at: string;
  bell_ringer?: BellRinger;
  morning_circle?: MorningCircleActivity;
  subject_lessons?: SubjectLesson[];
  brain_breaks?: BrainBreak[];
  transitions?: TransitionActivity[];
  closing_circle?: ClosingCircleActivity;
}

export interface SubjectLesson {
  id: string;
  daily_lesson_id: string;
  subject: "reading" | "math" | "science" | "social_studies" | "writing";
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
}

export interface BellRinger {
  id: string;
  daily_lesson_id: string;
  activity_type: "sel" | "academic" | "creative";
  title: string;
  description: string;
  instructions: string | null;
  materials_needed: string[];
  duration_minutes: number;
  created_at: string;
}

export interface MorningCircleActivity {
  id: string;
  daily_lesson_id: string;
  activity_type: "greeting" | "sharing" | "game" | "song";
  title: string;
  description: string;
  instructions: string | null;
  prompts: string[];
  duration_minutes: number;
  created_at: string;
}

export interface ClosingCircleActivity {
  id: string;
  daily_lesson_id: string;
  activity_type: "reflection" | "sharing" | "celebration";
  title: string;
  description: string;
  prompts: string[];
  duration_minutes: number;
  created_at: string;
}

export interface BrainBreak {
  id: string;
  daily_lesson_id: string;
  time_slot: string;
  activity_name: string;
  description: string;
  duration_minutes: number;
  energy_level: "calm" | "moderate" | "high";
  created_at: string;
}

export interface TransitionActivity {
  id: string;
  daily_lesson_id: string;
  from_subject: string;
  to_subject: string;
  activity_type: "song" | "chant" | "movement";
  title: string;
  instructions: string | null;
  duration_minutes: number;
  created_at: string;
}

export interface WeekPlanRequest {
  grade_level: string;
  week_start_date: string;
  subjects: string[];
  school_schedule: SchoolSchedule;
  standards?: string[];
  focus_areas?: string[];
  student_needs?: string;
  curriculum_documents?: string[];
}
