import type {
  ActionItem,
  Blocker,
  Escalation,
  Initiative,
  Meeting,
  MemberPreferences,
  Report,
  Task,
  UiState,
} from '../types';

/** Entities persisted to localStorage */
export interface PersistedEntities {
  initiatives: Record<string, Initiative>;
  tasks: Record<string, Task>;
  blockers: Record<string, Blocker>;
  escalations: Record<string, Escalation>;
  meetings: Record<string, Meeting>;
  actionItems: Record<string, ActionItem>;
  reports: Record<string, Report>;
}

/** Full persisted snapshot written to localStorage */
export interface PersistedState {
  version: number;
  currentMemberId: string;
  memberPreferences: Record<string, MemberPreferences>;
  ui: UiState;
  entities: PersistedEntities;
}

export const PERSISTENCE_VERSION = 1;
export const STORAGE_KEY = 'yara-ops-command-center';

/** @deprecated Use FilterState from ../types */
export type { FilterState, UiState } from '../types';

/** Auth/session slice */
export interface AuthState {
  currentMemberId: string;
  memberPreferences: Record<string, MemberPreferences>;
}

/** Initial UI state defaults */
export const initialUiState: UiState = {
  sidebarCollapsed: false,
  taskViewMode: 'kanban',
  activeInitiativeTab: 'overview',
  readNotificationIds: [],
  filters: {
    initiatives: { searchQuery: '' },
    tasks: { searchQuery: '' },
    blockers: { searchQuery: '' },
    escalations: { searchQuery: '' },
    meetings: { searchQuery: '' },
    reports: { searchQuery: '' },
  },
};

export const defaultMemberPreferences: MemberPreferences = {
  defaultTaskView: 'kanban',
  dashboardCompact: false,
  emailNotifications: true,
  escalationAlerts: true,
  theme: 'light',
};

export const initialAuthState: AuthState = {
  currentMemberId: 'member-sarah-chen',
  memberPreferences: {},
};
