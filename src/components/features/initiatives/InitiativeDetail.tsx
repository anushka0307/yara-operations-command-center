'use client';

import { useState } from 'react';
import { notFound } from 'next/navigation';
import { Pencil } from 'lucide-react';
import { Card, CardHeader } from '@/components/features/shared/Card';
import { EntityLink } from '@/components/features/shared/EntityLink';
import { InitiativeEditModal } from '@/components/features/initiatives/InitiativeEditModal';
import { InitiativeTabNav } from '@/components/features/shared/InitiativeTabNav';
import { MemberLink } from '@/components/features/shared/MemberLink';
import { MilestoneButton } from '@/components/features/shared/MilestoneButton';
import { ProgressBar } from '@/components/features/shared/ProgressBar';
import { HealthBadge } from '@/components/ui/HealthBadge';
import { PriorityBadge } from '@/components/ui/PriorityBadge';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { PageContainer } from '@/components/ui/PageContainer';
import { formatDate, getMemberName } from '@/lib/entities';
import { useAppStore } from '@/store';

interface InitiativeHeaderProps {
  initiativeId: string;
}

export function InitiativeHeader({ initiativeId }: InitiativeHeaderProps) {
  const entities = useAppStore((s) => s.entities);
  const initiative = entities.initiatives[initiativeId];
  const getInitiativeHealthCategory = useAppStore((s) => s.getInitiativeHealthCategory);
  const [editOpen, setEditOpen] = useState(false);

  if (!initiative) {
    notFound();
  }

  return (
    <>
      <div className="mb-2">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="truncate text-xl font-semibold text-slate-900 dark:text-slate-100">{initiative.name}</h2>
              <button
                type="button"
                onClick={() => setEditOpen(true)}
                className="inline-flex items-center gap-1 rounded-md border border-surface-border px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <Pencil className="h-3 w-3" />
                Edit
              </button>
            </div>
          <p className="mt-1 line-clamp-2 max-w-3xl text-sm text-slate-600 dark:text-slate-400">{initiative.objective}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <StatusBadge label={initiative.status} variant={initiative.status === 'blocked' ? 'danger' : 'warning'} />
            <HealthBadge category={getInitiativeHealthCategory(initiativeId)} score={initiative.healthScore.overall} />
            <PriorityBadge priority={initiative.priority} />
            <span className="rounded bg-slate-100 px-2 py-0.5 text-xs capitalize text-slate-700 dark:bg-slate-800 dark:text-slate-300">
              {initiative.phase}
            </span>
          </div>
        </div>
        <div className="shrink-0 text-right text-sm text-slate-600 dark:text-slate-400">
          <p>Owner: <MemberLink memberId={initiative.ownerId} className="text-sm" /></p>
          <p>Priority score: <strong>{initiative.priorityScore}</strong></p>
          <p>{formatDate(initiative.startDate)} – {formatDate(initiative.endDate)}</p>
        </div>
      </div>
      <div className="mt-4 max-w-md">
        <ProgressBar value={initiative.progress} />
      </div>
    </div>
    <InitiativeEditModal initiativeId={initiativeId} open={editOpen} onClose={() => setEditOpen(false)} />
    </>
  );
}

