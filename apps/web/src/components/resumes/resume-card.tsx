'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { formatDate } from '@/lib/utils';
import type { Resume, ParsedProfile } from '@/types/database';

interface Props {
  resume: Resume;
}

export function ResumeCard({ resume }: Props) {
  const router = useRouter();
  const [importing, setImporting] = useState(false);
  const parsed = resume.parsed_profile as ParsedProfile | null;

  async function handleImportToProfile() {
    if (!parsed) return;
    setImporting(true);

    // Update basic profile fields
    await fetch('/api/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        full_name: parsed.full_name,
        email: parsed.email,
        phone: parsed.phone,
        location: parsed.location,
        linkedin_url: parsed.linkedin_url,
        github_url: parsed.github_url,
        portfolio_url: parsed.portfolio_url,
        bio: parsed.bio,
      }),
    });

    router.push('/profile');
    router.refresh();
    setImporting(false);
  }

  async function handleDelete() {
    if (!confirm('Delete this resume?')) return;
    await fetch(`/api/resumes/${resume.id}`, { method: 'DELETE' });
    router.refresh();
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-gray-900">{resume.name}</span>
            {resume.is_default && (
              <span className="text-xs bg-brand-100 text-brand-700 px-2 py-0.5 rounded-full font-medium">Default</span>
            )}
          </div>
          <p className="text-xs text-gray-400 mt-0.5">
            {resume.original_filename} · {resume.file_size ? `${Math.round(resume.file_size / 1024)} KB` : ''} · {formatDate(resume.created_at)}
          </p>
          {parsed && (
            <p className="text-xs text-green-600 mt-1">Profile extracted</p>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {parsed && (
            <button
              onClick={handleImportToProfile}
              disabled={importing}
              className="text-xs px-3 py-1.5 border border-brand-300 text-brand-700 rounded-lg hover:bg-brand-50 disabled:opacity-50 transition-colors"
            >
              {importing ? 'Importing…' : 'Import to profile'}
            </button>
          )}
          <button
            onClick={handleDelete}
            className="text-xs px-3 py-1.5 border border-red-200 text-red-600 rounded-lg hover:bg-red-50 transition-colors"
          >
            Delete
          </button>
        </div>
      </div>

      {parsed?.work_experience && parsed.work_experience.length > 0 && (
        <div className="mt-3 pt-3 border-t border-gray-100">
          <p className="text-xs text-gray-500 font-medium mb-1">Parsed experience</p>
          <div className="space-y-0.5">
            {parsed.work_experience.slice(0, 3).map((w, i) => (
              <p key={i} className="text-xs text-gray-600">{w.title} at {w.company}</p>
            ))}
            {parsed.work_experience.length > 3 && (
              <p className="text-xs text-gray-400">+{parsed.work_experience.length - 3} more</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
