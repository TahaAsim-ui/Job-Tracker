'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AddJobModal } from './add-job-modal';

export function AddJobButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="px-4 py-2 bg-brand-600 text-white text-sm rounded-lg font-medium hover:bg-brand-700 transition-colors"
      >
        + Add job
      </button>
      {open && <AddJobModal onClose={() => setOpen(false)} />}
    </>
  );
}
