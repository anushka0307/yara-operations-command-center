import type { Team, TeamMemberAllocation } from '../../types';

export const teams: Team[] = [
  {
    id: 'team-ops-core',
    name: 'Operations Core',
    departmentId: 'dept-ops',
    leadId: 'member-sarah-chen',
    memberIds: ['member-sarah-chen', 'member-amina-hassan', 'member-carlos-mendez'],
    weeklyCapacityHours: 120,
    skills: ['Event Planning', 'Logistics', 'Vendor Coordination'],
  },
  {
    id: 'team-procurement',
    name: 'Procurement',
    departmentId: 'dept-proc',
    leadId: 'member-marcus-reed',
    memberIds: ['member-marcus-reed', 'member-tom-brennan'],
    weeklyCapacityHours: 80,
    skills: ['Vendor Management', 'Contract Negotiation', 'Compliance'],
  },
  {
    id: 'team-hr-talent',
    name: 'HR Talent Acquisition',
    departmentId: 'dept-hr',
    leadId: 'member-priya-nair',
    memberIds: ['member-priya-nair', 'member-lisa-park'],
    weeklyCapacityHours: 80,
    skills: ['Recruiting', 'Onboarding', 'Employer Branding'],
  },
  {
    id: 'team-engineering',
    name: 'Product Engineering',
    departmentId: 'dept-tech',
    leadId: 'member-james-okonkwo',
    memberIds: ['member-james-okonkwo', 'member-raj-mehta'],
    weeklyCapacityHours: 80,
    skills: ['Full-Stack Development', 'DevOps', 'QA'],
  },
  {
    id: 'team-marketing',
    name: 'Marketing & Communications',
    departmentId: 'dept-mkt',
    leadId: 'member-elena-vasquez',
    memberIds: ['member-elena-vasquez', 'member-nina-fischer'],
    weeklyCapacityHours: 80,
    skills: ['Campaign Strategy', 'Content', 'Brand'],
  },
  {
    id: 'team-finance',
    name: 'Finance & Budget',
    departmentId: 'dept-fin',
    leadId: 'member-david-kim',
    memberIds: ['member-david-kim', 'member-emily-wright'],
    weeklyCapacityHours: 80,
    skills: ['Budgeting', 'Forecasting', 'Cost Analysis'],
  },
];

export const teamMemberAllocations: TeamMemberAllocation[] = [
  { memberId: 'member-amina-hassan', teamId: 'team-ops-core', allocationPercent: 90, availableHours: 4, assignedHours: 36, workloadScore: 92, skills: ['Event Planning'] },
  { memberId: 'member-carlos-mendez', teamId: 'team-ops-core', allocationPercent: 85, availableHours: 6, assignedHours: 34, workloadScore: 88, skills: ['Logistics'] },
  { memberId: 'member-tom-brennan', teamId: 'team-procurement', allocationPercent: 95, availableHours: 2, assignedHours: 38, workloadScore: 95, skills: ['Vendor Management'] },
  { memberId: 'member-lisa-park', teamId: 'team-hr-talent', allocationPercent: 100, availableHours: 0, assignedHours: 40, workloadScore: 100, skills: ['Recruiting'] },
  { memberId: 'member-raj-mehta', teamId: 'team-engineering', allocationPercent: 80, availableHours: 8, assignedHours: 32, workloadScore: 80, skills: ['Full-Stack Development'] },
  { memberId: 'member-nina-fischer', teamId: 'team-marketing', allocationPercent: 75, availableHours: 10, assignedHours: 30, workloadScore: 75, skills: ['Campaign Strategy'] },
  { memberId: 'member-emily-wright', teamId: 'team-finance', allocationPercent: 70, availableHours: 12, assignedHours: 28, workloadScore: 70, skills: ['Budgeting'] },
  { memberId: 'member-david-kim', teamId: 'team-finance', allocationPercent: 88, availableHours: 5, assignedHours: 35, workloadScore: 88, skills: ['Forecasting'] },
];

export const teamById = Object.fromEntries(teams.map((t) => [t.id, t]));
