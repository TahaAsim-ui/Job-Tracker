'use client';

import { useState } from 'react';
import type { TailoringResult } from '@/lib/ai/tailor';

export function TailorButton({ jobId }: { jobId: string }) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TailoringResult | null>(null);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);

  async function handleTailor() {
    setLoading(true);
    setError('');
    const res = await fetch('/api/ai/tailor', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ job_id: jobId }),
    });
    if (!res.ok) {
      setError('Tailoring failed — make sure your profile is complete.');
    } else {
      const data = await res.json();
      setResult(data);
      setOpen(true);
    }
    setLoading(false);
  }

  return (
    <>
      <button
        onClick={handleTailor}
        disabled={loading}
        className="px-4 py-2 border border-gray-300 text-gray-700 text-sm rounded-lg font-medium hover:bg-gray-50 disabled:opacity-50 transition-colors"
      >
        {loading ? 'Tailoring…' : 'Tailor resume'}
      </button>
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}

      {open && result && (
        <div className="fixed inset-0 bg-black/40 flex items-start justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl my-8">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <h2 className="font-semibold text-gray-900">Tailored suggestions</h2>
              <button onClick={() => setOpen(false)} className="text-gray-400 hover:text-gray-600 text-xl">&times;</button>
            </div>

            <div className="p-6 space-y-6 text-sm">
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Tailored summary</h3>
                <p className="bg-gray-50 rounded-lg p-3 text-gray-700 leading-relaxed whitespace-pre-wrap">{result.summary_rewrite}</p>
              </div>

              {result.bullet_rewrites && result.bullet_rewrites.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Bullet rewrites</h3>
                  <div className="space-y-3">
                    {result.bullet_rewrites.map((b, i) => (
                      <div key={i} className="bg-gray-50 rounded-lg p-3">
                        <p className="text-gray-400 line-through text-xs mb-1">{b.original}</p>
                        <p className="text-gray-800">{b.suggested}</p>
                        <p className="text-xs text-brand-600 mt-1">Why: {b.reason}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Cover letter draft</h3>
                <p className="bg-gray-50 rounded-lg p-3 text-gray-700 leading-relaxed whitespace-pre-wrap">{result.cover_letter}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Why this company?</h3>
                  <p className="bg-gray-50 rounded-lg p-3 text-gray-700">{result.why_company}</p>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Why this role?</h3>
                  <p className="bg-gray-50 rounded-lg p-3 text-gray-700">{result.why_role}</p>
                </div>
              </div>

              {result.honest_gaps && result.honest_gaps.length > 0 && (
                <div>
                  <h3 className="font-semibold text-red-700 mb-2">Gaps to address</h3>
                  <ul className="bg-red-50 rounded-lg p-3 space-y-1">
                    {result.honest_gaps.map((gap, i) => (
                      <li key={i} className="text-red-700">– {gap}</li>
                    ))}
                  </ul>
                </div>
              )}

              <p className="text-xs text-gray-400 border-t border-gray-100 pt-4">
                Review all suggestions carefully. Only verified facts from your profile were used. Do not submit without reading.
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
