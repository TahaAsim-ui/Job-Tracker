import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { scoreFit } from '@/lib/ai/score';
import type { ParsedProfile } from '@/types/database';

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { job_id } = await request.json();
  if (!job_id) return NextResponse.json({ error: 'job_id required' }, { status: 400 });

  const [{ data: job }, { data: profile }, { data: workExp }, { data: education }, { data: skills }] = await Promise.all([
    supabase.from('jobs').select('*').eq('id', job_id).eq('user_id', user.id).single(),
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase.from('work_experience').select('*').eq('profile_id', user.id).order('start_date', { ascending: false }),
    supabase.from('education').select('*').eq('profile_id', user.id),
    supabase.from('skills').select('*').eq('profile_id', user.id),
  ]);

  if (!job) return NextResponse.json({ error: 'Job not found' }, { status: 404 });
  if (!profile) return NextResponse.json({ error: 'Profile not found' }, { status: 404 });

  const parsedProfile: ParsedProfile = {
    full_name: profile.full_name ?? undefined,
    bio: profile.bio ?? undefined,
    work_experience: (workExp ?? []).map(w => ({
      company: w.company,
      title: w.title,
      location: w.location ?? undefined,
      start_date: w.start_date,
      end_date: w.end_date ?? undefined,
      is_current: w.is_current,
      bullets: w.bullets ?? [],
    })),
    education: (education ?? []).map(e => ({
      institution: e.institution,
      degree: e.degree ?? undefined,
      field_of_study: e.field_of_study ?? undefined,
      end_date: e.end_date ?? undefined,
      gpa: e.gpa ?? undefined,
    })),
    skills: (skills ?? []).map(s => ({
      name: s.name,
      category: s.category ?? undefined,
      proficiency: s.proficiency ?? undefined,
    })),
  };

  const analysis = await scoreFit(parsedProfile, job.description ?? '', job.requirements ?? '');

  const { data: updated, error } = await supabase
    .from('jobs')
    .update({ fit_score: analysis.score, fit_analysis: analysis })
    .eq('id', job_id)
    .eq('user_id', user.id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ job: updated, analysis });
}
