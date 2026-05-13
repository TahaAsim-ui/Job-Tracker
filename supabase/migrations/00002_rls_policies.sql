-- Enable RLS on all tables
alter table public.profiles enable row level security;
alter table public.education enable row level security;
alter table public.work_experience enable row level security;
alter table public.skills enable row level security;
alter table public.projects enable row level security;
alter table public.resumes enable row level security;
alter table public.resume_versions enable row level security;
alter table public.jobs enable row level security;
alter table public.applications enable row level security;
alter table public.application_answers enable row level security;
alter table public.answer_bank enable row level security;
alter table public.ats_mappings enable row level security;
alter table public.autofill_events enable row level security;
alter table public.user_preferences enable row level security;
alter table public.companies enable row level security;

-- Profiles
create policy "Users can view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);

-- Education
create policy "Users can manage own education" on public.education
  using (auth.uid() = (select id from public.profiles where id = profile_id))
  with check (auth.uid() = (select id from public.profiles where id = profile_id));

-- Work experience
create policy "Users can manage own work experience" on public.work_experience
  using (auth.uid() = (select id from public.profiles where id = profile_id))
  with check (auth.uid() = (select id from public.profiles where id = profile_id));

-- Skills
create policy "Users can manage own skills" on public.skills
  using (auth.uid() = (select id from public.profiles where id = profile_id))
  with check (auth.uid() = (select id from public.profiles where id = profile_id));

-- Projects
create policy "Users can manage own projects" on public.projects
  using (auth.uid() = (select id from public.profiles where id = profile_id))
  with check (auth.uid() = (select id from public.profiles where id = profile_id));

-- Resumes
create policy "Users can manage own resumes" on public.resumes
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Resume versions
create policy "Users can manage own resume versions" on public.resume_versions
  using (auth.uid() = (select user_id from public.resumes where id = resume_id))
  with check (auth.uid() = (select user_id from public.resumes where id = resume_id));

-- Jobs
create policy "Users can manage own jobs" on public.jobs
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Applications
create policy "Users can manage own applications" on public.applications
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Application answers
create policy "Users can manage own answers" on public.application_answers
  using (auth.uid() = (select user_id from public.applications where id = application_id))
  with check (auth.uid() = (select user_id from public.applications where id = application_id));

-- Answer bank
create policy "Users can manage own answer bank" on public.answer_bank
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ATS mappings
create policy "Users can manage own ats mappings" on public.ats_mappings
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Autofill events
create policy "Users can manage own autofill events" on public.autofill_events
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- User preferences
create policy "Users can manage own preferences" on public.user_preferences
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Companies (public read, no write for regular users)
create policy "Anyone can read companies" on public.companies for select using (true);

-- Storage bucket for resumes
insert into storage.buckets (id, name, public) values ('resumes', 'resumes', false) on conflict do nothing;

create policy "Users can upload own resumes" on storage.objects
  for insert with check (bucket_id = 'resumes' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "Users can read own resumes" on storage.objects
  for select using (bucket_id = 'resumes' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "Users can delete own resumes" on storage.objects
  for delete using (bucket_id = 'resumes' and auth.uid()::text = (storage.foldername(name))[1]);
