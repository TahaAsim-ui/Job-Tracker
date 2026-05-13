'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { JOB_STATUS_COLORS, JOB_STATUS_LABELS } from '@/lib/utils';
import type { JobStatus } from '@/types/database';

const STATUSES: JobStatus[] = ['saved', 'interested', 'drafting', 'ready', 'applied', 'interviewing', 'rejected', 'offer', 'withdrawn'];

interface Props {
  jobId: string;
  currentStatus: JobStatus;
}

export function JobStatusSelect({ jobId, currentStatus }: Props) {
  const [status, setStatus] = useState<JobStatus>(currentStatus);
  const [saving, setSaving] = useState(false);
  const router = useRouter();

  async function handleChange(newStatus: JobStatus) {
    setSaving(true);
    setStatus(newStatus);
    await fetch(`/api/jobs/${jobId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus }),
    });
    setSaving(false);
    router.refresh();
  }

  return (
    <select
      value={status}
      onChange={e => handleChange(e.target.value as JobStatus)}
      disabled={saving}
      className={`text-sm px-3 py-1.5 rounded-lg font-medium border-0 cursor-pointer focus:ring-2 focus:ring-brand-500 ${JOB_STATUS_COLORS[status]}`}
    >
      {STATUSES.map(s => (
        <option key={s} value={s}>{JOB_STATUS_LABELS[s]}</option>
      ))}
    </select>
  );
}
