export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface ApiError {
  code: string;
  message: string;
  details?: any;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}

export interface GenerateLessonRequest {
  grade_level: string;
  week_start_date: string;
  subjects: string[];
  school_schedule: {
    start_time: string;
    end_time: string;
    lunch_start: string;
    lunch_end: string;
    recess_start: string;
    recess_end: string;
  };
  standards?: string[];
  focus_areas?: string[];
  student_needs?: string;
  curriculum_documents?: string[];
}

export interface GenerateLessonResponse {
  lesson_plan_id: string;
  week_start_date: string;
  grade_level: string;
  usage: {
    input_tokens: number;
    output_tokens: number;
    cache_read_tokens: number;
    cache_creation_tokens: number;
    cost_usd: number;
  };
}

export interface EmergencyScenario {
  scenario: string;
  context?: string;
  grade_level: string;
}

export interface EmergencySolution {
  scenario: string;
  solutions: {
    title: string;
    description: string;
    duration_minutes: number;
    instructions: string[];
    materials_needed: string[];
    tips: string[];
  }[];
}

export interface GenerateEmailRequest {
  template_type: string;
  student_name: string;
  context: string;
  tone?: "friendly" | "professional" | "concerned";
}

export interface GenerateNewsletterRequest {
  week_start_date: string;
  grade_level: string;
  lesson_plan_id?: string;
  custom_sections?: {
    title: string;
    content: string;
  }[];
}

export interface ConferencePrepRequest {
  student_name: string;
  grade_level: string;
  academic_summary: string;
  behavioral_notes?: string;
  work_samples?: string[];
}
