'use client';

import { Card, CardHeader } from '@/components/features/shared/Card';
import { EntityLink } from '@/components/features/shared/EntityLink';
import { MemberLink } from '@/components/features/shared/MemberLink';
import { HorizontalBars } from '@/components/features/shared/HorizontalBars';
import { WorkloadHeatmap } from '@/components/features/shared/WorkloadHeatmap';
import { EntityNotFound } from '@/components/ui/EntityNotFound';
import { EmptyState } from '@/components/ui/EmptyState';
import { PageContainer } from '@/components/ui/PageContainer';
import { Users } from 'lucide-react';
import { ROUTES } from '@/routes';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { TableScroll } from '@/components/ui/TableScroll';
import { ProgressBar } from '@/components/features/shared/ProgressBar';
import { getMemberName } from '@/lib/entities';
import { useAppStore } from '@/store';

export function TeamsListPage() {
  const entities = useAppStore((s) => s.entities);
  const teams = Object.values(entities.teams);
  const getTeamUtilization = useAppStore((s) => s.getTeamUtilization);

  return (
    <PageContainer>
      <SectionHeader
        title="Teams"
        description="Capacity, utilization, and workload — who has bandwidth and who is overloaded."
      />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {teams.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No teams found"
            description="Team capacity data will appear here when teams are configured."
            className="md:col-span-2 lg:col-span-3"
          />
        ) : (
          teams.map((team) => {
          const util = getTeamUtilization(team.id);
          return (
            <Card key={team.id}>
              <EntityLink type="team" id={team.id} label={team.name} className="text-base font-semibold" />
              <p className="mt-1 text-sm text-slate-500">Lead: <MemberLink memberId={team.leadId} className="text-sm" /></p>
              <p className="mt-1 text-sm text-slate-500">{team.memberIds.length} members · {team.weeklyCapacityHours}h capacity</p>
              <div className="mt-3">
                <div className="mb-1 flex justify-between text-xs">
                  <span>Utilization</span>
                  <span className={util >= 90 ? 'text-health-red font-medium' : ''}>{util}%</span>
                </div>
                <ProgressBar value={util} showLabel={false} />
              </div>
              <p className="mt-2 text-xs text-slate-500">Skills: {team.skills.join(', ')}</p>
            </Card>
          );
        })
        )}
      </div>
    </PageContainer>
  );
}

export function TeamDetailPage({ teamId }: { teamId: string }) {
  const entities = useAppStore((s) => s.entities);
  const team = entities.teams[teamId];
  const getTeamUtilization = useAppStore((s) => s.getTeamUtilization);
  const allocations = Object.values(entities.teamMemberAllocations).filter((a) => a.teamId === teamId);

  if (!team) {
    return (
      <EntityNotFound
        entityLabel="Team"
        backHref={ROUTES.teams.list}
        backLabel="Back to teams"
        primaryHref={ROUTES.teams.list}
        primaryLabel="View teams"
      />
    );
  }

  const util = getTeamUtilization(teamId);
  const assignedTotal = allocations.reduce((s, a) => s + a.assignedHours, 0);
  const availableTotal = allocations.reduce((s, a) => s + a.availableHours, 0);

  return (
    <PageContainer>
      <SectionHeader title={team.name} description={`${team.skills.join(' · ')}`} />
      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Card padding="sm"><p className="text-xs text-slate-500">Utilization</p><p className="text-2xl font-semibold">{util}%</p></Card>
        <Card padding="sm"><p className="text-xs text-slate-500">Weekly capacity</p><p className="text-2xl font-semibold">{team.weeklyCapacityHours}h</p></Card>
        <Card padding="sm"><p className="text-xs text-slate-500">Assigned</p><p className="text-2xl font-semibold">{assignedTotal}h</p></Card>
        <Card padding="sm"><p className="text-xs text-slate-500">Available</p><p className="text-2xl font-semibold">{availableTotal}h</p></Card>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader title="Members & allocation" />
          <TableScroll minWidth="560px">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-slate-500">
                <th className="pb-2">Member</th>
                <th className="pb-2">Allocation</th>
                <th className="pb-2">Workload</th>
                <th className="pb-2">Available</th>
              </tr>
            </thead>
            <tbody>
              {allocations.map((a) => (
                <tr key={a.memberId} className="border-b dark:border-slate-800">
                  <td className="py-2">
                    <MemberLink memberId={a.memberId} />
                  </td>
                  <td className="py-2">{a.allocationPercent}%</td>
                  <td className="py-2">{a.workloadScore}%</td>
                  <td className="py-2">{a.availableHours}h</td>
                </tr>
              ))}
            </tbody>
          </table>
          </TableScroll>
        </Card>

        <Card>
          <CardHeader title="Workload distribution" />
          <HorizontalBars
            items={allocations.map((a) => ({
              label: getMemberName(entities, a.memberId),
              value: a.workloadScore,
              color: a.workloadScore >= 90 ? 'bg-red-500' : a.workloadScore >= 75 ? 'bg-yellow-500' : 'bg-green-500',
            }))}
          />
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader title="Team utilization heatmap" />
          <WorkloadHeatmap cells={allocations.map((a) => ({
            teamId,
            memberId: a.memberId,
            assignedHours: a.assignedHours,
            capacityHours: 40,
            utilizationPercent: a.workloadScore,
          }))} />
        </Card>
      </div>
    </PageContainer>
  );
}
