import type {
  ActionItemStatus,
  BlockerSeverity,
  DependencyStatus,
  DependencyType,
  EscalationSeverity,
  EscalationStatus,
  EscalationType,
  InitiativeCategory,
  InitiativePhase,
  InitiativeStatus,
  MeetingStatus,
  MemberRole,
  MilestoneStatus,
  Priority,
  ReportType,
  RiskSeverity,
  RiskStatus,
  TaskStatus,
  TaskViewMode,
  WorkstreamStatus,
} from './enums';

/** ISO 8601 date string (YYYY-MM-DD) */
export type DateString = string;

/** ISO 8601 datetime string */
export type DateTimeString = string;

export interface Department {
  id: string;
  name: string;
}

export interface Member {
  id: string;
  name: string;
  email: string;
  role: MemberRole;
  departmentId: string;
  teamIds: string[];
  avatarUrl?: string;
  title: string;
  /** Display label for persona switching */
  personaLabel: string;
}

export interface MemberPreferences {
  defaultTaskView: TaskViewMode;
  dashboardCompact: boolean;
  emailNotifications: boolean;
  escalationAlerts: boolean;
  theme: 'light' | 'dark';
}

export interface HealthScoreBreakdown {
  scheduleAdherence: number;
  taskCompletion: number;
  blockers: number;
  escalations: number;
  teamCapacity: number;
  riskLevel: number;
  /** Weighted composite score 0–100 */
  overall: number;
}

export interface Initiative {
  id: string;
  name: string;
  description: string;
  objective: string;
  category: InitiativeCategory;
  phase: InitiativePhase;
  priority: Priority;
  /** Strategic importance score 0–100 (independent of health) */
  priorityScore: number;
  ownerId: string;
  departmentIds: string[];
  startDate: DateString;
  endDate: DateString;
  budget: number;
  /** Progress percentage 0–100 */
  progress: number;
  healthScore: HealthScoreBreakdown;
  status: InitiativeStatus;
  workstreamIds: string[];
  milestoneIds: string[];
  riskIds: string[];
  blockerIds: string[];
  escalationIds: string[];
  createdAt: DateTimeString;
  updatedAt: DateTimeString;
}

export interface Workstream {
  id: string;
  initiativeId: string;
  name: string;
  description: string;
  ownerId: string;
  status: WorkstreamStatus;
  departmentId: string;
}

export interface Task {
  id: string;
  initiativeId: string;
  workstreamId: string;
  title: string;
  description: string;
  ownerId: string;
  departmentId: string;
  priority: Priority;
  status: TaskStatus;
  startDate: DateString;
  dueDate: DateString;
  /** Estimated effort in hours */
  estimatedEffort: number;
  /** Actual effort logged in hours */
  actualEffort: number;
  dependencyIds: string[];
  blockerIds: string[];
  commentIds: string[];
  tags: string[];
  /** Status before task was blocked — restored when all blockers resolve */
  statusBeforeBlock?: TaskStatus;
}

export interface Blocker {
  id: string;
  title: string;
  description: string;
  initiativeId: string;
  taskId?: string;
  ownerId: string;
  severity: BlockerSeverity;
  createdAt: DateTimeString;
  resolvedAt?: DateTimeString;
  /** Set when blocker is escalated */
  escalationId?: string;
}

export interface Dependency {
  id: string;
  initiativeId: string;
  sourceTaskId: string;
  targetTaskId: string;
  type: DependencyType;
  status: DependencyStatus;
  blockedReason?: string;
  escalationId?: string;
}

export interface Comment {
  id: string;
  taskId: string;
  authorId: string;
  content: string;
  createdAt: DateTimeString;
}

export interface Team {
  id: string;
  name: string;
  departmentId: string;
  leadId: string;
  memberIds: string[];
  /** Total weekly capacity in hours */
  weeklyCapacityHours: number;
  skills: string[];
}

