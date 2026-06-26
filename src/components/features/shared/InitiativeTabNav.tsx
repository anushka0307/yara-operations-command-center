'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { INITIATIVE_TABS } from '@/routes';

interface InitiativeTabNavProps {
  initiativeId: string;
}

export function InitiativeTabNav({ initiativeId }: InitiativeTabNavProps) {
  const pathname = usePathname();

  return (
    <nav className="mb-6 flex flex-wrap gap-1 border-b border-surface-border dark:border-slate-700">
      {INITIATIVE_TABS.map((tab) => {
        const href = tab.path(initiativeId);
        const active = pathname === href || (tab.segment === 'overview' && pathname === `/initiatives/${initiativeId}`);
        return (
          <Link
            key={tab.segment}
            href={href}
            className={cn(
              'border-b-2 px-4 py-2.5 text-sm font-medium transition-colors',
              active
                ? 'border-primary text-primary dark:border-blue-400 dark:text-blue-400'
                : 'border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100',
            )}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
