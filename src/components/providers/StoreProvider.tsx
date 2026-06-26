'use client';

import { useEffect } from 'react';
import { hydrateAppStore, useAppStore } from '@/store';
import { defaultMemberPreferences } from '@/store/types';

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const hydrate = useAppStore((s) => s.hydrate);
  const currentMemberId = useAppStore((s) => s.currentMemberId);
  const memberPreferences = useAppStore((s) => s.memberPreferences);
  const hydrated = useAppStore((s) => s._hydrated);

  useEffect(() => {
    hydrateAppStore();
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (!hydrated) return;
    const prefs = memberPreferences[currentMemberId] ?? defaultMemberPreferences;
    document.documentElement.classList.toggle('dark', prefs.theme === 'dark');
  }, [hydrated, currentMemberId, memberPreferences]);

  return <>{children}</>;
}
