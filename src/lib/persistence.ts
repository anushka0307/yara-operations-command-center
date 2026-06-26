import type { EntityCollections } from '../store/entities';
import type { PersistedEntities, PersistedState } from '../store/types';
import { PERSISTENCE_VERSION, STORAGE_KEY, defaultMemberPreferences, initialAuthState, initialUiState } from '../store/types';
import type { MemberPreferences, UiState } from '../types';

function isBrowser(): boolean {
  return typeof globalThis !== 'undefined' && 'localStorage' in globalThis;
}

export function createDefaultPersistedState(
  seedEntities: Pick<
    EntityCollections,
    'initiatives' | 'tasks' | 'blockers' | 'escalations' | 'meetings' | 'actionItems' | 'reports'
  >,
): PersistedState {
  return {
    version: PERSISTENCE_VERSION,
    currentMemberId: initialAuthState.currentMemberId,
    memberPreferences: {
      [initialAuthState.currentMemberId]: { ...defaultMemberPreferences },
    },
    ui: structuredClone(initialUiState),
    entities: {
      initiatives: { ...seedEntities.initiatives },
      tasks: { ...seedEntities.tasks },
      blockers: { ...seedEntities.blockers },
      escalations: { ...seedEntities.escalations },
      meetings: { ...seedEntities.meetings },
      actionItems: { ...seedEntities.actionItems },
      reports: { ...seedEntities.reports },
    },
  };
}

export function loadPersistedState(fallback: PersistedState): PersistedState {
  if (!isBrowser()) {
    return fallback;
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return fallback;
    }

    const parsed = JSON.parse(raw) as PersistedState;
    if (parsed.version !== PERSISTENCE_VERSION) {
      return fallback;
    }

    return {
      ...fallback,
      ...parsed,
      ui: { ...fallback.ui, ...parsed.ui, readNotificationIds: parsed.ui?.readNotificationIds ?? fallback.ui.readNotificationIds },
      memberPreferences: { ...fallback.memberPreferences, ...parsed.memberPreferences },
      entities: {
        initiatives: { ...fallback.entities.initiatives, ...parsed.entities?.initiatives },
        tasks: { ...fallback.entities.tasks, ...parsed.entities?.tasks },
        blockers: { ...fallback.entities.blockers, ...parsed.entities?.blockers },
        escalations: { ...fallback.entities.escalations, ...parsed.entities?.escalations },
        meetings: { ...fallback.entities.meetings, ...parsed.entities?.meetings },
        actionItems: { ...fallback.entities.actionItems, ...parsed.entities?.actionItems },
        reports: { ...fallback.entities.reports, ...parsed.entities?.reports },
      },
    };
  } catch {
    return fallback;
  }
}

export function savePersistedState(state: {
  currentMemberId: string;
  memberPreferences: Record<string, MemberPreferences>;
  ui: UiState;
  entities: PersistedEntities;
}): void {
  if (!isBrowser()) {
    return;
  }

  const payload: PersistedState = {
    version: PERSISTENCE_VERSION,
    currentMemberId: state.currentMemberId,
    memberPreferences: state.memberPreferences,
    ui: state.ui,
    entities: {
      initiatives: state.entities.initiatives,
      tasks: state.entities.tasks,
      blockers: state.entities.blockers,
      escalations: state.entities.escalations,
      meetings: state.entities.meetings,
      actionItems: state.entities.actionItems,
      reports: state.entities.reports,
    },
  };

  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

export function clearPersistedState(): void {
  if (!isBrowser()) {
    return;
  }
  localStorage.removeItem(STORAGE_KEY);
}

export function extractPersistedEntities(entities: EntityCollections): PersistedEntities {
  return {
    initiatives: entities.initiatives,
    tasks: entities.tasks,
    blockers: entities.blockers,
    escalations: entities.escalations,
    meetings: entities.meetings,
    actionItems: entities.actionItems,
    reports: entities.reports,
  };
}
