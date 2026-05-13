import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { JOB_STATUS_COLORS, JOB_STATUS_LABELS, timeAgo, fitScoreBg, fitScoreColor } from '@/lib/utils';
import type { Job, Application } from '@/types/database';

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const [{ data: jobs }, { data: applications }, { data: profile }] = await Promise.all([
    supabase
      .from('jobs')
      .select('*')
      .eq('user_id', user!.id)
      .order('created_at', { ascending: false })
      .limit(5),
    supabase
      .from('applications')
      .select('*, jobs(title, company_name)')
      .eq('user_id', user!.id)
      .order('updated_at', { ascending: false })
      .limit(5),
    supabase.from('profiles').select('full_name').eq('id', user!.id).single(),
  ]);

  const statusCounts = (jobs ?? []).reduce<Record<string, number>>((acc, job) => {
    acc[job.status] = (acc[job.status] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          {profile?.full_name ? `Hi, ${profile.full_name.split(' ')[0]}` : 'Dashboard'}
        </h1>
        <p className="text-gray-500 mt-1">Here&apos;s your application overview.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {(['saved', 'drafting', 'applied', 'interviewing'] as const).map(status => (
          <div key={status} className="bg-white rounded-xl border border-gray-200 p-4">
            <p className="text-sm text-gray-500">{JOB_STATUS_LABELS[status]}</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{statusCounts[status] ?? 0}</p>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Recent jobs */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Recent Jobs</h2>
            <Link href="/jobs" className="text-sm text-brand-600 hover:underline">View all</Link>
          </div>
          {(jobs ?? []).length === 0 ? (
            <div className="px-5 py-8 text-center text-gray-400 text-sm">
              No jobs saved yet.{' '}
              <Link href="/jobs" className="text-brand-600 hover:underline">Add your first job</Link>
            </div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {(jobs as Job[]).map(job => (
                <li key={job.id}>
                  <Link href={`/jobs/${job.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-gray-50 transition-colors">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{job.title}</p>
                      <p className="text-xs text-gray-500 truncate">{job.company_name ?? '—'}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {job.fit_score !== null && (
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${fitScoreBg(job.fit_score)} ${fitScoreColor(job.fit_score)}`}>
                          {job.fit_score}%
                        </span>
                      )}
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${JOB_STATUS_COLORS[job.status]}`}>
                        {JOB_STATUS_LABELS[job.status]}
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Recent applications */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Recent Applications</h2>
            <Link href="/applications" className="text-sm text-brand-600 hover:underline">View all</Link>
          </div>
          {(applications ?? []).length === 0 ? (
            <div className="px-5 py-8 text-center text-gray-400 text-sm">
              No applications yet.
            </div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {(applications as (Application & { jobs: { title: string; company_name: string | null } })[]).map(app => (
                <li key={app.id}>
                  <Link href={`/applications/${app.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-gray-50 transition-colors">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{app.jobs?.title}</p>
                      <p className="text-xs text-gray-500 truncate">{app.jobs?.company_name ?? '—'} · {timeAgo(app.updated_at)}</p>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${JOB_STATUS_COLORS[app.status as keyof typeof JOB_STATUS_COLORS]}`}>
                      {app.status}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
