export type GradeLevel = "K" | "1" | "2" | "3" | "4" | "5";

export type Subject =
  | "reading"
  | "math"
  | "science"
  | "social_studies"
  | "writing";

export type DifficultyLevel = "below" | "on_level" | "above";

export interface WeekPlannerInput {
  gradeLevel: GradeLevel;
  weekStartDate: string;
  subjects: SubjectInput[];
  schoolSchedule?: SchoolSchedule;
}

export interface SubjectInput {
  subject: Subject;
  durationMinutes: number;
  standards: string[];
  currentUnit?: string;
  focusSkills?: string[];
}

export interface SchoolSchedule {
  schoolStart: string; // "8:00 AM"
  schoolEnd: string; // "3:00 PM"
  lunchTime?: string;
  lunchDuration?: number;
  recessTime?: string;
  recessDuration?: number;
  specialsTime?: string;
  specialsDuration?: number;
}

export interface DailyPlan {
  dayOfWeek: number;
  date: string;
  bellRinger: BellRingerActivity;
  morningCircle: MorningCircleActivity;
  subjects: SubjectLesson[];
  brainBreaks: BrainBreak[];
  transitions: TransitionActivity[];
  closingCircle: ClosingCircleActivity;
}

export interface SubjectLesson {
  subject: Subject;
  durationMinutes: number;
  startTime?: string;
  learningTarget: string;
  standards: string[];
  miniLesson: string;
  guidedPractice: string;
  independentWork: string;
  materialsNeeded: string[];
  differentiationBelow?: string;
  differentiationOnLevel?: string;
  differentiationAbove?: string;
  fastFinisherActivity?: string;
  teachingTips?: string[];
  estimatedActualTime?: number;
  printables?: PrintableResource[];
}

export interface BellRingerActivity {
  activityType: "sel" | "academic" | "creative";
  title: string;
  description: string;
  instructions: string;
  materialsNeeded: string[];
  durationMinutes: number;
}

export interface MorningCircleActivity {
  activityType: "greeting" | "sharing" | "game" | "song";
  title: string;
  description: string;
  instructions: string;
  prompts: string[];
  durationMinutes: number;
}

export interface ClosingCircleActivity {
  activityType: "reflection" | "sharing" | "celebration";
  title: string;
  description: string;
  prompts: string[];
  durationMinutes: number;
}

export interface BrainBreak {
  timeSlot: string;
  activityName: string;
  description: string;
  durationMinutes: number;
  energyLevel?: "calm" | "moderate" | "high";
}

export interface TransitionActivity {
  fromSubject: string;
  toSubject: string;
  activityType: "song" | "chant" | "movement";
  title: string;
  instructions: string;
  durationMinutes?: number;
}

export interface PrintableResource {
  resourceType: "worksheet" | "activity" | "assessment";
  difficultyLevel: DifficultyLevel;
  title: string;
  content?: string;
  fileUrl?: string;
}

export interface Activity {
  id: string;
  type:
    | "bell_ringer"
    | "brain_break"
    | "transition"
    | "morning_circle"
    | "closing_circle"
    | "filler"
    | "fast_finisher";
  category?: string;
  title: string;
  description: string;
  instructions: string;
  durationMinutes: number;
  gradeLevels: GradeLevel[];
  materialsNeeded: string[];
  setupTime?: string;
  tags: string[];
  energyLevel?: "calm" | "moderate" | "high";
  spaceNeeded?: string;
  public: boolean;
  favoritesCount: number;
  usesCount: number;
  avgRating?: number;
}


// Database model types
export interface LessonPlan {
  id: string
  user_id: string
  grade_level: string
  week_start_date: string
  status?: string | null
  shared_with_team?: boolean | null
  team_id?: string | null
  days?: DailyLesson[]
  daily_lessons?: any[]  // For joined query results
  created_at?: string | null
  updated_at?: string | null
}

export interface DailyLesson {
  id: string
  lesson_plan_id: string
  day_of_week: number
  date: string
  subjects: SubjectLesson[]
  bell_ringer?: BellRingerActivity
  morning_circle?: MorningCircleActivity
  closing_circle?: ClosingCircleActivity
  brain_breaks?: BrainBreak[]
  transitions?: TransitionActivity[]
  notes?: string
  created_at?: string
  updated_at?: string
}

