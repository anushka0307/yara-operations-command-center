'use client';

import Link from 'next/link';
import { Card, CardHeader } from '@/components/features/shared/Card';
import { EntityLink } from '@/components/features/shared/EntityLink';
import { InitiativeLink } from '@/components/features/shared/InitiativeLink';
import { ProgressBar } from '@/components/features/shared/ProgressBar';
import { EntityNotFound } from '@/components/ui/EntityNotFound';
import { MemberAvatar } from '@/components/ui/MemberAvatar';
import { PageContainer } from '@/components/ui/PageContainer';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatDate, getDepartmentName } from '@/lib/entities';
import { formatMemberRole, getMemberProfileData } from '@/lib/member-profile';
import { ROUTES } from '@/routes';
import { useAppStore } from '@/store';

export function MemberProfilePage({ memberId }: { memberId: string }) {
  const entities = useAppStore((s) => s.entities);
  const member = entities.members[memberId];

  if (!member) {
    return (
      <EntityNotFound
        entityLabel="Member"
        backHref={ROUTES.teams.list}
        backLabel="Back to teams"
        primaryHref={ROUTES.teams.list}
        primaryLabel="View teams"
      />
    );
  }

  const profile = getMemberProfileData(entities, memberId);
  const activeTasks = profile.tasks.filter((t) => t.status !== 'completed');

  return (
    <PageContainer>
      <SectionHeader
        title={member.name}
        description={`${member.title} · ${formatMemberRole(member.role)}`}
      />

      <div className="mb-6 flex flex-col gap-4 rounded-lg border border-surface-border bg-surface p-5 shadow-sm sm:flex-row sm:items-center dark:border-slate-700 dark:bg-slate-900">
        <MemberAvatar name={member.name} size="lg" />
        <div className="min-w-0 flex-1">
          <p className="text-sm text-slate-600 dark:text-slate-400">{member.email}</p>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Department: {getDepartmentName(entities, member.departmentId)}
          </p>
        </div>
        <div className="grid grid-cols-3 gap-4 text-center sm:gap-6">
          <div>
            <p className="text-xs text-slate-500">Workload</p>
            <p className="text-lg font-semibold">{profile.workloadScore}%</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Assigned</p>
            <p className="text-lg font-semibold">{profile.assignedHours}h</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Available</p>
            <p className="text-lg font-semibold">{profile.availableHours}h</p>
          </div>
        </div>
      </div>

      <div className="mb-4">
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">Capacity utilization</p>
        <ProgressBar value={profile.workloadScore} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title={`Assigned initiatives (${profile.initiatives.length})`} />
          {profile.initiatives.length === 0 ? (
            <p className="text-sm text-slate-500">No initiatives assigned.</p>
          ) : (
            <ul className="space-y-2">
              {profile.initiatives.map((init) => (
                <li key={init.id} className="flex items-center justify-between gap-2 text-sm">
                  <InitiativeLink initiativeId={init.id} />
                  <StatusBadge label={init.status} variant={init.status === 'at_risk' ? 'warning' : 'neutral'} />
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader title={`Assigned tasks (${activeTasks.length} active)`} />
          {activeTasks.length === 0 ? (
            <p className="text-sm text-slate-500">No active tasks.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {activeTasks.slice(0, 8).map((task) => (
                <li key={task.id} className="flex items-center justify-between gap-2">
                  <EntityLink type="task" id={task.id} label={task.title} className="text-sm" />
                  <StatusBadge label={task.status} />
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader title={`Open blockers (${profile.openBlockers.length})`} />
          {profile.openBlockers.length === 0 ? (
            <p className="text-sm text-slate-500">No open blockers.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {profile.openBlockers.map((b) => (
                <li key={b.id}>
                  <EntityLink type="blocker" id={b.id} label={b.title} className="text-sm" />
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader title={`Open escalations (${profile.openEscalations.length})`} />
          {profile.openEscalations.length === 0 ? (
            <p className="text-sm text-slate-500">No open escalations.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {profile.openEscalations.map((e) => (
                <li key={e.id}>
                  <EntityLink type="escalation" id={e.id} label={e.title} className="text-sm" />
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader title={`Upcoming meetings (${profile.upcomingMeetings.length})`} />
          {profile.upcomingMeetings.length === 0 ? (
            <p className="text-sm text-slate-500">No upcoming meetings.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {profile.upcomingMeetings.map((m) => (
                <li key={m.id} className="flex items-center justify-between gap-2">
                  <EntityLink type="meeting" id={m.id} label={m.title} className="text-sm" />
                  <span className="text-xs text-slate-500">{formatDate(m.scheduledAt.slice(0, 10))}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader
            title={`Reports authored (${profile.reports.length})`}
            action={
              profile.reports.length > 0 ? (
                <Link href={ROUTES.reports.list} className="text-xs text-primary hover:underline">
                  View all
                </Link>
              ) : undefined
            }
          />
          {profile.reports.length === 0 ? (
            <p className="text-sm text-slate-500">No reports authored yet.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {profile.reports.slice(0, 5).map((r) => (
                <li key={r.id} className="flex items-center justify-between gap-2">
                  <EntityLink type="report" id={r.id} label={r.title} className="text-sm" />
                  <span className="text-xs text-slate-500">{formatDate(r.generatedAt.slice(0, 10))}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </PageContainer>
  );
}
