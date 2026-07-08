'use client';

import Link from 'next/link';
import { Card, CardHeader } from '@/components/features/shared/Card';
import { HorizontalBars } from '@/components/features/shared/HorizontalBars';
import { WorkloadHeatmap } from '@/components/features/shared/WorkloadHeatmap';
import { EntityLink } from '@/components/features/shared/EntityLink';
import { InitiativeLink } from '@/components/features/shared/InitiativeLink';
import { MemberLink } from '@/components/features/shared/MemberLink';
import { MilestoneButton } from '@/components/features/shared/MilestoneButton';
import { MetricCard } from '@/components/ui/MetricCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { HealthBadge } from '@/components/ui/HealthBadge';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { PageContainer } from '@/components/ui/PageContainer';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { DataTable, TableScroll } from '@/components/ui/TableScroll';
import { formatDate, getMemberName, compareSeverity } from '@/lib/entities';
import { ROUTES } from '@/routes';
import { useAppStore } from '@/store';
import { useEntitiesDerived } from '@/hooks/useStoreDerived';

export function DashboardPage() {
  const entities = useAppStore((s) => s.entities);
  const getInitiativeHealthCategory = useAppStore((s) => s.getInitiativeHealthCategory);
  const kpis = useEntitiesDerived((s) => s.getDashboardKpis());
  const initiatives = useEntitiesDerived((s) => Object.values(s.entities.initiatives));
  const openBlockers = useEntitiesDerived((s) => [...s.getOpenBlockers()].sort(compareSeverity));
  const openEscalations = useEntitiesDerived((s) => [...s.getOpenEscalations()].sort(compareSeverity));
  const milestones = useEntitiesDerived((s) => s.getUpcomingMilestones());
  const trend = useEntitiesDerived((s) => s.getTaskCompletionTrend());
  const escalationSummary = useEntitiesDerived((s) => s.getEscalationSummary());

  const actionItems = [
    ...openEscalations.slice(0, 3).map((e) => ({
      id: e.id,
      type: 'escalation' as const,
      title: e.title,
      ownerId: e.ownerId,
      severity: e.severity,
    })),
    ...openBlockers.slice(0, 3).map((b) => ({
      id: b.id,
      type: 'blocker' as const,
      title: b.title,
      ownerId: b.ownerId,
      severity: b.severity,
    })),
  ].slice(0, 6);

  const trendDelta =
    trend.length >= 2 ? trend[trend.length - 1].completed - trend[trend.length - 2].completed : 0;

  return (
    <PageContainer>
      <SectionHeader
        title="Operations Command Center"
        description="Executive summary — what needs attention, who owns it, and what happens next."
      />

      {/* Critical KPIs — attention first */}
      <section aria-label="Critical metrics" className="mb-6">
        <h3 className="text-meta mb-3 font-semibold uppercase tracking-wider text-slate-500">
          Requires attention
        </h3>
        <div className="grid grid-cols-1 gap-y-3 gap-x-4 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            label="Overdue tasks"
            value={kpis.overdueTasks}
            hint="Past due date"
            tone={kpis.overdueTasks > 0 ? 'danger' : 'success'}
            trend={{
              label: kpis.overdueTasks > 0 ? 'Needs action' : 'On track',
              direction: kpis.overdueTasks > 0 ? 'up' : 'neutral',
            }}
            prominent={kpis.overdueTasks > 0}
          />
          <MetricCard
            label="Open blockers"
            value={kpis.openBlockers}
            hint="Active impediments"
            tone={kpis.openBlockers > 0 ? 'warning' : 'success'}
            trend={{
              label: kpis.openBlockers > 0 ? 'Active' : 'Clear',
              direction: kpis.openBlockers > 0 ? 'up' : 'neutral',
            }}
            prominent={kpis.openBlockers > 0}
          />
          <MetricCard
            label="Open escalations"
            value={kpis.openEscalations}
            hint="Leadership queue"
            tone={kpis.openEscalations > 0 ? 'danger' : 'success'}
            trend={{
              label: kpis.openEscalations > 0 ? 'Escalated' : 'Clear',
              direction: kpis.openEscalations > 0 ? 'up' : 'neutral',
            }}
            prominent={kpis.openEscalations > 0}
          />
          <MetricCard
            label="Blocked tasks"
            value={kpis.blockedTasks}
            hint="Waiting on resolution"
            tone={kpis.blockedTasks > 0 ? 'warning' : 'default'}
            trend={{
              label: kpis.blockedTasks > 0 ? 'Blocked' : 'Flowing',
              direction: 'neutral',
            }}
          />
        </div>
      </section>

      {/* Action center — items requiring attention */}
      <section aria-label="Action center" className="mb-6">
        <Card emphasis padding="md">
          <CardHeader
            title="Action center"
            description="Escalations and blockers that need immediate ownership"
            titleClassName="font-bold"
            action={
              actionItems.length > 0 ? (
                <Link href={ROUTES.escalations.list} className="link-subtle">
                  View queue
                </Link>
              ) : undefined
            }
          />
          {actionItems.length === 0 ? (
            <EmptyState
              title="Nothing urgent right now"
              description="Open blockers and escalations will appear here when they need attention."
              className="border-0 bg-transparent py-6 shadow-none"
            />
          ) : (
            <ul className="divide-y divide-surface-border dark:divide-slate-800">
              {actionItems.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-col gap-1.5 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <EntityLink
                      type={item.type === 'escalation' ? 'escalation' : 'blocker'}
                      id={item.id}
                      label={item.title}
                      className="text-sm"
                    />
                    <p className="text-meta mt-1">
                      {item.type === 'escalation' ? 'Escalation' : 'Blocker'} ·{' '}
                      <MemberLink memberId={item.ownerId} className="text-xs" />
                    </p>
                  </div>
                  <StatusBadge
                    label={item.severity}
                    variant={item.severity === 'critical' ? 'danger' : 'warning'}
                  />
                </li>
              ))}
            </ul>
          )}
        </Card>
      </section>

      {/* Operational KPIs */}
      <section aria-label="Operational metrics" className="mb-6">
        <h3 className="text-meta mb-3 font-semibold uppercase tracking-wider text-slate-500">
          Operational overview
        </h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <MetricCard
            label="Active initiatives"
            value={kpis.activeInitiatives}
            hint="In flight programs"
            tone="info"
          />
          <MetricCard
            label="Completion rate"
            value={`${kpis.completionRate}%`}
            hint="Across all tasks"
            tone={kpis.completionRate >= 70 ? 'success' : 'warning'}
            progress={kpis.completionRate}
          />
          <MetricCard
            label="Team utilization"
            value={`${kpis.teamUtilization}%`}
            hint="Average workload"
            tone={kpis.teamUtilization >= 90 ? 'danger' : kpis.teamUtilization >= 75 ? 'warning' : 'success'}
            progress={kpis.teamUtilization}
          />
        </div>
      </section>

      {/* Initiative health — operational insight */}
      <section aria-label="Initiative health" className="mb-6">
        <Card padding="md">
          <CardHeader
            title="Initiative health matrix"
            description="Status and progress across active programs"
          />
          <TableScroll minWidth="720px">
            <DataTable>
              <thead>
                <tr>
                  <th>Initiative</th>
                  <th>Status</th>
                  <th>Health</th>
                  <th>Priority</th>
                  <th>Owner</th>
                  <th>Progress</th>
                </tr>
              </thead>
              <tbody>
                {initiatives.map((init) => {
                  const health = getInitiativeHealthCategory(init.id);
                  return (
                    <tr key={init.id}>
                      <td>
                        <EntityLink type="initiative" id={init.id} label={init.name} />
                      </td>
                      <td>
                        <StatusBadge
                          label={init.status}
                          variant={
                            init.status === 'blocked'
                              ? 'danger'
                              : init.status === 'at_risk'
                                ? 'warning'
                                : 'neutral'
                          }
                        />
                      </td>
                      <td>
                        <HealthBadge category={health} score={init.healthScore.overall} />
                      </td>
                      <td className="tabular-nums font-medium">{init.priorityScore}</td>
                      <td>
                        <MemberLink memberId={init.ownerId} />
                      </td>
                      <td className="tabular-nums font-medium">{init.progress}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </DataTable>
          </TableScroll>
        </Card>
      </section>

      {/* Charts — operational insights */}
      <section aria-label="Operational insights" className="mb-6 grid gap-5 lg:grid-cols-2">
        <Card padding="md">
          <CardHeader
            title="Team workload heatmap"
            description="Capacity and utilization by team"
            action={
              <Link href={ROUTES.teams.list} className="link-subtle">
                View teams
              </Link>
            }
          />
          <WorkloadHeatmap />
        </Card>

        <Card padding="md">
          <CardHeader
            title="Task completion trend"
            description="Completed tasks over the last 7 days"
            action={
              trendDelta !== 0 ? (
                <span className="text-meta font-medium">
                  {trendDelta > 0 ? '+' : ''}
                  {trendDelta} vs prior day
                </span>
              ) : undefined
            }
          />
          <HorizontalBars
            items={trend.map((p) => ({
              label: formatDate(p.date),
              value: p.completed,
              color: 'bg-primary',
            }))}
          />
        </Card>
      </section>

      {/* Reference information */}
      <section aria-label="Reference information" className="grid gap-5 lg:grid-cols-3">
        <Card padding="md" flat>
          <CardHeader
            title="Open blockers"
            action={
              <Link href={ROUTES.blockers.list} className="link-subtle">
                View all
              </Link>
            }
          />
          {openBlockers.length === 0 ? (
            <p className="text-supporting">No open blockers.</p>
          ) : (
            <ul className="space-y-2">
              {openBlockers.slice(0, 5).map((b) => (
                <li key={b.id} className="flex items-start justify-between gap-3 text-sm">
                  <EntityLink type="blocker" id={b.id} label={b.title} className="text-sm" />
                  <StatusBadge
                    label={b.severity}
                    variant={b.severity === 'critical' ? 'danger' : 'warning'}
                  />
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card padding="md" flat>
          <CardHeader title="Escalation severity" />
          <HorizontalBars
            items={[
              { label: 'Critical', value: escalationSummary.bySeverity.critical, color: 'bg-red-500' },
              { label: 'High', value: escalationSummary.bySeverity.high, color: 'bg-orange-500' },
              { label: 'Medium', value: escalationSummary.bySeverity.medium, color: 'bg-yellow-500' },
              { label: 'Low', value: escalationSummary.bySeverity.low, color: 'bg-slate-400' },
            ]}
          />
        </Card>

        <Card padding="md" flat>
          <CardHeader title="Upcoming milestones" />
          {milestones.length === 0 ? (
            <EmptyState
              title="No upcoming milestones"
              description="Milestone deadlines will show here as initiatives progress."
              className="border-0 bg-transparent py-6 shadow-none"
            />
          ) : (
            <ul className="space-y-3">
              {milestones.slice(0, 5).map((m) => (
                <li key={m.id}>
                  <MilestoneButton milestoneId={m.id} className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    {m.title}
                  </MilestoneButton>
                  <p className="text-meta mt-0.5">
                    <InitiativeLink initiativeId={m.initiativeId} className="text-xs" /> · Due{' '}
                    {formatDate(m.dueDate)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </section>
    </PageContainer>
  );
}
