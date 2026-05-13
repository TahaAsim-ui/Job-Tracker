import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { formatDistanceToNow, format } from 'date-fns';
import type { JobStatus, ApplicationStatus } from '@/types/database';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function timeAgo(date: string) {
  return formatDistanceToNow(new Date(date), { addSuffix: true });
}

export function formatDate(date: string) {
  return format(new Date(date), 'MMM d, yyyy');
}

export function formatSalary(min: number | null, max: number | null, currency = 'USD') {
  if (!min && !max) return null;
  const fmt = (n: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 0 }).format(n);
  if (min && max) return `${fmt(min)} – ${fmt(max)}`;
  if (min) return `${fmt(min)}+`;
  return `up to ${fmt(max!)}`;
}

export const JOB_STATUS_LABELS: Record<JobStatus, string> = {
  saved: 'Saved',
  interested: 'Interested',
  drafting: 'Drafting',
  ready: 'Ready',
  applied: 'Applied',
  interviewing: 'Interviewing',
  rejected: 'Rejected',
  offer: 'Offer',
  withdrawn: 'Withdrawn',
};

export const JOB_STATUS_COLORS: Record<JobStatus, string> = {
  saved: 'bg-gray-100 text-gray-700',
  interested: 'bg-blue-100 text-blue-700',
  drafting: 'bg-yellow-100 text-yellow-700',
  ready: 'bg-indigo-100 text-indigo-700',
  applied: 'bg-purple-100 text-purple-700',
  interviewing: 'bg-orange-100 text-orange-700',
  rejected: 'bg-red-100 text-red-700',
  offer: 'bg-green-100 text-green-700',
  withdrawn: 'bg-gray-100 text-gray-500',
};

export const APP_STATUS_COLORS: Record<ApplicationStatus, string> = {
  drafting: 'bg-yellow-100 text-yellow-700',
  ready: 'bg-indigo-100 text-indigo-700',
  applied: 'bg-purple-100 text-purple-700',
  interviewing: 'bg-orange-100 text-orange-700',
  rejected: 'bg-red-100 text-red-700',
  offer: 'bg-green-100 text-green-700',
  withdrawn: 'bg-gray-100 text-gray-500',
};

export function fitScoreColor(score: number | null) {
  if (score === null) return 'text-gray-400';
  if (score >= 75) return 'text-green-600';
  if (score >= 50) return 'text-yellow-600';
  return 'text-red-500';
}

export function fitScoreBg(score: number | null) {
  if (score === null) return 'bg-gray-100';
  if (score >= 75) return 'bg-green-100';
  if (score >= 50) return 'bg-yellow-100';
  return 'bg-red-100';
}