export interface TeamMemberAllocation {
  memberId: string;
  teamId: string;
  /** Allocation percentage 0–100 */
  allocationPercent: number;
  /** Available hours this week */
  availableHours: number;
  /** Assigned hours this week */
  assignedHours: number;
  workloadScore: number;
  skills: string[];
}

export interface Milestone {
  id: string;
  initiativeId: string;
  title: string;
  description: string;
  dueDate: DateString;
  status: MilestoneStatus;
  completedAt?: DateTimeString;
  ownerId: string;
}

export interface Risk {
  id: string;
  initiativeId: string;
  title: string;
  description: string;
  severity: RiskSeverity;
  /** Likelihood score 1–5 */
  likelihood: number;
  mitigationPlan: string;
  ownerId: string;
  status: RiskStatus;
  identifiedAt: DateTimeString;
}

export interface Escalation {
  id: string;
  initiativeId: string;
  type: EscalationType;
  severity: EscalationSeverity;
  status: EscalationStatus;
  ownerId: string;
  dueDate: DateString;
  impact: string;
  resolutionPlan: string;
  relatedEntityType: 'task' | 'dependency' | 'team' | 'milestone' | 'risk' | 'blocker';
  relatedEntityId: string;
  /** Source blocker when escalation originated from blocker flow */
  blockerId?: string;
  title: string;
  description: string;
  createdAt: DateTimeString;
  resolvedAt?: DateTimeString;
}

export interface Meeting {
  id: string;
  initiativeId?: string;
  title: string;
  scheduledAt: DateTimeString;
  /** Duration in minutes */
  durationMinutes: number;
  participantIds: string[];
  agenda: string;
  minutes?: string;
  actionItemIds: string[];
  status: MeetingStatus;
  attendedIds: string[];
}

export interface ActionItem {
  id: string;
  meetingId: string;
  title: string;
  ownerId: string;
  dueDate: DateString;
  status: ActionItemStatus;
  linkedTaskId?: string;
}

export interface ReportMetrics {
  completionRate: number;
  delayCount: number;
  openRisks: number;
  openEscalations: number;
  openBlockers: number;
  overdueTasks: number;
  workloadDistribution: Record<string, number>;
  escalationTrend: number;
}

export interface Report {
  id: string;
  type: ReportType;
  title: string;
  generatedAt: DateTimeString;
  periodStart: DateString;
  periodEnd: DateString;
  initiativeId?: string;
  teamId?: string;
  generatedById: string;
  summary: string;
  metrics: ReportMetrics;
}

export interface DashboardKpis {
  activeInitiatives: number;
  completionRate: number;
  overdueTasks: number;
  blockedTasks: number;
  openBlockers: number;
  openEscalations: number;
  teamUtilization: number;
  upcomingDeadlines: number;
}

export interface InitiativeStatusDistribution {
  planning: number;
  in_progress: number;
  at_risk: number;
  blocked: number;
  completed: number;
}

export interface TaskCompletionTrendPoint {
  date: DateString;
  completed: number;
  created: number;
}

export interface TeamWorkloadCell {
  teamId: string;
  memberId: string;
  assignedHours: number;
  capacityHours: number;
  utilizationPercent: number;
}

export interface EscalationSummary {
  bySeverity: Record<EscalationSeverity, number>;
  byType: Record<EscalationType, number>;
  openCount: number;
  resolvedThisWeek: number;
}

/** Filter state shared across list views */
export interface FilterState {
  initiativeId?: string;
  departmentId?: string;
  ownerId?: string;
  teamId?: string;
  priority?: Priority;
  status?: string;
  searchQuery: string;
  dateRange?: { start: string; end: string };
}

/** UI preferences persisted in client state */
export interface UiState {
  sidebarCollapsed: boolean;
  taskViewMode: TaskViewMode;
  activeInitiativeTab: string;
  /** Notification IDs marked as read */
  readNotificationIds: string[];
  filters: {
    initiatives: FilterState;
    tasks: FilterState;
    blockers: FilterState;
    escalations: FilterState;
    meetings: FilterState;
    reports: FilterState;
  };
}
