'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export function ScoreJobButton({ jobId }: { jobId: string }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  async function handleScore() {
    setLoading(true);
    setError('');
    const res = await fetch('/api/ai/score', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ job_id: jobId }),
    });
    if (!res.ok) {
      setError('Scoring failed — make sure your profile has experience and skills.');
    } else {
      router.refresh();
    }
    setLoading(false);
  }

  return (
    <div>
      <button
        onClick={handleScore}
        disabled={loading}
        className="px-4 py-2 border border-brand-300 text-brand-700 bg-white text-sm rounded-lg font-medium hover:bg-brand-50 disabled:opacity-50 transition-colors"
      >
        {loading ? 'Scoring…' : 'Score fit'}
      </button>
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
}
