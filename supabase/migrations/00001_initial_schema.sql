-- Enable required extensions
create extension if not exists "pg_trgm";

-- Profiles (extends auth.users)
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  preferred_name text,
  email text not null,
  phone text,
  location text,
  city text,
  state text,
  country text default 'US',
  linkedin_url text,
  github_url text,
  portfolio_url text,
  work_authorization text check (work_authorization in ('citizen', 'permanent_resident', 'visa_h1b', 'visa_other', 'needs_sponsorship')),
  requires_sponsorship boolean default false,
  preferred_salary_min integer,
  preferred_salary_max integer,
  remote_preference text check (remote_preference in ('remote_only', 'hybrid_ok', 'onsite_ok', 'any')) default 'any',
  bio text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Education
create table public.education (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  institution text not null,
  degree text,
  field_of_study text,
  start_date date,
  end_date date,
  is_current boolean default false,
  gpa text,
  description text,
  sort_order integer default 0,
  created_at timestamptz default now()
);

-- Work experience
create table public.work_experience (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  company text not null,
  title text not null,
  location text,
  start_date date not null,
  end_date date,
  is_current boolean default false,
  description text,
  bullets text[],
  sort_order integer default 0,
  created_at timestamptz default now()
);

-- Skills
create table public.skills (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  category text check (category in ('language', 'framework', 'tool', 'platform', 'methodology', 'soft_skill', 'other')),
  proficiency text check (proficiency in ('beginner', 'intermediate', 'advanced', 'expert')),
  years_of_experience decimal,
  created_at timestamptz default now()
);

-- Projects
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  description text,
  url text,
  start_date date,
  end_date date,
  technologies text[],
  bullets text[],
  sort_order integer default 0,
  created_at timestamptz default now()
);

-- Companies (shared lookup)
create table public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  domain text unique,
  logo_url text,
  industry text,
  size text,
  created_at timestamptz default now()
);

-- Resumes
create table public.resumes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  file_path text not null,
  original_filename text,
  file_size integer,
  mime_type text,
  parsed_text text,
  parsed_profile jsonb,
  is_default boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Resume versions (tailored for specific jobs)
create table public.resume_versions (
  id uuid primary key default gen_random_uuid(),
  resume_id uuid not null references public.resumes(id) on delete cascade,
  job_id uuid,
  name text,
  tailored_content jsonb,
  status text check (status in ('draft', 'approved', 'used')) default 'draft',
  created_at timestamptz default now()
);

-- Jobs
create table public.jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  company_id uuid references public.companies(id),
  company_name text,
  title text not null,
  location text,
  remote_type text check (remote_type in ('remote', 'hybrid', 'onsite', 'unknown')) default 'unknown',
  salary_min integer,
  salary_max integer,
  salary_currency text default 'USD',
  description text,
  requirements text,
  raw_text text,
  application_url text,
  source_url text not null,
  source text default 'manual',
  ats_type text,
  status text check (status in ('saved', 'interested', 'drafting', 'ready', 'applied', 'interviewing', 'rejected', 'offer', 'withdrawn')) default 'saved',
  fit_score integer check (fit_score between 0 and 100),
  fit_analysis jsonb,
  date_posted timestamptz,
  deadline timestamptz,
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Applications
create table public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  job_id uuid not null references public.jobs(id) on delete cascade,
  resume_id uuid references public.resumes(id),
  resume_version_id uuid references public.resume_versions(id),
  cover_letter text,
  status text check (status in ('drafting', 'ready', 'applied', 'interviewing', 'rejected', 'offer', 'withdrawn')) default 'drafting',
  date_applied timestamptz,
  follow_up_date date,
  contact_name text,
  contact_email text,
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique (user_id, job_id)
);

-- Application answers
create table public.application_answers (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications(id) on delete cascade,
  question text not null,
  answer text not null,
  question_type text check (question_type in ('common', 'behavioral', 'custom', 'demographic')) default 'custom',
  ai_generated boolean default false,
  user_edited boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Reusable answer bank
create table public.answer_bank (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  question text not null,
  answer text not null,
  category text check (category in ('behavioral', 'technical', 'motivation', 'background', 'custom')) default 'custom',
  tags text[],
  use_count integer default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ATS field mappings learned by extension
create table public.ats_mappings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  domain text not null,
  ats_type text,
  field_mappings jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique (user_id, domain)
);

-- Autofill audit log
create table public.autofill_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  application_id uuid references public.applications(id),
  url text not null,
  ats_type text,
  fields_filled jsonb,
  user_confirmed boolean default false,
  created_at timestamptz default now()
);

-- User preferences
create table public.user_preferences (
  id uuid primary key references auth.users(id) on delete cascade,
  autofill_enabled boolean default true,
  autofill_eeo_enabled boolean default false,
  default_resume_id uuid references public.resumes(id),
  notification_follow_ups boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Indexes
create index jobs_user_id_status_idx on public.jobs(user_id, status);
create index jobs_user_id_created_at_idx on public.jobs(user_id, created_at desc);
create index applications_user_id_status_idx on public.applications(user_id, status);
create index work_experience_profile_id_idx on public.work_experience(profile_id);
create index education_profile_id_idx on public.education(profile_id);
create index skills_profile_id_idx on public.skills(profile_id);

-- Auto-update updated_at
create or replace function update_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at before update on public.profiles for each row execute function update_updated_at();
create trigger resumes_updated_at before update on public.resumes for each row execute function update_updated_at();
create trigger jobs_updated_at before update on public.jobs for each row execute function update_updated_at();
create trigger applications_updated_at before update on public.applications for each row execute function update_updated_at();
create trigger application_answers_updated_at before update on public.application_answers for each row execute function update_updated_at();
create trigger answer_bank_updated_at before update on public.answer_bank for each row execute function update_updated_at();
create trigger user_preferences_updated_at before update on public.user_preferences for each row execute function update_updated_at();

-- Auto-create profile on signup
create or replace function handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name');

  insert into public.user_preferences (id)
  values (new.id);

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();
