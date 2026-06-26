'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/store';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { ShellContext } from './ShellContext';
import type { QuickActionType } from '@/components/features/quick-actions/QuickActionModals';

const QuickActionModals = dynamic(
  () =>
    import('@/components/features/quick-actions/QuickActionModals').then((m) => ({
      default: m.QuickActionModals,
    })),
  { ssr: false },
);

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const hydrated = useAppStore((s) => s._hydrated);
  const collapsed = useAppStore((s) => s.ui.sidebarCollapsed);
  const showCollapsed = hydrated && collapsed;
  const [quickAction, setQuickAction] = useState<QuickActionType | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <ShellContext.Provider value={{ quickAction, setQuickAction, mobileNavOpen, setMobileNavOpen }}>
      <div className="min-h-screen overflow-x-hidden bg-surface-muted dark:bg-slate-900">
        <Sidebar />
        {mobileNavOpen ? (
          <button
            type="button"
            className="fixed inset-0 z-40 bg-black/40 lg:hidden"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Close navigation"
          />
        ) : null}
        <div
          className={cn(
            'flex min-h-screen flex-col transition-[margin] duration-200',
            'ml-0 lg:transition-[margin]',
            showCollapsed ? 'lg:ml-[72px]' : 'lg:ml-64',
          )}
        >
          <Header pathname={pathname} />
          <main className="flex-1 overflow-x-hidden overflow-y-auto">{children}</main>
        </div>
        {quickAction ? (
          <QuickActionModals active={quickAction} onClose={() => setQuickAction(null)} />
        ) : null}
      </div>
    </ShellContext.Provider>
  );
}
