import type { MemberRole } from '@/types';

const ROLE_LABELS: Record<MemberRole, string> = {
  management_coordinator: 'Management Coordinator',
  operations_coordinator: 'Operations Coordinator',
  hr_lead: 'HR Lead',
  procurement_manager: 'Procurement Manager',
  technology_lead: 'Technology Lead',
  executive_sponsor: 'Executive Sponsor',
  team_lead: 'Team Lead',
  team_member: 'Team Member',
  leadership: 'Leadership',
};

export function formatMemberRole(role: MemberRole): string {
  return ROLE_LABELS[role];
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export function formatDateTime(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}
