export type UserRole = "admin" | "hr" | "user";

export interface User {
  id: string;
  full_name: string;
  email: string;
  role: UserRole | string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface LoginResponse {
  message: string;
  access_token: string;
  token_type: string;
  user: User;
}

export interface Job {
  id: string;
  title: string;
  company: string;
  description: string;
  created_by_id?: string | null;
  created_by_name?: string | null;
  skills?: string[];
  created_at: string;
  updated_at: string;
}

export interface Resume {
  id: string;
  user_id: string;
  original_filename: string;
  candidate_name: string | null;
  stored_filename: string;
  file_path: string;
  file_type: string;
  file_size: number;
  status: string;
  extracted_text: string | null;
  processing_status: string | null;
  parsed_at: string | null;
  uploaded_at: string;
}

export interface MatchResult {
  id: string;
  resume_id: string;
  job_id: string;
  match_score: number;
  matched_skills: string[];
  missing_skills: string[];
  explanation: string | null;
  created_at: string;
  checked_at: string | null;
  candidate_name: string | null;
  resume_filename: string | null;
  job_title: string | null;
  company: string | null;
  checked_by_id: string | null;
  checked_by: string | null;
  checked_by_email: string | null;
}

export interface JobMatchSummary {
  job_id: string;
  job_title: string;
  company: string;
  match_score: number;
  matched_skills: string[];
  missing_skills: string[];
  summary: string | null;
}

export interface BestMatchResponse {
  resume_id: string;
  candidate_name: string | null;
  resume_filename: string | null;
  score_threshold: number;
  best_job: JobMatchSummary;
  qualified_jobs: JobMatchSummary[];
  checked_by: string | null;
  checked_by_id: string | null;
}

export interface CheckerStats {
  user_id: string;
  full_name: string;
  email: string;
  resumes_checked: number;
}

export interface CheckedResumeItem {
  resume_id: string;
  candidate_name: string | null;
  resume_filename: string | null;
  jobs_matched: number;
  best_score: number;
  checked_at: string | null;
  checked_by_id: string | null;
  checked_by: string | null;
  checked_by_email: string | null;
  checked_by_users: {
    user_id: string;
    full_name: string;
    email: string;
  }[];
}

export interface CheckedResumesResponse {
  total_checked: number;
  by_checker: CheckerStats[];
  resumes: CheckedResumeItem[];
}

export interface ChecksResponse {
  my_id: string;
  my_name: string;
  my_count: number;
  people: { user_id: string | null; name: string; count: number }[];
  recent: {
    who: string;
    who_id: string | null;
    candidate: string;
    score: number;
    when: string | null;
  }[];
}

export interface PersonChecksResponse {
  user_id: string;
  name: string;
  email: string | null;
  count: number;
  resumes: {
    resume_id: string;
    job_id: string | null;
    candidate: string;
    score: number;
    best_job: string | null;
    company: string | null;
    when: string | null;
    matched_skills: string[];
    missing_skills: string[];
    explanation: string | null;
  }[];
}

export interface Settings {
  match_score_threshold: number;
}

export interface CareerJobMatchesResponse {
  resume_id: string;
  score_threshold: number;
  qualified_jobs: JobMatchSummary[];
}

export interface CareerSuggestion {
  title: string;
  rationale: string;
  matching_skills: string[];
  skills_to_develop: string[];
}

export interface CareerAdviceResponse {
  resume_id: string;
  career_suggestions: CareerSuggestion[];
}

export interface CareerChatResponse {
  response: string;
}
