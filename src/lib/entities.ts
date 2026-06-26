import type { EntityCollections } from '@/store/entities';
import type { EscalationSeverity, BlockerSeverity } from '@/types';
import { REFERENCE_DATE } from '@/store/selectors';

export function getMember(entities: EntityCollections, id: string) {
  return entities.members[id];
}

export function getMemberName(entities: EntityCollections, id: string): string {
  return entities.members[id]?.name ?? 'Unknown';
}

export function getInitiativeName(entities: EntityCollections, id: string): string {
  return entities.initiatives[id]?.name ?? 'Unknown';
}

export function getTeamForMember(entities: EntityCollections, memberId: string) {
  return Object.values(entities.teams).find((t) => t.memberIds.includes(memberId));
}

export function getTeamName(entities: EntityCollections, id: string): string {
  return entities.teams[id]?.name ?? 'Unknown';
}

export function getDepartmentName(entities: EntityCollections, id: string): string {
  return entities.departments[id]?.name ?? 'Unknown';
}

export function daysBetween(start: string, end: string): number {
  const s = new Date(start);
  const e = new Date(end);
  return Math.max(0, Math.floor((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24)));
}

export function daysOpen(createdAt: string, resolvedAt?: string): number {
  const end = resolvedAt ?? REFERENCE_DATE;
  return daysBetween(createdAt.slice(0, 10), end.slice(0, 10));
}

export function formatDate(date: string): string {
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(
    new Date(date),
  );
}

export function formatShortDate(date: string): string {
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(new Date(date));
}

const SEVERITY_ORDER: Record<EscalationSeverity | BlockerSeverity, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
};

export function compareSeverity<T extends { severity: EscalationSeverity | BlockerSeverity }>(a: T, b: T): number {
  return SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity];
}

export function taskStatuses(): { value: string; label: string }[] {
  return [
    { value: 'not_started', label: 'Not Started' },
    { value: 'in_progress', label: 'In Progress' },
    { value: 'waiting', label: 'Waiting' },
    { value: 'blocked', label: 'Blocked' },
    { value: 'completed', label: 'Completed' },
  ];
}

export function initiativeStatuses(): { value: string; label: string }[] {
  return [
    { value: 'planning', label: 'Planning' },
    { value: 'in_progress', label: 'In Progress' },
    { value: 'at_risk', label: 'At Risk' },
    { value: 'blocked', label: 'Blocked' },
    { value: 'completed', label: 'Completed' },
  ];
}
