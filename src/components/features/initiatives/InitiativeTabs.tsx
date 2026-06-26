'use client';

import { Card, CardHeader } from '@/components/features/shared/Card';
import { EntityLink } from '@/components/features/shared/EntityLink';
import { WorkloadHeatmap } from '@/components/features/shared/WorkloadHeatmap';
import { EmptyState } from '@/components/ui/EmptyState';
import { PriorityBadge } from '@/components/ui/PriorityBadge';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { TableScroll } from '@/components/ui/TableScroll';
import { formatDate, getMemberName, compareSeverity } from '@/lib/entities';
import type { Report } from '@/types';
import { useAppStore } from '@/store';
import { useEntitiesDerived } from '@/hooks/useStoreDerived';
import {
  Ban,
  Calendar,
  CheckSquare,
  FileText,
  ShieldAlert,
  Users,
} from 'lucide-react';

export function InitiativeTasksTab({ initiativeId }: { initiativeId: string }) {
  const entities = useAppStore((s) => s.entities);
  const tasks = Object.values(entities.tasks).filter((t) => t.initiativeId === initiativeId);

  return (
    <Card>
      <CardHeader title={`Tasks (${tasks.length})`} />
      {tasks.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="No tasks for this initiative"
          description="Tasks linked to this initiative will appear here."
          className="py-10"
        />
      ) : (
        <TableScroll minWidth="640px">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-slate-500">
                <th className="pb-2">Task</th>
                <th className="pb-2">Owner</th>
                <th className="pb-2">Status</th>
                <th className="pb-2">Due</th>
                <th className="pb-2">Priority</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((t) => (
                <tr key={t.id} className="border-b border-surface-border dark:border-slate-800">
                  <td className="py-2"><EntityLink type="task" id={t.id} label={t.title} /></td>
                  <td className="py-2">{getMemberName(entities, t.ownerId)}</td>
                  <td className="py-2"><StatusBadge label={t.status} variant={t.status === 'blocked' ? 'danger' : 'neutral'} /></td>
                  <td className="py-2">{formatDate(t.dueDate)}</td>
                  <td className="py-2"><PriorityBadge priority={t.priority} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableScroll>
      )}
    </Card>
  );
}

export function InitiativeTeamsTab({ initiativeId }: { initiativeId: string }) {
  const entities = useAppStore((s) => s.entities);
  const getTeamUtilization = useAppStore((s) => s.getTeamUtilization);
  const initiative = entities.initiatives[initiativeId];
  const teams = Object.values(entities.teams).filter((t) =>
    initiative?.departmentIds.includes(t.departmentId),
  );
  const cells = useEntitiesDerived((s) => {
    const init = s.entities.initiatives[initiativeId];
    const teamIds = new Set(
      Object.values(s.entities.teams)
        .filter((t) => init?.departmentIds.includes(t.departmentId))
        .map((t) => t.id),
    );
    return s.getTeamWorkloadHeatmap().filter((c) => teamIds.has(c.teamId));
  }, [initiativeId]);

  if (teams.length === 0) {
    return (
      <EmptyState
        icon={Users}
        title="No teams linked"
        description="Teams in departments associated with this initiative will appear here."
      />
    );
  }

  return (
    <div className="space-y-4">
      {teams.map((team) => (
        <Card key={team.id}>
          <CardHeader title={team.name} />
          <p className="mb-2 text-sm text-slate-600">Lead: {getMemberName(entities, team.leadId)} · Utilization: {getTeamUtilization(team.id)}%</p>
          <EntityLink type="team" id={team.id} label="View team detail" />
        </Card>
      ))}
      <Card>
        <CardHeader title="Workload heatmap" />
        <WorkloadHeatmap cells={cells} />
      </Card>
    </div>
  );
}

export function InitiativeMeetingsTab({ initiativeId }: { initiativeId: string }) {
  const entities = useAppStore((s) => s.entities);
  const meetings = Object.values(entities.meetings).filter((m) => m.initiativeId === initiativeId);

  if (meetings.length === 0) {
    return (
      <EmptyState
        icon={Calendar}
        title="No meetings scheduled"
        description="Meetings linked to this initiative will appear here."
      />
    );
  }

  return (
    <div className="grid gap-4">
      {meetings.map((m) => (
        <Card key={m.id}>
          <EntityLink type="meeting" id={m.id} label={m.title} className="text-base" />
          <p className="mt-1 text-sm text-slate-500">{formatDate(m.scheduledAt.slice(0, 10))} · {m.status.replace(/_/g, ' ')}</p>
          <p className="mt-2 line-clamp-2 text-sm text-slate-600">{m.agenda}</p>
        </Card>
      ))}
    </div>
  );
}

export function InitiativeBlockersTab({ initiativeId }: { initiativeId: string }) {
  const entities = useAppStore((s) => s.entities);
  const blockers = useEntitiesDerived(
    (s) => [...s.getBlockersByInitiative(initiativeId)].sort(compareSeverity),
    [initiativeId],
  );

  return (
    <Card>
      {blockers.length === 0 ? (
        <EmptyState
          icon={Ban}
          title="No blockers"
          description="Active blockers for this initiative will appear here."
          className="py-10"
        />
      ) : (
        <TableScroll minWidth="640px">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-slate-500">
                <th className="pb-2">Blocker</th>
                <th className="pb-2">Owner</th>
                <th className="pb-2">Severity</th>
              </tr>
            </thead>
            <tbody>
              {blockers.map((b) => (
                <tr key={b.id} className="border-b dark:border-slate-800">
                  <td className="py-2"><EntityLink type="blocker" id={b.id} label={b.title} /></td>
                  <td className="py-2">{getMemberName(entities, b.ownerId)}</td>
                  <td className="py-2"><StatusBadge label={b.severity} variant="danger" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableScroll>
      )}
    </Card>
  );
}

export function InitiativeRisksTab({ initiativeId }: { initiativeId: string }) {
  const entities = useAppStore((s) => s.entities);
  const initiative = entities.initiatives[initiativeId];
  const risks = initiative?.riskIds.map((id) => entities.risks[id]).filter(Boolean) ?? [];

  if (risks.length === 0) {
    return (
      <EmptyState
        icon={ShieldAlert}
        title="No risks identified"
        description="Risks tracked for this initiative will appear here."
      />
    );
  }

  return (
    <div className="grid gap-4">
      {risks.map((r) => (
        <Card key={r.id}>
          <p className="font-medium">{r.title}</p>
          <p className="mt-1 text-sm text-slate-600">{r.description}</p>
          <p className="mt-2 text-xs text-slate-500">Mitigation: {r.mitigationPlan}</p>
          <div className="mt-2 flex gap-2">
            <StatusBadge label={r.severity} variant="warning" />
            <StatusBadge label={r.status} />
          </div>
        </Card>
      ))}
    </div>
  );
}

export function InitiativeReportsTab({ initiativeId }: { initiativeId: string }) {
  const entities = useAppStore((s) => s.entities);
  const reports = Object.values(entities.reports).filter((r) => r.initiativeId === initiativeId);

  if (reports.length === 0) {
    return (
      <EmptyState
        icon={FileText}
        title="No reports yet"
        description="Reports generated for this initiative will appear here."
      />
    );
  }

  return (
    <div className="grid gap-4">
      {reports.map((r: Report) => (
        <Card key={r.id}>
          <EntityLink type="report" id={r.id} label={r.title} className="text-base" />
          <p className="mt-1 text-sm text-slate-500">{formatDate(r.periodStart)} – {formatDate(r.periodEnd)}</p>
          <p className="mt-2 text-sm">{r.summary}</p>
        </Card>
      ))}
    </div>
  );
}
