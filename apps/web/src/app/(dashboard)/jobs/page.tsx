import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { JOB_STATUS_COLORS, JOB_STATUS_LABELS, timeAgo, fitScoreBg, fitScoreColor, formatSalary } from '@/lib/utils';
import { AddJobButton } from '@/components/jobs/add-job-button';
import type { Job } from '@/types/database';

export default async function JobsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: jobs } = await supabase
    .from('jobs')
    .select('*')
    .eq('user_id', user!.id)
    .order('created_at', { ascending: false });

  const statuses = ['saved', 'interested', 'drafting', 'ready', 'applied', 'interviewing', 'rejected', 'offer', 'withdrawn'] as const;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Jobs</h1>
          <p className="text-gray-500 mt-1">{jobs?.length ?? 0} saved</p>
        </div>
        <AddJobButton />
      </div>

      {(!jobs || jobs.length === 0) ? (
        <div className="bg-white rounded-xl border border-dashed border-gray-300 p-12 text-center">
          <p className="text-gray-500 mb-4">No jobs saved yet.</p>
          <AddJobButton />
        </div>
      ) : (
        <div className="space-y-2">
          {(jobs as Job[]).map(job => (
            <Link
              key={job.id}
              href={`/jobs/${job.id}`}
              className="flex items-center gap-4 bg-white rounded-xl border border-gray-200 px-5 py-4 hover:border-brand-300 hover:shadow-sm transition-all"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-semibold text-gray-900">{job.title}</span>
                  {job.remote_type !== 'unknown' && (
                    <span className="text-xs text-gray-400 capitalize">{job.remote_type}</span>
                  )}
                </div>
                <div className="flex items-center gap-2 mt-0.5 text-xs text-gray-500">
                  <span>{job.company_name ?? '—'}</span>
                  {job.location && <span>· {job.location}</span>}
                  {formatSalary(job.salary_min, job.salary_max) && (
                    <span>· {formatSalary(job.salary_min, job.salary_max)}</span>
                  )}
                  <span>· {timeAgo(job.created_at)}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {job.fit_score !== null && (
                  <span className={`text-xs font-semibold px-2 py-1 rounded-full ${fitScoreBg(job.fit_score)} ${fitScoreColor(job.fit_score)}`}>
                    {job.fit_score}% fit
                  </span>
                )}
                <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${JOB_STATUS_COLORS[job.status]}`}>
                  {JOB_STATUS_LABELS[job.status]}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
