export type GradeLevel = 'K' | '1' | '2' | '3' | '4' | '5';

export type Subject = 'reading' | 'math' | 'science' | 'social_studies' | 'writing';

export type DifficultyLevel = 'below' | 'on_level' | 'above';

export interface WeekPlannerInput {
  gradeLevel: GradeLevel;
  weekStartDate: string;
  subjects: SubjectInput[];
}

export interface SubjectInput {
  subject: Subject;
  durationMinutes: number;
  standards: string[];
  currentUnit?: string;
  focusSkills?: string[];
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
  learningTarget: string;
  standards: string[];
  miniLesson: string;
  guidedPractice: string;
  independentWork: string;
  materialsNeeded: string[];
  differentiationNotes: string;
  printables?: PrintableResource[];
}

export interface BellRingerActivity {
  activityType: 'sel' | 'academic' | 'creative';
  title: string;
  description: string;
  instructions: string;
  materialsNeeded: string[];
  durationMinutes: number;
}

export interface MorningCircleActivity {
  activityType: 'greeting' | 'sharing' | 'game' | 'song';
  title: string;
  description: string;
  instructions: string;
  prompts: string[];
  durationMinutes: number;
}

export interface ClosingCircleActivity {
  activityType: 'reflection' | 'sharing' | 'celebration';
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
}

export interface TransitionActivity {
  fromSubject: string;
  toSubject: string;
  activityType: 'song' | 'chant' | 'movement';
  title: string;
  instructions: string;
}

export interface PrintableResource {
  resourceType: 'worksheet' | 'activity' | 'assessment';
  difficultyLevel: DifficultyLevel;
  title: string;
  content?: string;
  fileUrl?: string;
}