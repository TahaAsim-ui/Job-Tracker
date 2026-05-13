'use client';

import { useState } from 'react';
import type { Profile, WorkExperience, Education, Skill, Project } from '@/types/database';

interface Props {
  profile: Profile | null;
  workExperience: WorkExperience[];
  education: Education[];
  skills: Skill[];
  projects: Project[];
}

export function ProfileForm({ profile }: Props) {
  const [fields, setFields] = useState({
    full_name: profile?.full_name ?? '',
    preferred_name: profile?.preferred_name ?? '',
    phone: profile?.phone ?? '',
    location: profile?.location ?? '',
    city: profile?.city ?? '',
    state: profile?.state ?? '',
    country: profile?.country ?? 'US',
    linkedin_url: profile?.linkedin_url ?? '',
    github_url: profile?.github_url ?? '',
    portfolio_url: profile?.portfolio_url ?? '',
    work_authorization: profile?.work_authorization ?? '',
    requires_sponsorship: profile?.requires_sponsorship ?? false,
    preferred_salary_min: profile?.preferred_salary_min?.toString() ?? '',
    preferred_salary_max: profile?.preferred_salary_max?.toString() ?? '',
    remote_preference: profile?.remote_preference ?? 'any',
    bio: profile?.bio ?? '',
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  function set(key: string, value: string | boolean) {
    setFields(p => ({ ...p, [key]: value }));
    setSaved(false);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');

    const payload = {
      ...fields,
      preferred_salary_min: fields.preferred_salary_min ? parseInt(fields.preferred_salary_min) : null,
      preferred_salary_max: fields.preferred_salary_max ? parseInt(fields.preferred_salary_max) : null,
      linkedin_url: fields.linkedin_url || null,
      github_url: fields.github_url || null,
      portfolio_url: fields.portfolio_url || null,
      work_authorization: fields.work_authorization || null,
    };

    const res = await fetch('/api/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      setError('Failed to save profile.');
    } else {
      setSaved(true);
    }
    setSaving(false);
  }

  const inputCls = 'w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500';

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Basic info */}
      <section className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="font-semibold text-gray-900 mb-4">Basic information</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Full name</label>
            <input value={fields.full_name} onChange={e => set('full_name', e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Preferred name</label>
            <input value={fields.preferred_name} onChange={e => set('preferred_name', e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
            <input type="tel" value={fields.phone} onChange={e => set('phone', e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
            <input value={fields.location} onChange={e => set('location', e.target.value)} placeholder="e.g. San Francisco Bay Area" className={inputCls} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
            <input value={fields.city} onChange={e => set('city', e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
            <input value={fields.state} onChange={e => set('state', e.target.value)} placeholder="CA" className={inputCls} />
          </div>
          <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Bio / Summary</label>
            <textarea value={fields.bio} onChange={e => set('bio', e.target.value)} rows={3} className={`${inputCls} resize-none`} placeholder="Professional summary visible to AI tailoring" />
          </div>
        </div>
      </section>

      {/* Links */}
      <section className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="font-semibold text-gray-900 mb-4">Links</h2>
        <div className="space-y-3">
          {[
            { key: 'linkedin_url', label: 'LinkedIn', placeholder: 'https://linkedin.com/in/…' },
            { key: 'github_url', label: 'GitHub', placeholder: 'https://github.com/…' },
            { key: 'portfolio_url', label: 'Portfolio', placeholder: 'https://yoursite.com' },
          ].map(({ key, label, placeholder }) => (
            <div key={key}>
              <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
              <input type="url" value={(fields as any)[key]} onChange={e => set(key, e.target.value)} placeholder={placeholder} className={inputCls} />
            </div>
          ))}
        </div>
      </section>

      {/* Work preferences */}
      <section className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="font-semibold text-gray-900 mb-4">Work preferences</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Work authorization</label>
            <select value={fields.work_authorization} onChange={e => set('work_authorization', e.target.value)} className={inputCls}>
              <option value="">— select —</option>
              <option value="citizen">US Citizen</option>
              <option value="permanent_resident">Permanent Resident</option>
              <option value="visa_h1b">H-1B Visa</option>
              <option value="visa_other">Other Visa</option>
              <option value="needs_sponsorship">Needs Sponsorship</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Remote preference</label>
            <select value={fields.remote_preference} onChange={e => set('remote_preference', e.target.value)} className={inputCls}>
              <option value="any">Any</option>
              <option value="remote_only">Remote only</option>
              <option value="hybrid_ok">Hybrid OK</option>
              <option value="onsite_ok">On-site OK</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Salary min ($/yr)</label>
            <input type="number" value={fields.preferred_salary_min} onChange={e => set('preferred_salary_min', e.target.value)} placeholder="120000" className={inputCls} />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Salary max ($/yr)</label>
            <input type="number" value={fields.preferred_salary_max} onChange={e => set('preferred_salary_max', e.target.value)} placeholder="200000" className={inputCls} />
          </div>

          <div className="col-span-2 flex items-center gap-2">
            <input
              type="checkbox"
              id="sponsorship"
              checked={fields.requires_sponsorship}
              onChange={e => set('requires_sponsorship', e.target.checked)}
              className="rounded border-gray-300 text-brand-600"
            />
            <label htmlFor="sponsorship" className="text-sm text-gray-700">Requires visa sponsorship</label>
          </div>
        </div>
      </section>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={saving}
          className="px-6 py-2 bg-brand-600 text-white text-sm rounded-lg font-medium hover:bg-brand-700 disabled:opacity-50 transition-colors"
        >
          {saving ? 'Saving…' : 'Save profile'}
        </button>
        {saved && <span className="text-sm text-green-600">Saved</span>}
      </div>
    </form>
  );
}
