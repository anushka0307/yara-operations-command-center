/** Shared enumerations for the Yara Operations Command Center */

export type MemberRole =
  | 'management_coordinator'
  | 'operations_coordinator'
  | 'hr_lead'
  | 'procurement_manager'
  | 'technology_lead'
  | 'executive_sponsor'
  | 'team_lead'
  | 'team_member'
  | 'leadership';

export type InitiativeCategory =
  | 'event'
  | 'operations'
  | 'procurement'
  | 'recruitment'
  | 'marketing'
  | 'technology'
  | 'compliance';

export type InitiativePhase =
  | 'discovery'
  | 'planning'
  | 'execution'
  | 'stabilization'
  | 'closure';

export type InitiativeStatus =
  | 'planning'
  | 'in_progress'
  | 'at_risk'
  | 'blocked'
  | 'completed';

export type TaskStatus =
  | 'not_started'
  | 'in_progress'
  | 'waiting'
  | 'blocked'
  | 'completed';

export type Priority = 'low' | 'medium' | 'high' | 'critical';

export type DependencyType = 'finish_to_start' | 'start_to_start';

export type DependencyStatus = 'active' | 'blocked' | 'resolved';

export type EscalationType =
  | 'overdue_task'
  | 'blocked_dependency'
  | 'blocked_task'
  | 'capacity_exceeded'
  | 'milestone_slip'
  | 'risk_increase';

export type EscalationSeverity = 'low' | 'medium' | 'high' | 'critical';

export type EscalationStatus = 'open' | 'in_progress' | 'resolved' | 'dismissed';

export type BlockerSeverity = 'low' | 'medium' | 'high' | 'critical';

export type RiskSeverity = 'low' | 'medium' | 'high' | 'critical';

export type RiskStatus = 'identified' | 'mitigating' | 'monitoring' | 'resolved';

export type MilestoneStatus = 'upcoming' | 'at_risk' | 'completed' | 'missed';

export type WorkstreamStatus = 'planning' | 'in_progress' | 'blocked' | 'completed';

export type MeetingStatus = 'scheduled' | 'in_progress' | 'completed' | 'cancelled';

export type ActionItemStatus = 'pending' | 'in_progress' | 'completed' | 'overdue';

export type ReportType =
  | 'weekly_status'
  | 'leadership_summary'
  | 'team_performance'
  | 'initiative_health';

export type HealthCategory = 'green' | 'yellow' | 'red';

export type TaskViewMode = 'kanban' | 'list' | 'calendar' | 'timeline';

export type EntityType =
  | 'initiative'
  | 'task'
  | 'dependency'
  | 'team'
  | 'meeting'
  | 'escalation'
  | 'blocker'
  | 'risk'
  | 'milestone'
  | 'report'
  | 'member';

export const DEPARTMENT_NAMES = [
  'Operations',
  'HR',
  'Finance',
  'Procurement',
  'Marketing',
  'Technology',
] as const;

export type DepartmentName = (typeof DEPARTMENT_NAMES)[number];

export const INITIATIVE_NAMES = [
  'Annual Conference',
  'Vendor Onboarding',
  'Recruitment Drive',
  'Sustainability Campaign',
  'Product Launch',
] as const;

export type InitiativeName = (typeof INITIATIVE_NAMES)[number];

/** Personas available for demo persona switching */
export const DEMO_PERSONAS = [
  'member-sarah-chen',
  'member-jordan-lee',
  'member-priya-nair',
  'member-marcus-reed',
  'member-james-okonkwo',
  'member-olivia-grant',
] as const;

export type DemoPersonaId = (typeof DEMO_PERSONAS)[number];
