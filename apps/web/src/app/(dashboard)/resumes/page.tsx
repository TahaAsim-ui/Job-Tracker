import { createClient } from '@/lib/supabase/server';
import { formatDate } from '@/lib/utils';
import { ResumeUpload } from '@/components/resumes/resume-upload';
import { ResumeCard } from '@/components/resumes/resume-card';
import type { Resume } from '@/types/database';

export default async function ResumesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: resumes } = await supabase
    .from('resumes')
    .select('*')
    .eq('user_id', user!.id)
    .order('created_at', { ascending: false });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Resumes</h1>
          <p className="text-gray-500 mt-1">{resumes?.length ?? 0} uploaded</p>
        </div>
      </div>

      <div className="grid gap-4 mb-6">
        {(resumes as Resume[] ?? []).map(resume => (
          <ResumeCard key={resume.id} resume={resume} />
        ))}
      </div>

      <ResumeUpload />
    </div>
  );
}
