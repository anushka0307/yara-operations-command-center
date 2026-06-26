import type { EntityCollections } from '@/store/entities';
import type {
  Blocker,
  BlockerSeverity,
  Initiative,
  InitiativeCategory,
  Meeting,
  Priority,
  Report,
  ReportType,
  Task,
} from '@/types';
import type { DashboardKpis } from '@/types';

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}`;
}

export function defaultHealthScore(overall = 75) {
  return {
    scheduleAdherence: overall,
    taskCompletion: overall,
    blockers: overall,
    escalations: overall,
    teamCapacity: overall,
    riskLevel: overall,
    overall,
  };
}

export function createInitiativeEntity(input: {
  name: string;
  objective: string;
  ownerId: string;
  category: InitiativeCategory;
  departmentIds: string[];
}): Initiative {
  const now = new Date().toISOString();
  return {
    id: generateId('init'),
    name: input.name,
    description: input.objective,
    objective: input.objective,
    category: input.category,
    phase: 'planning',
    priority: 'medium',
    priorityScore: 60,
    ownerId: input.ownerId,
    departmentIds: input.departmentIds,
    startDate: now.slice(0, 10),
    endDate: '2026-12-31',
    budget: 0,
    progress: 0,
    healthScore: defaultHealthScore(80),
    status: 'planning',
    workstreamIds: [],
    milestoneIds: [],
    riskIds: [],
    blockerIds: [],
    escalationIds: [],
    createdAt: now,
    updatedAt: now,
  };
}

export function createTaskEntity(
  entities: EntityCollections,
  input: {
    title: string;
    description: string;
    initiativeId: string;
    ownerId: string;
    priority: Priority;
    dueDate: string;
  },
): Task {
  const initiative = entities.initiatives[input.initiativeId];
  const workstreamId =
    initiative?.workstreamIds[0] ??
    Object.values(entities.workstreams).find((w) => w.initiativeId === input.initiativeId)?.id ??
    Object.values(entities.workstreams)[0]?.id ??
    'ws-conf-venue';
  const departmentId =
    entities.members[input.ownerId]?.departmentId ?? initiative?.departmentIds[0] ?? 'dept-ops';

  return {
    id: generateId('task'),
    initiativeId: input.initiativeId,
    workstreamId,
    title: input.title,
    description: input.description,
    ownerId: input.ownerId,
    departmentId,
    priority: input.priority,
    status: 'not_started',
    startDate: new Date().toISOString().slice(0, 10),
    dueDate: input.dueDate,
    estimatedEffort: 8,
    actualEffort: 0,
    dependencyIds: [],
    blockerIds: [],
    commentIds: [],
    tags: [],
  };
}

export function createBlockerEntity(input: {
  title: string;
  description: string;
  initiativeId: string;
  ownerId: string;
  severity: BlockerSeverity;
  taskId?: string;
}): Blocker {
  return {
    id: generateId('block'),
    title: input.title,
    description: input.description,
    initiativeId: input.initiativeId,
    taskId: input.taskId,
    ownerId: input.ownerId,
    severity: input.severity,
    createdAt: new Date().toISOString(),
  };
}

export function createMeetingEntity(input: {
  title: string;
  initiativeId?: string;
  scheduledAt: string;
  durationMinutes: number;
  participantIds: string[];
  agenda: string;
}): Meeting {
  return {
    id: generateId('mtg'),
    initiativeId: input.initiativeId,
    title: input.title,
    scheduledAt: input.scheduledAt,
    durationMinutes: input.durationMinutes,
    participantIds: input.participantIds,
    agenda: input.agenda,
    actionItemIds: [],
    status: 'scheduled',
    attendedIds: [],
  };
}

export function createReportEntity(input: {
  type: ReportType;
  periodStart: string;
  periodEnd: string;
  initiativeId?: string;
  generatedById: string;
  kpis: DashboardKpis;
  entities: EntityCollections;
  getTeamUtilization: (teamId: string) => number;
}): Report {
  const typeLabels: Record<ReportType, string> = {
    weekly_status: 'Weekly Status',
    leadership_summary: 'Leadership Summary',
    initiative_health: 'Initiative Health',
    team_performance: 'Team Performance',
  };

  return {
    id: generateId('rpt'),
    type: input.type,
    title: `${typeLabels[input.type]} — ${input.periodStart} to ${input.periodEnd}`,
    generatedAt: new Date().toISOString(),
    periodStart: input.periodStart,
    periodEnd: input.periodEnd,
    initiativeId: input.initiativeId,
    generatedById: input.generatedById,
    summary: `Generated report covering ${input.periodStart} to ${input.periodEnd}. ${input.kpis.openEscalations} open escalations, ${input.kpis.openBlockers} open blockers.`,
    metrics: {
      completionRate: input.kpis.completionRate,
      delayCount: input.kpis.overdueTasks,
      openRisks: Object.values(input.entities.risks).filter((r) => r.status !== 'resolved').length,
      openEscalations: input.kpis.openEscalations,
      openBlockers: input.kpis.openBlockers,
      overdueTasks: input.kpis.overdueTasks,
      workloadDistribution: Object.fromEntries(
        Object.values(input.entities.teams).map((t) => [t.id, input.getTeamUtilization(t.id)]),
      ),
      escalationTrend: 1,
    },
  };
}
