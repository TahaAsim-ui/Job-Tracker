import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { tailorApplication } from '@/lib/ai/tailor';
import type { ParsedProfile } from '@/types/database';

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { job_id } = await request.json();
  if (!job_id) return NextResponse.json({ error: 'job_id required' }, { status: 400 });

  const [{ data: job }, { data: profile }, { data: workExp }, { data: education }, { data: skills }, { data: projects }] = await Promise.all([
    supabase.from('jobs').select('*').eq('id', job_id).eq('user_id', user.id).single(),
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase.from('work_experience').select('*').eq('profile_id', user.id).order('sort_order'),
    supabase.from('education').select('*').eq('profile_id', user.id),
    supabase.from('skills').select('*').eq('profile_id', user.id),
    supabase.from('projects').select('*').eq('profile_id', user.id),
  ]);

  if (!job) return NextResponse.json({ error: 'Job not found' }, { status: 404 });

  const parsedProfile: ParsedProfile = {
    full_name: profile?.full_name ?? undefined,
    bio: profile?.bio ?? undefined,
    work_experience: (workExp ?? []).map(w => ({
      company: w.company,
      title: w.title,
      start_date: w.start_date,
      end_date: w.end_date ?? undefined,
      is_current: w.is_current,
      bullets: w.bullets ?? [],
    })),
    education: (education ?? []).map(e => ({
      institution: e.institution,
      degree: e.degree ?? undefined,
      field_of_study: e.field_of_study ?? undefined,
    })),
    skills: (skills ?? []).map(s => ({ name: s.name })),
    projects: (projects ?? []).map(p => ({
      name: p.name,
      description: p.description ?? undefined,
      technologies: p.technologies ?? [],
      bullets: p.bullets ?? [],
    })),
  };

  const result = await tailorApplication(
    parsedProfile,
    job.title,
    job.company_name ?? 'the company',
    job.description ?? '',
    job.requirements ?? ''
  );

  return NextResponse.json(result);
}
