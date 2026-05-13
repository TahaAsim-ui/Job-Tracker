import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { APP_STATUS_COLORS, timeAgo } from '@/lib/utils';
import type { Application } from '@/types/database';

const STATUS_COLUMNS = [
  { status: 'drafting', label: 'Drafting' },
  { status: 'ready', label: 'Ready' },
  { status: 'applied', label: 'Applied' },
  { status: 'interviewing', label: 'Interviewing' },
  { status: 'offer', label: 'Offer' },
  { status: 'rejected', label: 'Rejected' },
] as const;

type AppWithJob = Application & { jobs: { title: string; company_name: string | null } };

export default async function ApplicationsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: applications } = await supabase
    .from('applications')
    .select('*, jobs(title, company_name)')
    .eq('user_id', user!.id)
    .order('updated_at', { ascending: false });

  const byStatus = (applications ?? []).reduce<Record<string, AppWithJob[]>>((acc, app) => {
    acc[app.status] = [...(acc[app.status] ?? []), app as AppWithJob];
    return acc;
  }, {});

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Applications</h1>
        <p className="text-gray-500 mt-1">{applications?.length ?? 0} total</p>
      </div>

      <div className="overflow-x-auto">
        <div className="flex gap-4 min-w-max pb-4">
          {STATUS_COLUMNS.map(({ status, label }) => {
            const apps = byStatus[status] ?? [];
            return (
              <div key={status} className="w-64 shrink-0">
                <div className="flex items-center gap-2 mb-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${APP_STATUS_COLORS[status]}`}>
                    {label}
                  </span>
                  <span className="text-xs text-gray-400">{apps.length}</span>
                </div>
                <div className="space-y-2">
                  {apps.map(app => (
                    <Link
                      key={app.id}
                      href={`/applications/${app.id}`}
                      className="block bg-white rounded-lg border border-gray-200 p-3 hover:border-brand-300 hover:shadow-sm transition-all"
                    >
                      <p className="text-sm font-medium text-gray-900 truncate">{app.jobs?.title}</p>
                      <p className="text-xs text-gray-500 truncate mt-0.5">{app.jobs?.company_name ?? '—'}</p>
                      <p className="text-xs text-gray-400 mt-2">{timeAgo(app.updated_at)}</p>
                    </Link>
                  ))}
                  {apps.length === 0 && (
                    <div className="bg-gray-50 rounded-lg border border-dashed border-gray-200 p-4 text-center">
                      <p className="text-xs text-gray-400">Empty</p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
