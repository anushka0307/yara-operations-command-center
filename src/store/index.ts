import { create } from 'zustand';
import { seedEntities } from '../data/seed';
import {
  createDefaultPersistedState,
  extractPersistedEntities,
  loadPersistedState,
  savePersistedState,
} from '../lib/persistence';
import { persistDebounced, persistImmediately, registerPersistHandler } from '../lib/schedule-persist';
import type {
  ActionItem,
  Blocker,
  Escalation,
  Initiative,
  Meeting,
  MemberPreferences,
  Report,
  Task,
  TaskViewMode,
} from '../types';
import type { EntityCollections } from './entities';
import { createSelectors, type AppSelectors } from './selectors';
import type { FilterState, UiState } from './types';
import {
  defaultMemberPreferences,
  initialAuthState,
  initialUiState,
} from './types';

function taskHasOpenBlockers(entities: EntityCollections, task: Task): boolean {
  return task.blockerIds.some((id) => {
    const blocker = entities.blockers[id];
    return blocker && !blocker.resolvedAt;
  });
}

function resolveLinkedTaskAfterBlocker(entities: EntityCollections, task: Task): Task {
  if (task.status !== 'blocked' || taskHasOpenBlockers(entities, task)) {
    return task;
  }
  const restoredStatus = task.statusBeforeBlock ?? 'in_progress';
  const { statusBeforeBlock: _removed, ...rest } = task;
  return { ...rest, status: restoredStatus };
}

export type { EntityCollections } from './entities';

interface AppStoreState {
  currentMemberId: string;
  memberPreferences: Record<string, MemberPreferences>;
  entities: EntityCollections;
  ui: UiState;
  _hydrated: boolean;
}

interface AppStoreActions {
  hydrate: () => void;
  persist: () => void;
  resetToSeed: () => void;

  setCurrentMember: (memberId: string) => void;
  updateMemberPreferences: (memberId: string, prefs: Partial<MemberPreferences>) => void;

  updateTaskStatus: (taskId: string, status: Task['status']) => void;
  assignTaskOwner: (taskId: string, ownerId: string) => void;

  addInitiative: (initiative: Initiative) => void;
  addTask: (task: Task) => void;
  addBlocker: (blocker: Blocker) => void;
  addMeeting: (meeting: Meeting) => void;

  updateInitiative: (initiativeId: string, patch: Partial<Initiative>) => void;
  updateInitiativeProgress: (initiativeId: string, progress: number) => void;

  resolveBlocker: (blockerId: string) => void;
  escalateBlocker: (blockerId: string, escalation: Escalation) => void;

  resolveEscalation: (escalationId: string, resolutionPlan: string) => void;
  assignEscalationOwner: (escalationId: string, ownerId: string) => void;

  addReport: (report: Report) => void;
  updateMeeting: (meetingId: string, patch: Partial<Meeting>) => void;
  updateActionItemStatus: (actionItemId: string, status: ActionItem['status']) => void;

  setTaskViewMode: (mode: TaskViewMode) => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setActiveInitiativeTab: (tab: string) => void;
  setFilter: (scope: keyof UiState['filters'], filter: Partial<FilterState>) => void;

  markNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: (notificationIds: string[]) => void;
}

export type AppStore = AppStoreState & AppStoreActions & AppSelectors;

const defaultPersisted = createDefaultPersistedState({
  initiatives: seedEntities.initiatives,
  tasks: seedEntities.tasks,
  blockers: seedEntities.blockers,
  escalations: seedEntities.escalations,
  meetings: seedEntities.meetings,
  actionItems: seedEntities.actionItems,
  reports: seedEntities.reports,
});

function buildEntitiesFromPersisted(persisted: ReturnType<typeof loadPersistedState>): EntityCollections {
  return {
    ...seedEntities,
    initiatives: persisted.entities.initiatives,
    tasks: persisted.entities.tasks,
    blockers: persisted.entities.blockers,
    escalations: persisted.entities.escalations,
    meetings: persisted.entities.meetings,
    actionItems: persisted.entities.actionItems ?? seedEntities.actionItems,
    reports: persisted.entities.reports,
  };
}

function createInitialState(): AppStoreState {
  // Always start from seed defaults so SSR and client first paint match.
  // hydrate() merges localStorage after mount.
  return {
    currentMemberId: initialAuthState.currentMemberId,
    memberPreferences: {},
    entities: { ...seedEntities },
    ui: structuredClone(initialUiState),
    _hydrated: false,
  };
}

