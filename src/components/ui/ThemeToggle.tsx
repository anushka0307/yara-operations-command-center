'use client';

import { Moon, Sun } from 'lucide-react';
import { useAppStore } from '@/store';
import { defaultMemberPreferences } from '@/store/types';
import { cn } from '@/lib/utils';

interface ThemeToggleProps {
  className?: string;
}

export function ThemeToggle({ className }: ThemeToggleProps) {
  const currentMemberId = useAppStore((s) => s.currentMemberId);
  const prefs = useAppStore(
    (s) => s.memberPreferences[currentMemberId] ?? defaultMemberPreferences,
  );
  const updateMemberPreferences = useAppStore((s) => s.updateMemberPreferences);
  const isDark = prefs.theme === 'dark';

  function toggleTheme() {
    updateMemberPreferences(currentMemberId, { theme: isDark ? 'light' : 'dark' });
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={cn(
        'shrink-0 rounded-md p-1.5 text-slate-600 transition-colors hover:bg-slate-100 dark:text-theme-text-secondary dark:hover:bg-theme-elevated',
        className,
      )}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Light mode' : 'Dark mode'}
    >
      {isDark ? <Sun className="h-5 w-5" strokeWidth={1.75} /> : <Moon className="h-5 w-5" strokeWidth={1.75} />}
    </button>
  );
}
