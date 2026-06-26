import type {
  ActionItem,
  Blocker,
  Comment,
  Dependency,
  Department,
  Escalation,
  Initiative,
  Meeting,
  Member,
  Milestone,
  Report,
  Risk,
  Task,
  Team,
  TeamMemberAllocation,
  Workstream,
} from '../types';

/** Normalized entity collections keyed by ID */
export interface EntityCollections {
  departments: Record<string, Department>;
  members: Record<string, Member>;
  initiatives: Record<string, Initiative>;
  workstreams: Record<string, Workstream>;
  tasks: Record<string, Task>;
  blockers: Record<string, Blocker>;
  dependencies: Record<string, Dependency>;
  comments: Record<string, Comment>;
  teams: Record<string, Team>;
  teamMemberAllocations: Record<string, TeamMemberAllocation>;
  milestones: Record<string, Milestone>;
  risks: Record<string, Risk>;
  escalations: Record<string, Escalation>;
  meetings: Record<string, Meeting>;
  actionItems: Record<string, ActionItem>;
  reports: Record<string, Report>;
}