export const useAppStore = create<AppStore>((set, get) => {
  const selectorFns = createSelectors(
    () => get().entities,
    () => get().currentMemberId,
  );

  const persistCurrent = () => {
    const state = get();
    savePersistedState({
      currentMemberId: state.currentMemberId,
      memberPreferences: state.memberPreferences,
      ui: state.ui,
      entities: extractPersistedEntities(state.entities),
    });
  };

  registerPersistHandler(persistCurrent);

  return {
    ...createInitialState(),
    ...selectorFns,

    hydrate: () => {
      const persisted = loadPersistedState(defaultPersisted);
      set({
        currentMemberId: persisted.currentMemberId,
        memberPreferences: persisted.memberPreferences,
        entities: buildEntitiesFromPersisted(persisted),
        ui: persisted.ui,
        _hydrated: true,
      });
    },

    persist: persistCurrent,

    resetToSeed: () => {
      set({
        currentMemberId: initialAuthState.currentMemberId,
        memberPreferences: {
          [initialAuthState.currentMemberId]: { ...defaultMemberPreferences },
        },
        entities: { ...seedEntities },
        ui: structuredClone(initialUiState),
      });
      persistImmediately();
    },

    setCurrentMember: (memberId) => {
      set((state) => ({
        currentMemberId: memberId,
        memberPreferences: {
          ...state.memberPreferences,
          [memberId]: state.memberPreferences[memberId] ?? { ...defaultMemberPreferences },
        },
      }));
      persistImmediately();
    },

    updateMemberPreferences: (memberId, prefs) => {
      set((state) => ({
        memberPreferences: {
          ...state.memberPreferences,
          [memberId]: {
            ...(state.memberPreferences[memberId] ?? defaultMemberPreferences),
            ...prefs,
          },
        },
      }));
      persistDebounced();
    },

    updateTaskStatus: (taskId, status) => {
      set((state) => {
        const task = state.entities.tasks[taskId];
        if (!task) return state;
        return {
          entities: {
            ...state.entities,
            tasks: {
              ...state.entities.tasks,
              [taskId]: { ...task, status },
            },
          },
        };
      });
      persistImmediately();
    },

    assignTaskOwner: (taskId, ownerId) => {
      set((state) => {
        const task = state.entities.tasks[taskId];
        if (!task) return state;
        return {
          entities: {
            ...state.entities,
            tasks: {
              ...state.entities.tasks,
              [taskId]: { ...task, ownerId },
            },
          },
        };
      });
      persistImmediately();
    },

    addInitiative: (initiative) => {
      set((state) => ({
        entities: {
          ...state.entities,
          initiatives: { ...state.entities.initiatives, [initiative.id]: initiative },
        },
      }));
      persistImmediately();
    },

    addTask: (task) => {
      set((state) => ({
        entities: {
          ...state.entities,
          tasks: { ...state.entities.tasks, [task.id]: task },
        },
      }));
      persistImmediately();
    },

    addBlocker: (blocker) => {
      set((state) => {
        const initiative = state.entities.initiatives[blocker.initiativeId];
        const task = blocker.taskId ? state.entities.tasks[blocker.taskId] : undefined;

        return {
          entities: {
            ...state.entities,
            blockers: { ...state.entities.blockers, [blocker.id]: blocker },
            initiatives: initiative
              ? {
                  ...state.entities.initiatives,
                  [blocker.initiativeId]: {
                    ...initiative,
                    blockerIds: [...initiative.blockerIds, blocker.id],
                    updatedAt: new Date().toISOString(),
                  },
                }
              : state.entities.initiatives,
            tasks: task && blocker.taskId
              ? {
                  ...state.entities.tasks,
                  [blocker.taskId]: {
                    ...task,
                    blockerIds: [...task.blockerIds, blocker.id],
                    ...(task.status !== 'completed'
                      ? task.status !== 'blocked'
                        ? { status: 'blocked' as const, statusBeforeBlock: task.status }
                        : {}
                      : {}),
                  },
                }
              : state.entities.tasks,
          },
        };
      });
      persistImmediately();
    },

    addMeeting: (meeting) => {
      set((state) => ({
        entities: {
          ...state.entities,
          meetings: { ...state.entities.meetings, [meeting.id]: meeting },
        },
      }));
      persistImmediately();
    },

    updateInitiative: (initiativeId, patch) => {
      set((state) => {
        const initiative = state.entities.initiatives[initiativeId];
        if (!initiative) return state;
        return {
          entities: {
            ...state.entities,
            initiatives: {
              ...state.entities.initiatives,
              [initiativeId]: { ...initiative, ...patch, updatedAt: new Date().toISOString() },
            },
          },
        };
      });
      persistImmediately();
    },

    updateInitiativeProgress: (initiativeId, progress) => {
      get().updateInitiative(initiativeId, { progress });
    },

    resolveBlocker: (blockerId) => {
      set((state) => {
        const blocker = state.entities.blockers[blockerId];
        if (!blocker) return state;

        const blockers = {
          ...state.entities.blockers,
          [blockerId]: { ...blocker, resolvedAt: new Date().toISOString() },
        };
        const entitiesAfterBlocker = { ...state.entities, blockers };

        let tasks = state.entities.tasks;
        if (blocker.taskId) {
          const task = tasks[blocker.taskId];
          if (task) {
            const updated = resolveLinkedTaskAfterBlocker(entitiesAfterBlocker, task);
            if (updated !== task) {
              tasks = { ...tasks, [blocker.taskId]: updated };
            }
          }
        }

        return {
          entities: {
            ...entitiesAfterBlocker,
            tasks,
          },
        };
      });
      persistImmediately();
    },

    escalateBlocker: (blockerId, escalation) => {
      set((state) => {
        const blocker = state.entities.blockers[blockerId];
        if (!blocker) return state;
        return {
          entities: {
            ...state.entities,
            blockers: {
              ...state.entities.blockers,
              [blockerId]: { ...blocker, escalationId: escalation.id },
            },
            escalations: {
              ...state.entities.escalations,
              [escalation.id]: escalation,
            },
          },
        };
      });
      persistImmediately();
    },

    resolveEscalation: (escalationId, resolutionPlan) => {
      set((state) => {
        const escalation = state.entities.escalations[escalationId];
        if (!escalation) return state;
        return {
          entities: {
            ...state.entities,
            escalations: {
              ...state.entities.escalations,
              [escalationId]: {
                ...escalation,
                status: 'resolved',
                resolutionPlan,
                resolvedAt: new Date().toISOString(),
              },
            },
          },
        };
      });
      persistImmediately();
    },

    assignEscalationOwner: (escalationId, ownerId) => {
      set((state) => {
        const escalation = state.entities.escalations[escalationId];
        if (!escalation) return state;
        return {
          entities: {
            ...state.entities,
            escalations: {
              ...state.entities.escalations,
              [escalationId]: { ...escalation, ownerId },
            },
          },
        };
      });
      persistImmediately();
    },

    addReport: (report) => {
      set((state) => ({
        entities: {
          ...state.entities,
          reports: { ...state.entities.reports, [report.id]: report },
        },
      }));
      persistImmediately();
    },

    updateMeeting: (meetingId, patch) => {
      set((state) => {
        const meeting = state.entities.meetings[meetingId];
        if (!meeting) return state;
        return {
          entities: {
            ...state.entities,
            meetings: {
              ...state.entities.meetings,
              [meetingId]: { ...meeting, ...patch },
            },
          },
        };
      });
      persistImmediately();
    },

    updateActionItemStatus: (actionItemId, status) => {
      set((state) => {
        const item = state.entities.actionItems[actionItemId];
        if (!item) return state;
        return {
          entities: {
            ...state.entities,
            actionItems: {
              ...state.entities.actionItems,
              [actionItemId]: { ...item, status },
            },
          },
        };
      });
      persistImmediately();
    },

    setTaskViewMode: (mode) => {
      set((state) => ({ ui: { ...state.ui, taskViewMode: mode } }));
      persistDebounced();
    },

    setSidebarCollapsed: (collapsed) => {
      set((state) => ({ ui: { ...state.ui, sidebarCollapsed: collapsed } }));
      persistDebounced();
    },

    setActiveInitiativeTab: (tab) => {
      set((state) => ({ ui: { ...state.ui, activeInitiativeTab: tab } }));
      persistDebounced();
    },

    setFilter: (scope, filter) => {
      set((state) => ({
        ui: {
          ...state.ui,
          filters: {
            ...state.ui.filters,
            [scope]: { ...state.ui.filters[scope], ...filter },
          },
        },
      }));
      persistDebounced();
    },

    markNotificationRead: (notificationId) => {
      set((state) => {
        if (state.ui.readNotificationIds.includes(notificationId)) return state;
        return {
          ui: {
            ...state.ui,
            readNotificationIds: [...state.ui.readNotificationIds, notificationId],
          },
        };
      });
      persistDebounced();
    },

    markAllNotificationsRead: (notificationIds) => {
      set((state) => {
        const merged = new Set([...state.ui.readNotificationIds, ...notificationIds]);
        return {
          ui: {
            ...state.ui,
            readNotificationIds: [...merged],
          },
        };
      });
      persistDebounced();
    },
  };
});

/** Convenience accessor for non-React contexts */
export function getAppState(): AppStore {
  return useAppStore.getState();
}

export function hydrateAppStore(): void {
  useAppStore.getState().hydrate();
}
