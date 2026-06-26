import type { EntityCollections } from '@/store/entities';
import { REFERENCE_DATE } from '@/store/selectors';
import type { Blocker, Escalation, Initiative, Meeting, Report, Task } from '@/types';

export interface MemberProfileData {
  initiatives: Initiative[];
  tasks: Task[];
  openBlockers: Blocker[];
  openEscalations: Escalation[];
  upcomingMeetings: Meeting[];
  reports: Report[];
  workloadScore: number;
  assignedHours: number;
  availableHours: number;
}

export function getMemberProfileData(
  entities: EntityCollections,
  memberId: string,
): MemberProfileData {
  const tasks = Object.values(entities.tasks).filter((t) => t.ownerId === memberId);
  const initiativeIds = new Set([
    ...tasks.map((t) => t.initiativeId),
    ...Object.values(entities.initiatives)
      .filter((i) => i.ownerId === memberId)
      .map((i) => i.id),
  ]);
  const initiatives = [...initiativeIds]
    .map((id) => entities.initiatives[id])
    .filter(Boolean)
    .sort((a, b) => a.name.localeCompare(b.name));

  const openBlockers = Object.values(entities.blockers).filter(
    (b) => !b.resolvedAt && b.ownerId === memberId,
  );
  const openEscalations = Object.values(entities.escalations).filter(
    (e) =>
      e.ownerId === memberId &&
      e.status !== 'resolved' &&
      e.status !== 'dismissed',
  );
  const upcomingMeetings = Object.values(entities.meetings)
    .filter(
      (m) =>
        m.participantIds.includes(memberId) &&
        m.status !== 'completed' &&
        m.status !== 'cancelled' &&
        m.scheduledAt.slice(0, 10) >= REFERENCE_DATE,
    )
    .sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt));
  const reports = Object.values(entities.reports)
    .filter((r) => r.generatedById === memberId)
    .sort((a, b) => b.generatedAt.localeCompare(a.generatedAt));

  const allocations = Object.values(entities.teamMemberAllocations).filter(
    (a) => a.memberId === memberId,
  );
  const workloadScore = allocations.length
    ? Math.round(allocations.reduce((sum, a) => sum + a.workloadScore, 0) / allocations.length)
    : 0;
  const assignedHours = allocations.reduce((sum, a) => sum + a.assignedHours, 0);
  const availableHours = allocations.reduce((sum, a) => sum + a.availableHours, 0);

  return {
    initiatives,
    tasks,
    openBlockers,
    openEscalations,
    upcomingMeetings,
    reports,
    workloadScore,
    assignedHours,
    availableHours,
  };
}

export function formatMemberRole(role: string): string {
  return role.replace(/_/g, ' ');
}
