import { useMemo } from 'react';
import { useAppStore, type AppStore } from '@/store';

/**
 * Derives computed store values without triggering infinite re-renders.
 * Subscribes only to entity data — not UI filters — to avoid recomputing
 * on every search keystroke.
 */
export function useEntitiesDerived<T>(
  compute: (state: AppStore) => T,
  extraDeps: ReadonlyArray<unknown> = [],
): T {
  const entities = useAppStore((s) => s.entities);
  const currentMemberId = useAppStore((s) => s.currentMemberId);

  return useMemo(
    () => compute(useAppStore.getState()),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- entities capture persisted slices
    [entities, currentMemberId, ...extraDeps],
  );
}

/**
 * Derives computed store values that depend on UI state (filters, view mode).
 */
export function useStoreDerived<T>(
  compute: (state: AppStore) => T,
  extraDeps: ReadonlyArray<unknown> = [],
): T {
  const entities = useAppStore((s) => s.entities);
  const currentMemberId = useAppStore((s) => s.currentMemberId);
  const ui = useAppStore((s) => s.ui);

  return useMemo(
    () => compute(useAppStore.getState()),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- entities/ui capture persisted slices
    [entities, currentMemberId, ui, ...extraDeps],
  );
}

/** Stable primitive/count selectors — entity changes only */
export function useStoreCount(selector: (state: AppStore) => number): number {
  return useEntitiesDerived(selector);
}
