import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { JOB_STATUS_COLORS, JOB_STATUS_LABELS, formatDate, formatSalary, fitScoreBg, fitScoreColor } from '@/lib/utils';
import { JobStatusSelect } from '@/components/jobs/job-status-select';
import { ScoreJobButton } from '@/components/jobs/score-job-button';
import { TailorButton } from '@/components/jobs/tailor-button';
import type { Job } from '@/types/database';

export default async function JobDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: job } = await supabase
    .from('jobs')
    .select('*')
    .eq('id', id)
    .eq('user_id', user!.id)
    .single();

  if (!job) notFound();

  const j = job as Job;

  return (
    <div className="max-w-3xl">
      <div className="flex items-start justify-between mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{j.title}</h1>
          <p className="text-gray-500 mt-1">
            {j.company_name}
            {j.location && ` · ${j.location}`}
            {j.remote_type !== 'unknown' && ` · ${j.remote_type}`}
          </p>
        </div>
        <JobStatusSelect jobId={j.id} currentStatus={j.status} />
      </div>

      {/* Fit score */}
      {j.fit_score !== null && j.fit_analysis ? (
        <div className={`rounded-xl border p-5 mb-6 ${fitScoreBg(j.fit_score)} border-opacity-50`}>
          <div className="flex items-center gap-3 mb-3">
            <span className={`text-3xl font-bold ${fitScoreColor(j.fit_score)}`}>{j.fit_score}%</span>
            <div>
              <p className="font-semibold text-gray-900">Fit Score</p>
              <p className="text-sm text-gray-600">{(j.fit_analysis as any).summary}</p>
            </div>
          </div>
          {(j.fit_analysis as any).strong_matches?.length > 0 && (
            <div className="mb-3">
              <p className="text-xs font-semibold text-green-700 uppercase tracking-wide mb-1">Strong matches</p>
              <ul className="space-y-0.5">
                {(j.fit_analysis as any).strong_matches.map((m: string, i: number) => (
                  <li key={i} className="text-sm text-gray-700">+ {m}</li>
                ))}
              </ul>
            </div>
          )}
          {(j.fit_analysis as any).missing_requirements?.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-red-600 uppercase tracking-wide mb-1">Gaps</p>
              <ul className="space-y-0.5">
                {(j.fit_analysis as any).missing_requirements.map((m: string, i: number) => (
                  <li key={i} className="text-sm text-gray-700">– {m}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-gray-50 rounded-xl border border-dashed border-gray-300 p-5 mb-6 flex items-center justify-between">
          <p className="text-sm text-gray-500">No fit score yet. Score this job against your profile.</p>
          <ScoreJobButton jobId={j.id} />
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2 mb-6">
        <TailorButton jobId={j.id} />
        {j.application_url && (
          <a
            href={j.application_url}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 bg-brand-600 text-white text-sm rounded-lg font-medium hover:bg-brand-700 transition-colors"
          >
            Open application
          </a>
        )}
      </div>

      {/* Meta */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        {formatSalary(j.salary_min, j.salary_max) && (
          <div className="bg-white rounded-lg border border-gray-200 px-4 py-3">
            <p className="text-xs text-gray-500 uppercase tracking-wide">Salary</p>
            <p className="text-sm font-medium text-gray-900 mt-0.5">{formatSalary(j.salary_min, j.salary_max)}</p>
          </div>
        )}
        {j.date_posted && (
          <div className="bg-white rounded-lg border border-gray-200 px-4 py-3">
            <p className="text-xs text-gray-500 uppercase tracking-wide">Posted</p>
            <p className="text-sm font-medium text-gray-900 mt-0.5">{formatDate(j.date_posted)}</p>
          </div>
        )}
        {j.source_url && (
          <div className="bg-white rounded-lg border border-gray-200 px-4 py-3">
            <p className="text-xs text-gray-500 uppercase tracking-wide">Source</p>
            <a href={j.source_url} target="_blank" rel="noopener noreferrer" className="text-sm text-brand-600 hover:underline truncate block mt-0.5">
              {j.source_url}
            </a>
          </div>
        )}
      </div>

      {/* Description */}
      {j.description && (
        <div className="bg-white rounded-xl border border-gray-200 p-5 mb-4">
          <h2 className="font-semibold text-gray-900 mb-3">Job Description</h2>
          <div className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">{j.description}</div>
        </div>
      )}

      {/* Requirements */}
      {j.requirements && (
        <div className="bg-white rounded-xl border border-gray-200 p-5 mb-4">
          <h2 className="font-semibold text-gray-900 mb-3">Requirements</h2>
          <div className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">{j.requirements}</div>
        </div>
      )}

      {/* Notes */}
      {j.notes && (
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="font-semibold text-gray-900 mb-3">Notes</h2>
          <p className="text-sm text-gray-700">{j.notes}</p>
        </div>
      )}
    </div>
  );
}
