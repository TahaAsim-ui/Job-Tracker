import { createClient } from '@/lib/supabase/server';
import { ProfileForm } from '@/components/profile/profile-form';
import type { Profile, WorkExperience, Education, Skill, Project } from '@/types/database';

export default async function ProfilePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const [
    { data: profile },
    { data: workExperience },
    { data: education },
    { data: skills },
    { data: projects },
  ] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user!.id).single(),
    supabase.from('work_experience').select('*').eq('profile_id', user!.id).order('sort_order'),
    supabase.from('education').select('*').eq('profile_id', user!.id).order('sort_order'),
    supabase.from('skills').select('*').eq('profile_id', user!.id),
    supabase.from('projects').select('*').eq('profile_id', user!.id).order('sort_order'),
  ]);

  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Profile</h1>
        <p className="text-gray-500 mt-1">Your data is used to autofill applications and generate tailored materials.</p>
      </div>

      <ProfileForm
        profile={profile as Profile}
        workExperience={(workExperience as WorkExperience[]) ?? []}
        education={(education as Education[]) ?? []}
        skills={(skills as Skill[]) ?? []}
        projects={(projects as Project[]) ?? []}
      />
    </div>
  );
}
