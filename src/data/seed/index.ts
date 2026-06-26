import { departments, members, currentMemberId, memberById, departmentById } from './members';
import { teams, teamMemberAllocations, teamById } from './teams';
import { initiatives, workstreams, initiativeById, workstreamById } from './initiatives';
import { tasks, dependencies, comments, taskById, dependencyById, commentById } from './tasks';
import { blockers, blockerById } from './blockers';
import { milestones, risks, escalations, milestoneById, riskById, escalationById } from './risks-escalations';
import { meetings, actionItems, reports, meetingById, actionItemById, reportById } from './meetings-reports';
import type { EntityCollections } from '../../store/entities';

export {
  departments,
  members,
  currentMemberId,
  memberById,
  departmentById,
  teams,
  teamMemberAllocations,
  teamById,
  initiatives,
  workstreams,
  initiativeById,
  workstreamById,
  tasks,
  dependencies,
  comments,
  taskById,
  dependencyById,
  commentById,
  blockers,
  blockerById,
  milestones,
  risks,
  escalations,
  milestoneById,
  riskById,
  escalationById,
  meetings,
  actionItems,
  reports,
  meetingById,
  actionItemById,
  reportById,
};

export const teamMemberAllocationById = Object.fromEntries(
  teamMemberAllocations.map((a) => [`${a.memberId}:${a.teamId}`, a]),
);

/** Normalized entity store ready for hydration */
export const seedEntities: EntityCollections = {
  departments: departmentById,
  members: memberById,
  initiatives: initiativeById,
  workstreams: workstreamById,
  tasks: taskById,
  blockers: blockerById,
  dependencies: dependencyById,
  comments: commentById,
  teams: teamById,
  teamMemberAllocations: teamMemberAllocationById,
  milestones: milestoneById,
  risks: riskById,
  escalations: escalationById,
  meetings: meetingById,
  actionItems: actionItemById,
  reports: reportById,
};

/** Seed data summary for validation */
export const seedSummary = {
  departments: departments.length,
  members: members.length,
  initiatives: initiatives.length,
  workstreams: workstreams.length,
  tasks: tasks.length,
  blockers: blockers.length,
  dependencies: dependencies.length,
  comments: comments.length,
  teams: teams.length,
  milestones: milestones.length,
  risks: risks.length,
  escalations: escalations.length,
  meetings: meetings.length,
  actionItems: actionItems.length,
  reports: reports.length,
};
