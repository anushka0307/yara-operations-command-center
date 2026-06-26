import type { TaskViewMode } from '../types';

/** Top-level navigation routes aligned with README navigation structure */
export const ROUTES = {
  dashboard: '/',

  initiatives: {
    list: '/initiatives',
    detail: (id: string) => `/initiatives/${id}` as const,
    overview: (id: string) => `/initiatives/${id}` as const,
    tasks: (id: string) => `/initiatives/${id}/tasks` as const,
    teams: (id: string) => `/initiatives/${id}/teams` as const,
    meetings: (id: string) => `/initiatives/${id}/meetings` as const,
    blockers: (id: string) => `/initiatives/${id}/blockers` as const,
    risks: (id: string) => `/initiatives/${id}/risks` as const,
    reports: (id: string) => `/initiatives/${id}/reports` as const,
  },

  tasks: {
    root: '/tasks',
    kanban: '/tasks?view=kanban',
    list: '/tasks?view=list',
    calendar: '/tasks?view=calendar',
    timeline: '/tasks?view=timeline',
    detail: (id: string) => `/tasks/${id}` as const,
    withView: (view: TaskViewMode) => `/tasks?view=${view}` as const,
  },

  teams: {
    list: '/teams',
    detail: (id: string) => `/teams/${id}` as const,
  },

  members: {
    detail: (id: string) => `/members/${id}` as const,
  },

  meetings: {
    list: '/meetings',
    detail: (id: string) => `/meetings/${id}` as const,
  },

  blockers: {
    list: '/blockers',
    detail: (id: string) => `/blockers/${id}` as const,
  },

  escalations: {
    list: '/escalations',
    detail: (id: string) => `/escalations/${id}` as const,
  },

  reports: {
    list: '/reports',
    detail: (id: string) => `/reports/${id}` as const,
    generate: '/reports/generate',
  },

  settings: '/settings',
} as const;

export type RoutePath =
  | typeof ROUTES.dashboard
  | typeof ROUTES.initiatives.list
  | ReturnType<typeof ROUTES.initiatives.detail>
  | ReturnType<typeof ROUTES.tasks.detail>
  | typeof ROUTES.tasks.root
  | typeof ROUTES.teams.list
  | ReturnType<typeof ROUTES.teams.detail>
  | typeof ROUTES.meetings.list
  | ReturnType<typeof ROUTES.meetings.detail>
  | typeof ROUTES.blockers.list
  | ReturnType<typeof ROUTES.blockers.detail>
  | typeof ROUTES.escalations.list
  | ReturnType<typeof ROUTES.escalations.detail>
  | typeof ROUTES.reports.list
  | ReturnType<typeof ROUTES.reports.detail>
  | typeof ROUTES.reports.generate
  | typeof ROUTES.settings;

/** Sidebar navigation items for shell layout */
export const NAV_ITEMS = [
  { label: 'Dashboard', path: ROUTES.dashboard, icon: 'layout-dashboard' },
  { label: 'Initiatives', path: ROUTES.initiatives.list, icon: 'target' },
  { label: 'Tasks', path: ROUTES.tasks.root, icon: 'check-square' },
  { label: 'Teams', path: ROUTES.teams.list, icon: 'users' },
  { label: 'Meetings', path: ROUTES.meetings.list, icon: 'calendar' },
  { label: 'Blockers', path: ROUTES.blockers.list, icon: 'ban' },
  { label: 'Escalations', path: ROUTES.escalations.list, icon: 'alert-triangle' },
  { label: 'Reports', path: ROUTES.reports.list, icon: 'file-text' },
  { label: 'Settings', path: ROUTES.settings, icon: 'settings' },
] as const;

/** Initiative detail tab configuration — order per spec */
export const INITIATIVE_TABS = [
  { label: 'Overview', segment: 'overview', path: ROUTES.initiatives.overview },
  { label: 'Tasks', segment: 'tasks', path: ROUTES.initiatives.tasks },
  { label: 'Teams', segment: 'teams', path: ROUTES.initiatives.teams },
  { label: 'Meetings', segment: 'meetings', path: ROUTES.initiatives.meetings },
  { label: 'Blockers', segment: 'blockers', path: ROUTES.initiatives.blockers },
  { label: 'Risks', segment: 'risks', path: ROUTES.initiatives.risks },
  { label: 'Reports', segment: 'reports', path: ROUTES.initiatives.reports },
] as const;

export type InitiativeTabSegment = (typeof INITIATIVE_TABS)[number]['segment'];

/** App Router file-system route map (Next.js convention) */
export const APP_ROUTER_MAP = {
  'app/page.tsx': 'Dashboard',
  'app/initiatives/page.tsx': 'Initiatives list',
  'app/initiatives/[id]/page.tsx': 'Initiative overview',
  'app/initiatives/[id]/tasks/page.tsx': 'Initiative tasks',
  'app/initiatives/[id]/teams/page.tsx': 'Initiative teams',
  'app/initiatives/[id]/meetings/page.tsx': 'Initiative meetings',
  'app/initiatives/[id]/blockers/page.tsx': 'Initiative blockers',
  'app/initiatives/[id]/risks/page.tsx': 'Initiative risks',
  'app/initiatives/[id]/reports/page.tsx': 'Initiative reports',
  'app/tasks/page.tsx': 'Global tasks (multi-view)',
  'app/tasks/[id]/page.tsx': 'Task detail',
  'app/teams/page.tsx': 'Teams list',
  'app/teams/[id]/page.tsx': 'Team detail',
  'app/members/[id]/page.tsx': 'Member profile',
  'app/meetings/page.tsx': 'Meetings list',
  'app/meetings/[id]/page.tsx': 'Meeting detail',
  'app/blockers/page.tsx': 'Blockers list',
  'app/blockers/[id]/page.tsx': 'Blocker detail',
  'app/escalations/page.tsx': 'Escalations list',
  'app/escalations/[id]/page.tsx': 'Escalation detail',
  'app/reports/page.tsx': 'Reports list',
  'app/reports/[id]/page.tsx': 'Report detail',
  'app/reports/generate/page.tsx': 'Report generator',
  'app/settings/page.tsx': 'Settings',
} as const;
