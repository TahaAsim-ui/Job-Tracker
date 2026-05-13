'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface Props {
  onClose: () => void;
}

type Step = 'url' | 'details';

export function AddJobModal({ onClose }: Props) {
  const router = useRouter();
  const [step, setStep] = useState<Step>('url');
  const [sourceUrl, setSourceUrl] = useState('');
  const [rawText, setRawText] = useState('');
  const [parsing, setParsing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [fields, setFields] = useState({
    title: '',
    company_name: '',
    location: '',
    remote_type: 'unknown' as const,
    application_url: '',
    salary_min: '',
    salary_max: '',
    description: '',
    requirements: '',
    notes: '',
  });

  async function handleParseJobText() {
    if (!rawText.trim()) {
      setStep('details');
      return;
    }
    setParsing(true);
    setError('');
    try {
      const res = await fetch('/api/ai/parse-job', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: rawText }),
      });
      if (res.ok) {
        const parsed = await res.json();
        setFields(prev => ({
          ...prev,
          title: parsed.title ?? prev.title,
          company_name: parsed.company_name ?? prev.company_name,
          location: parsed.location ?? prev.location,
          remote_type: parsed.remote_type ?? prev.remote_type,
          salary_min: parsed.salary_min?.toString() ?? prev.salary_min,
          salary_max: parsed.salary_max?.toString() ?? prev.salary_max,
          description: parsed.description ?? prev.description,
          requirements: parsed.requirements ?? prev.requirements,
        }));
      }
    } catch {
      // Silently proceed to manual entry if parsing fails
    } finally {
      setParsing(false);
      setStep('details');
    }
  }

  async function handleSave() {
    if (!fields.title) { setError('Title is required'); return; }
    setSaving(true);
    setError('');

    const payload = {
      source_url: sourceUrl,
      title: fields.title,
      company_name: fields.company_name || undefined,
      location: fields.location || undefined,
      remote_type: fields.remote_type,
      application_url: fields.application_url || undefined,
      salary_min: fields.salary_min ? parseInt(fields.salary_min) : undefined,
      salary_max: fields.salary_max ? parseInt(fields.salary_max) : undefined,
      description: fields.description || undefined,
      requirements: fields.requirements || undefined,
      raw_text: rawText || undefined,
      notes: fields.notes || undefined,
    };

    const res = await fetch('/api/jobs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      setError('Failed to save job');
      setSaving(false);
      return;
    }

    const job = await res.json();
    router.push(`/jobs/${job.id}`);
    router.refresh();
    onClose();
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className="font-semibold text-gray-900">Add job</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">&times;</button>
        </div>

        <div className="p-6 space-y-4">
          {step === 'url' && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Job URL *</label>
                <input
                  type="url"
                  value={sourceUrl}
                  onChange={e => setSourceUrl(e.target.value)}
                  placeholder="https://company.com/jobs/123"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Paste job description
                  <span className="font-normal text-gray-400 ml-1">(optional — used to auto-fill details)</span>
                </label>
                <textarea
                  value={rawText}
                  onChange={e => setRawText(e.target.value)}
                  placeholder="Paste the full job posting text here…"
                  rows={8}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none"
                />
              </div>

              <button
                onClick={handleParseJobText}
                disabled={!sourceUrl || parsing}
                className="w-full py-2 bg-brand-600 text-white text-sm rounded-lg font-medium hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {parsing ? 'Parsing…' : rawText ? 'Parse & continue' : 'Continue'}
              </button>
            </>
          )}

          {step === 'details' && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Job title *</label>
                  <input
                    value={fields.title}
                    onChange={e => setFields(p => ({ ...p, title: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                    placeholder="Senior Software Engineer"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Company</label>
                  <input
                    value={fields.company_name}
                    onChange={e => setFields(p => ({ ...p, company_name: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                    placeholder="Acme Corp"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                  <input
                    value={fields.location}
                    onChange={e => setFields(p => ({ ...p, location: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                    placeholder="San Francisco, CA"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Work type</label>
                  <select
                    value={fields.remote_type}
                    onChange={e => setFields(p => ({ ...p, remote_type: e.target.value as typeof p.remote_type }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  >
                    <option value="unknown">Unknown</option>
                    <option value="remote">Remote</option>
                    <option value="hybrid">Hybrid</option>
                    <option value="onsite">On-site</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Application URL</label>
                  <input
                    type="url"
                    value={fields.application_url}
                    onChange={e => setFields(p => ({ ...p, application_url: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                    placeholder="https://apply.company.com/…"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Salary min ($)</label>
                  <input
                    type="number"
                    value={fields.salary_min}
                    onChange={e => setFields(p => ({ ...p, salary_min: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                    placeholder="120000"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Salary max ($)</label>
                  <input
                    type="number"
                    value={fields.salary_max}
                    onChange={e => setFields(p => ({ ...p, salary_max: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                    placeholder="160000"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={fields.description}
                  onChange={e => setFields(p => ({ ...p, description: e.target.value }))}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Requirements</label>
                <textarea
                  value={fields.requirements}
                  onChange={e => setFields(p => ({ ...p, requirements: e.target.value }))}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <textarea
                  value={fields.notes}
                  onChange={e => setFields(p => ({ ...p, notes: e.target.value }))}
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none"
                />
              </div>

              {error && <p className="text-sm text-red-600">{error}</p>}

              <div className="flex gap-2">
                <button
                  onClick={() => setStep('url')}
                  className="px-4 py-2 border border-gray-300 text-gray-700 text-sm rounded-lg font-medium hover:bg-gray-50 transition-colors"
                >
                  Back
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex-1 py-2 bg-brand-600 text-white text-sm rounded-lg font-medium hover:bg-brand-700 disabled:opacity-50 transition-colors"
                >
                  {saving ? 'Saving…' : 'Save job'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
