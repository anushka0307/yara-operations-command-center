import type {
  Blocker,
  DashboardKpis,
  DateString,
  Escalation,
  EscalationSummary,
  HealthCategory,
  Initiative,
  InitiativeStatusDistribution,
  Member,
  Milestone,
  Task,
  TaskCompletionTrendPoint,
  TeamWorkloadCell,
} from '../types';
import type { EntityCollections } from './entities';

/** Reference date for overdue detection in demo (matches seed "today") */
export const REFERENCE_DATE: DateString = '2026-06-21';

export function valuesOf<T>(record: Record<string, T>): T[] {
  return Object.values(record);
}

export function isTaskOverdue(task: Task, today: DateString = REFERENCE_DATE): boolean {
  return task.status !== 'completed' && task.dueDate < today;
}

export function isBlockerOpen(blocker: Blocker): boolean {
  return blocker.resolvedAt === undefined;
}

export function isEscalationOpen(escalation: Escalation): boolean {
  return escalation.status === 'open' || escalation.status === 'in_progress';
}

export function getHealthCategory(score: number): HealthCategory {
  if (score >= 75) return 'green';
  if (score >= 50) return 'yellow';
  return 'red';
}

export function createSelectors(getEntities: () => EntityCollections, getCurrentMemberId: () => string) {
  const getCurrentMember = (): Member => {
    const entities = getEntities();
    const member = entities.members[getCurrentMemberId()];
    if (!member) {
      throw new Error(`Member not found: ${getCurrentMemberId()}`);
    }
    return member;
  };

  const getInitiativeById = (id: string): Initiative | undefined =>
    getEntities().initiatives[id];

  const getTasksByInitiative = (initiativeId: string): Task[] =>
    valuesOf(getEntities().tasks).filter((t) => t.initiativeId === initiativeId);

  const getTasksByOwner = (ownerId: string): Task[] =>
    valuesOf(getEntities().tasks).filter((t) => t.ownerId === ownerId);

  const getOverdueTasks = (today: DateString = REFERENCE_DATE): Task[] =>
    valuesOf(getEntities().tasks).filter((t) => isTaskOverdue(t, today));

  const getBlockedTasks = (): Task[] =>
    valuesOf(getEntities().tasks).filter((t) => t.status === 'blocked');

  const getOpenBlockers = (): Blocker[] =>
    valuesOf(getEntities().blockers).filter(isBlockerOpen);

  const getBlockersByInitiative = (initiativeId: string): Blocker[] =>
    valuesOf(getEntities().blockers).filter(
      (b) => b.initiativeId === initiativeId && isBlockerOpen(b),
    );

  const getOpenEscalations = (): Escalation[] =>
    valuesOf(getEntities().escalations).filter(isEscalationOpen);

  const getEscalationsByInitiative = (initiativeId: string): Escalation[] =>
    valuesOf(getEntities().escalations).filter((e) => e.initiativeId === initiativeId);

  const getInitiativeHealthCategory = (initiativeId: string): HealthCategory => {
    const initiative = getInitiativeById(initiativeId);
    if (!initiative) return 'red';
    return getHealthCategory(initiative.healthScore.overall);
  };

  const getTeamUtilization = (teamId: string): number => {
    const allocations = valuesOf(getEntities().teamMemberAllocations).filter(
      (a) => a.teamId === teamId,
    );
    if (allocations.length === 0) return 0;
    return Math.round(
      allocations.reduce((sum, a) => sum + a.workloadScore, 0) / allocations.length,
    );
  };

  const getUpcomingMilestones = (): Milestone[] =>
    valuesOf(getEntities().milestones).filter(
      (m) => m.status === 'upcoming' || m.status === 'at_risk',
    );

  const getDashboardKpis = (today: DateString = REFERENCE_DATE): DashboardKpis => {
    const entities = getEntities();
    const initiatives = valuesOf(entities.initiatives);
    const tasks = valuesOf(entities.tasks);
    const escalations = valuesOf(entities.escalations);
    const blockers = valuesOf(entities.blockers);
    const milestones = valuesOf(entities.milestones);
    const allocations = valuesOf(entities.teamMemberAllocations);

    return {
      activeInitiatives: initiatives.filter((i) => i.status !== 'completed').length,
      completionRate: tasks.length
        ? Math.round((tasks.filter((t) => t.status === 'completed').length / tasks.length) * 100)
        : 0,
      overdueTasks: tasks.filter((t) => isTaskOverdue(t, today)).length,
      blockedTasks: tasks.filter((t) => t.status === 'blocked').length,
      openBlockers: blockers.filter(isBlockerOpen).length,
      openEscalations: escalations.filter(isEscalationOpen).length,
      teamUtilization: allocations.length
        ? Math.round(allocations.reduce((sum, a) => sum + a.workloadScore, 0) / allocations.length)
        : 0,
      upcomingDeadlines: milestones.filter(
        (m) => m.status === 'upcoming' || m.status === 'at_risk',
      ).length,
    };
  };

  const getInitiativeStatusDistribution = (): InitiativeStatusDistribution => {
    const initiatives = valuesOf(getEntities().initiatives);
    return {
      planning: initiatives.filter((i) => i.status === 'planning').length,
      in_progress: initiatives.filter((i) => i.status === 'in_progress').length,
      at_risk: initiatives.filter((i) => i.status === 'at_risk').length,
      blocked: initiatives.filter((i) => i.status === 'blocked').length,
      completed: initiatives.filter((i) => i.status === 'completed').length,
    };
  };

  const getTaskCompletionTrend = (): TaskCompletionTrendPoint[] => [
    { date: '2026-06-14', completed: 2, created: 0 },
    { date: '2026-06-15', completed: 1, created: 1 },
    { date: '2026-06-16', completed: 0, created: 0 },
    { date: '2026-06-17', completed: 1, created: 0 },
    { date: '2026-06-18', completed: 2, created: 1 },
    { date: '2026-06-19', completed: 1, created: 0 },
    { date: '2026-06-20', completed: 0, created: 0 },
  ];

  const getTeamWorkloadHeatmap = (): TeamWorkloadCell[] =>
    valuesOf(getEntities().teamMemberAllocations).map((a) => ({
      teamId: a.teamId,
      memberId: a.memberId,
      assignedHours: a.assignedHours,
      capacityHours: 40,
      utilizationPercent: a.workloadScore,
    }));

  const getEscalationSummary = (): EscalationSummary => {
    const escalations = valuesOf(getEntities().escalations);
    return {
      bySeverity: {
        low: escalations.filter((e) => e.severity === 'low').length,
        medium: escalations.filter((e) => e.severity === 'medium').length,
        high: escalations.filter((e) => e.severity === 'high').length,
        critical: escalations.filter((e) => e.severity === 'critical').length,
      },
      byType: {
        overdue_task: escalations.filter((e) => e.type === 'overdue_task').length,
        blocked_dependency: escalations.filter((e) => e.type === 'blocked_dependency').length,
        blocked_task: escalations.filter((e) => e.type === 'blocked_task').length,
        capacity_exceeded: escalations.filter((e) => e.type === 'capacity_exceeded').length,
        milestone_slip: escalations.filter((e) => e.type === 'milestone_slip').length,
        risk_increase: escalations.filter((e) => e.type === 'risk_increase').length,
      },
      openCount: escalations.filter(isEscalationOpen).length,
      resolvedThisWeek: escalations.filter((e) => e.status === 'resolved').length,
    };
  };

  return {
    getCurrentMember,
    getInitiativeById,
    getTasksByInitiative,
    getTasksByOwner,
    getOverdueTasks,
    getBlockedTasks,
    getOpenBlockers,
    getBlockersByInitiative,
    getOpenEscalations,
    getEscalationsByInitiative,
    getInitiativeHealthCategory,
    getTeamUtilization,
    getUpcomingMilestones,
    getDashboardKpis,
    getInitiativeStatusDistribution,
    getTaskCompletionTrend,
    getTeamWorkloadHeatmap,
    getEscalationSummary,
    isTaskOverdue,
    isBlockerOpen,
    isEscalationOpen,
    getHealthCategory,
  };
}

export type AppSelectors = ReturnType<typeof createSelectors>;
