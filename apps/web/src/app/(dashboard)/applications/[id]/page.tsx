import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { APP_STATUS_COLORS, formatDate } from '@/lib/utils';
import type { Application, ApplicationStatus } from '@/types/database';
import { ApplicationStatusSelect } from '@/components/applications/application-status-select';

type AppWithJob = Application & { jobs: { title: string; company_name: string | null; id: string } };

export default async function ApplicationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: app } = await supabase
    .from('applications')
    .select('*, jobs(id, title, company_name)')
    .eq('id', id)
    .eq('user_id', user!.id)
    .single();

  if (!app) notFound();

  const a = app as AppWithJob;

  return (
    <div className="max-w-2xl">
      <div className="flex items-start justify-between mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{a.jobs?.title}</h1>
          <p className="text-gray-500 mt-1">{a.jobs?.company_name ?? '—'}</p>
        </div>
        <ApplicationStatusSelect applicationId={a.id} currentStatus={a.status} />
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        {a.date_applied && (
          <div className="bg-white rounded-lg border border-gray-200 px-4 py-3">
            <p className="text-xs text-gray-500 uppercase tracking-wide">Applied</p>
            <p className="text-sm font-medium text-gray-900 mt-0.5">{formatDate(a.date_applied)}</p>
          </div>
        )}
        {a.follow_up_date && (
          <div className="bg-white rounded-lg border border-gray-200 px-4 py-3">
            <p className="text-xs text-gray-500 uppercase tracking-wide">Follow up</p>
            <p className="text-sm font-medium text-gray-900 mt-0.5">{formatDate(a.follow_up_date)}</p>
          </div>
        )}
        {a.contact_name && (
          <div className="bg-white rounded-lg border border-gray-200 px-4 py-3">
            <p className="text-xs text-gray-500 uppercase tracking-wide">Contact</p>
            <p className="text-sm font-medium text-gray-900 mt-0.5">{a.contact_name}</p>
            {a.contact_email && <p className="text-xs text-gray-400">{a.contact_email}</p>}
          </div>
        )}
      </div>

      {a.cover_letter && (
        <div className="bg-white rounded-xl border border-gray-200 p-5 mb-4">
          <h2 className="font-semibold text-gray-900 mb-3">Cover letter</h2>
          <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">{a.cover_letter}</p>
        </div>
      )}

      {a.notes && (
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="font-semibold text-gray-900 mb-3">Notes</h2>
          <p className="text-sm text-gray-700">{a.notes}</p>
        </div>
      )}
    </div>
  );
}