export function InitiativeOverviewTab({ initiativeId }: { initiativeId: string }) {
  const entities = useAppStore((s) => s.entities);
  const initiative = entities.initiatives[initiativeId];
  if (!initiative) notFound();

  const milestones = initiative.milestoneIds.map((id) => entities.milestones[id]).filter(Boolean);
  const risks = initiative.riskIds.map((id) => entities.risks[id]).filter(Boolean);
  const tasks = Object.values(entities.tasks).filter((t) => t.initiativeId === initiativeId);
  const deps = Object.values(entities.dependencies).filter((d) => d.initiativeId === initiativeId);
  const blockers = initiative.blockerIds.map((id) => entities.blockers[id]).filter(Boolean);

  const recentActivity = [
    ...blockers.filter((b) => !b.resolvedAt).map((b) => ({ date: b.createdAt, text: `Blocker: ${b.title}`, id: b.id })),
    ...tasks.filter((t) => t.status === 'blocked').map((t) => ({ date: t.dueDate, text: `Task blocked: ${t.title}`, id: t.id })),
  ].slice(0, 5);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card>
        <CardHeader title="Summary" />
        <dl className="grid grid-cols-2 gap-3 text-sm">
          <dt className="text-slate-500">Budget</dt>
          <dd className="font-medium">${initiative.budget.toLocaleString()}</dd>
          <dt className="text-slate-500">Category</dt>
          <dd className="capitalize">{initiative.category}</dd>
          <dt className="text-slate-500">Phase</dt>
          <dd className="capitalize">{initiative.phase}</dd>
          <dt className="text-slate-500">Health breakdown</dt>
          <dd>Schedule {initiative.healthScore.scheduleAdherence} · Tasks {initiative.healthScore.taskCompletion}</dd>
        </dl>
        <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">{initiative.description}</p>
      </Card>

      <Card>
        <CardHeader title="Timeline" />
        <div className="relative border-l-2 border-slate-200 pl-4 dark:border-slate-700">
          {milestones.map((m) => (
            <div key={m.id} className="mb-4">
              <div className="absolute -left-[5px] mt-1.5 h-2 w-2 rounded-full bg-primary" />
              <MilestoneButton milestoneId={m.id} className="text-sm font-medium text-slate-900 dark:text-slate-100">
                {m.title}
              </MilestoneButton>
              <p className="text-xs text-slate-500">{formatDate(m.dueDate)} · {m.status.replace('_', ' ')}</p>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <CardHeader title="Milestones" />
        <ul className="space-y-2 text-sm">
          {milestones.map((m) => (
            <li key={m.id} className="flex justify-between gap-2">
              <MilestoneButton milestoneId={m.id}>{m.title}</MilestoneButton>
              <StatusBadge label={m.status} variant={m.status === 'missed' ? 'danger' : m.status === 'at_risk' ? 'warning' : 'neutral'} />
            </li>
          ))}
        </ul>
      </Card>

      <Card>
        <CardHeader title="Risks" />
        <ul className="space-y-2 text-sm">
          {risks.map((r) => (
            <li key={r.id}>
              <p className="font-medium">{r.title}</p>
              <p className="text-xs text-slate-500">{r.severity} · Owner: {getMemberName(entities, r.ownerId)}</p>
            </li>
          ))}
        </ul>
      </Card>

      <Card>
        <CardHeader title="Dependencies" />
        <ul className="space-y-2 text-sm">
          {deps.map((d) => {
            const source = entities.tasks[d.sourceTaskId];
            const target = entities.tasks[d.targetTaskId];
            return (
              <li key={d.id}>
                <EntityLink type="task" id={d.sourceTaskId} label={source?.title ?? d.sourceTaskId} /> →{' '}
                <EntityLink type="task" id={d.targetTaskId} label={target?.title ?? d.targetTaskId} />
                <StatusBadge label={d.status} variant={d.status === 'blocked' ? 'danger' : 'neutral'} className="ml-2" />
              </li>
            );
          })}
        </ul>
      </Card>

      <Card>
        <CardHeader title="Recent activity" />
        <ul className="space-y-2 text-sm">
          {recentActivity.map((a) => (
            <li key={a.id} className="text-slate-600 dark:text-slate-400">{a.text}</li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

export function InitiativeDetailLayout({
  initiativeId,
  children,
}: {
  initiativeId: string;
  children: React.ReactNode;
}) {
  return (
    <PageContainer>
      <InitiativeHeader initiativeId={initiativeId} />
      <InitiativeTabNav initiativeId={initiativeId} />
      {children}
    </PageContainer>
  );
}
