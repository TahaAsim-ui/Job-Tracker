'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { createClient } from '@/lib/supabase/client';

const NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: '▪' },
  { href: '/jobs', label: 'Jobs', icon: '◈' },
  { href: '/applications', label: 'Applications', icon: '◉' },
  { href: '/resumes', label: 'Resumes', icon: '◧' },
  { href: '/profile', label: 'Profile', icon: '◎' },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  }

  return (
    <aside className="w-56 shrink-0 bg-white border-r border-gray-200 flex flex-col h-screen sticky top-0">
      <div className="px-4 py-5 border-b border-gray-200">
        <span className="text-lg font-bold text-brand-700">JobApply</span>
        <span className="ml-1 text-xs text-gray-400">copilot</span>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {NAV.map(({ href, label, icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              'sidebar-link',
              pathname === href || (href !== '/dashboard' && pathname.startsWith(href)) ? 'active' : ''
            )}
          >
            <span className="text-base leading-none">{icon}</span>
            {label}
          </Link>
        ))}
      </nav>

      <div className="px-3 py-4 border-t border-gray-200">
        <button
          onClick={handleSignOut}
          className="sidebar-link w-full text-left text-red-500 hover:bg-red-50 hover:text-red-600"
        >
          <span className="text-base leading-none">×</span>
          Sign out
        </button>
      </div>
    </aside>
  );
}
