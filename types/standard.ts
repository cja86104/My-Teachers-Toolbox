export interface Standard {
  id: string;
  state: string;
  grade_level: string;
  subject: string;
  standard_code: string;
  standard_text: string;
  kid_friendly_version: string | null;
  keywords: string[];
  category: string | null;
  related_standards: string[];
  teaching_ideas: string[];
  created_at: string;
}

export type StandardState =
  | "common_core"
  | "virginia_sol"
  | "texas_teks"
  | "california"
  | "florida"
  | "new_york"
  | "pennsylvania"
  | "illinois"
  | "ohio"
  | "georgia"
  | "north_carolina"
  | "michigan";

export type StandardSubject =
  | "reading"
  | "writing"
  | "math"
  | "science"
  | "social_studies";

export interface StandardFilters {
  state?: StandardState;
  grade_level?: string;
  subject?: StandardSubject;
  search?: string;
  category?: string;
}

export interface StandardSearchResult extends Standard {
  relevance_score?: number;
}
