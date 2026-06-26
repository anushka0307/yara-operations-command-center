'use client';

import { createContext, useContext } from 'react';
import type { QuickActionType } from '@/components/features/quick-actions/QuickActionModals';

interface ShellContextValue {
  quickAction: QuickActionType | null;
  setQuickAction: (action: QuickActionType | null) => void;
  mobileNavOpen: boolean;
  setMobileNavOpen: (open: boolean) => void;
}

export const ShellContext = createContext<ShellContextValue | null>(null);

export function useShell(): ShellContextValue {
  const ctx = useContext(ShellContext);
  if (!ctx) {
    throw new Error('useShell must be used within AppShell');
  }
  return ctx;
}
