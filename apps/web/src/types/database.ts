export type Json = string | number | boolean | null | { [key: string]: Json } | Json[];

export type WorkAuthorization = 'citizen' | 'permanent_resident' | 'visa_h1b' | 'visa_other' | 'needs_sponsorship';
export type RemotePreference = 'remote_only' | 'hybrid_ok' | 'onsite_ok' | 'any';
export type RemoteType = 'remote' | 'hybrid' | 'onsite' | 'unknown';
export type JobStatus = 'saved' | 'interested' | 'drafting' | 'ready' | 'applied' | 'interviewing' | 'rejected' | 'offer' | 'withdrawn';
export type ApplicationStatus = 'drafting' | 'ready' | 'applied' | 'interviewing' | 'rejected' | 'offer' | 'withdrawn';
export type SkillCategory = 'language' | 'framework' | 'tool' | 'platform' | 'methodology' | 'soft_skill' | 'other';
export type SkillProficiency = 'beginner' | 'intermediate' | 'advanced' | 'expert';
export type QuestionType = 'common' | 'behavioral' | 'custom' | 'demographic';
export type AnswerCategory = 'behavioral' | 'technical' | 'motivation' | 'background' | 'custom';
export type ResumeVersionStatus = 'draft' | 'approved' | 'used';

export interface Profile {
  id: string;
  full_name: string | null;
  preferred_name: string | null;
  email: string;
  phone: string | null;
  location: string | null;
  city: string | null;
  state: string | null;
  country: string;
  linkedin_url: string | null;
  github_url: string | null;
  portfolio_url: string | null;
  work_authorization: WorkAuthorization | null;
  requires_sponsorship: boolean;
  preferred_salary_min: number | null;
  preferred_salary_max: number | null;
  remote_preference: RemotePreference;
  bio: string | null;
  created_at: string;
  updated_at: string;
}

export interface Education {
  id: string;
  profile_id: string;
  institution: string;
  degree: string | null;
  field_of_study: string | null;
  start_date: string | null;
  end_date: string | null;
  is_current: boolean;
  gpa: string | null;
  description: string | null;
  sort_order: number;
  created_at: string;
}

export interface WorkExperience {
  id: string;
  profile_id: string;
  company: string;
  title: string;
  location: string | null;
  start_date: string;
  end_date: string | null;
  is_current: boolean;
  description: string | null;
  bullets: string[] | null;
  sort_order: number;
  created_at: string;
}

export interface Skill {
  id: string;
  profile_id: string;
  name: string;
  category: SkillCategory | null;
  proficiency: SkillProficiency | null;
  years_of_experience: number | null;
  created_at: string;
}

export interface Project {
  id: string;
  profile_id: string;
  name: string;
  description: string | null;
  url: string | null;
  start_date: string | null;
  end_date: string | null;
  technologies: string[] | null;
  bullets: string[] | null;
  sort_order: number;
  created_at: string;
}

export interface Resume {
  id: string;
  user_id: string;
  name: string;
  file_path: string;
  original_filename: string | null;
  file_size: number | null;
  mime_type: string | null;
  parsed_text: string | null;
  parsed_profile: Json | null;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

export interface ResumeVersion {
  id: string;
  resume_id: string;
  job_id: string | null;
  name: string | null;
  tailored_content: Json | null;
  status: ResumeVersionStatus;
  created_at: string;
}

export interface Company {
  id: string;
  name: string;
  domain: string | null;
  logo_url: string | null;
  industry: string | null;
  size: string | null;
  created_at: string;
}

export interface Job {
  id: string;
  user_id: string;
  company_id: string | null;
  company_name: string | null;
  title: string;
  location: string | null;
  remote_type: RemoteType;
  salary_min: number | null;
  salary_max: number | null;
  salary_currency: string;
  description: string | null;
  requirements: string | null;
  raw_text: string | null;
  application_url: string | null;
  source_url: string;
  source: string;
  ats_type: string | null;
  status: JobStatus;
  fit_score: number | null;
  fit_analysis: FitAnalysis | null;
  date_posted: string | null;
  deadline: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface FitAnalysis {
  score: number;
  strong_matches: string[];
  missing_requirements: string[];
  suggested_emphasis: string[];
  questions_before_applying: string[];
  summary: string;
}

export interface Application {
  id: string;
  user_id: string;
  job_id: string;
  resume_id: string | null;
  resume_version_id: string | null;
  cover_letter: string | null;
  status: ApplicationStatus;
  date_applied: string | null;
  follow_up_date: string | null;
  contact_name: string | null;
  contact_email: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface ApplicationAnswer {
  id: string;
  application_id: string;
  question: string;
  answer: string;
  question_type: QuestionType;
  ai_generated: boolean;
  user_edited: boolean;
  created_at: string;
  updated_at: string;
}

export interface AnswerBankEntry {
  id: string;
  user_id: string;
  question: string;
  answer: string;
  category: AnswerCategory;
  tags: string[] | null;
  use_count: number;
  created_at: string;
  updated_at: string;
}

export interface UserPreferences {
  id: string;
  autofill_enabled: boolean;
  autofill_eeo_enabled: boolean;
  default_resume_id: string | null;
  notification_follow_ups: boolean;
  created_at: string;
  updated_at: string;
}

export interface ParsedProfile {
  full_name?: string;
  email?: string;
  phone?: string;
  location?: string;
  linkedin_url?: string;
  github_url?: string;
  portfolio_url?: string;
  bio?: string;
  work_experience?: Array<{
    company: string;
    title: string;
    location?: string;
    start_date?: string;
    end_date?: string;
    is_current?: boolean;
    bullets?: string[];
  }>;
  education?: Array<{
    institution: string;
    degree?: string;
    field_of_study?: string;
    start_date?: string;
    end_date?: string;
    gpa?: string;
  }>;
  skills?: Array<{
    name: string;
    category?: SkillCategory;
    proficiency?: SkillProficiency;
  }>;
  projects?: Array<{
    name: string;
    description?: string;
    url?: string;
    technologies?: string[];
    bullets?: string[];
  }>;
}
