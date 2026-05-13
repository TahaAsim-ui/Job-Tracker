'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { APP_STATUS_COLORS } from '@/lib/utils';
import type { ApplicationStatus } from '@/types/database';

const STATUSES: ApplicationStatus[] = ['drafting', 'ready', 'applied', 'interviewing', 'rejected', 'offer', 'withdrawn'];
const LABELS: Record<ApplicationStatus, string> = {
  drafting: 'Drafting',
  ready: 'Ready',
  applied: 'Applied',
  interviewing: 'Interviewing',
  rejected: 'Rejected',
  offer: 'Offer',
  withdrawn: 'Withdrawn',
};

interface Props {
  applicationId: string;
  currentStatus: ApplicationStatus;
}

export function ApplicationStatusSelect({ applicationId, currentStatus }: Props) {
  const [status, setStatus] = useState<ApplicationStatus>(currentStatus);
  const router = useRouter();

  async function handleChange(newStatus: ApplicationStatus) {
    setStatus(newStatus);
    const dateApplied = newStatus === 'applied' ? new Date().toISOString() : undefined;
    await fetch(`/api/applications/${applicationId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus, ...(dateApplied ? { date_applied: dateApplied } : {}) }),
    });
    router.refresh();
  }

  return (
    <select
      value={status}
      onChange={e => handleChange(e.target.value as ApplicationStatus)}
      className={`text-sm px-3 py-1.5 rounded-lg font-medium border-0 cursor-pointer focus:ring-2 focus:ring-brand-500 ${APP_STATUS_COLORS[status]}`}
    >
      {STATUSES.map(s => (
        <option key={s} value={s}>{LABELS[s]}</option>
      ))}
    </select>
  );
}
