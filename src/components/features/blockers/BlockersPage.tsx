'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardHeader } from '@/components/features/shared/Card';
import { DetailField, DetailGrid, DetailSection } from '@/components/features/shared/DetailSections';
import { EntityLink } from '@/components/features/shared/EntityLink';
import { EntityTimeline, type TimelineEvent } from '@/components/features/shared/EntityTimeline';
import { HorizontalBars } from '@/components/features/shared/HorizontalBars';
import { InitiativeLink } from '@/components/features/shared/InitiativeLink';
import { BlockerInlineActions } from '@/components/features/shared/InlineActions';
import { MemberLink } from '@/components/features/shared/MemberLink';
import { PageContainer } from '@/components/ui/PageContainer';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { TableScroll } from '@/components/ui/TableScroll';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { EntityNotFound } from '@/components/ui/EntityNotFound';
import { EmptyState } from '@/components/ui/EmptyState';
import { useToast } from '@/components/providers/ToastProvider';
import { Ban } from 'lucide-react';
import { compareSeverity, daysOpen, formatDate } from '@/lib/entities';
import { ROUTES } from '@/routes';
import { useAppStore } from '@/store';
import { useEntitiesDerived } from '@/hooks/useStoreDerived';
import type { Escalation } from '@/types';

export function BlockersListPage() {
  const entities = useAppStore((s) => s.entities);
  const openBlockers = useEntitiesDerived((s) => [...s.getOpenBlockers()].sort(compareSeverity));
  const filters = useAppStore((s) => s.ui.filters.blockers);
  const setFilter = useAppStore((s) => s.setFilter);

  const filtered = useMemo(() => {
    const q = filters.searchQuery.toLowerCase();
    if (!q) return openBlockers;
    return openBlockers.filter((b) => b.title.toLowerCase().includes(q));
  }, [openBlockers, filters.searchQuery]);

  const bySeverity = {
    critical: openBlockers.filter((b) => b.severity === 'critical').length,
    high: openBlockers.filter((b) => b.severity === 'high').length,
    medium: openBlockers.filter((b) => b.severity === 'medium').length,
    low: openBlockers.filter((b) => b.severity === 'low').length,
  };

  const aging = [
    { label: '0–7 days', value: openBlockers.filter((b) => daysOpen(b.createdAt) <= 7).length, color: 'bg-green-500' },
    { label: '8–14 days', value: openBlockers.filter((b) => daysOpen(b.createdAt) > 7 && daysOpen(b.createdAt) <= 14).length, color: 'bg-yellow-500' },
    { label: '15+ days', value: openBlockers.filter((b) => daysOpen(b.createdAt) > 14).length, color: 'bg-red-500' },
  ];

  return (
    <PageContainer>
      <SectionHeader title="Blockers" description="Active impediments — resolve or escalate to leadership." />
      <input
        type="search"
        placeholder="Search blockers…"
        value={filters.searchQuery}
        onChange={(e) => setFilter('blockers', { searchQuery: e.target.value })}
        className="mb-4 rounded-md border px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
      />
      <div className="mb-4 grid gap-3 md:grid-cols-2">
        <Card>
          <CardHeader title="By severity" />
          <HorizontalBars items={[
            { label: 'Critical', value: bySeverity.critical, color: 'bg-red-500' },
            { label: 'High', value: bySeverity.high, color: 'bg-orange-500' },
            { label: 'Medium', value: bySeverity.medium, color: 'bg-yellow-500' },
            { label: 'Low', value: bySeverity.low, color: 'bg-slate-400' },
          ]} />
        </Card>
        <Card>
          <CardHeader title="Aging analysis" />
          <HorizontalBars items={aging} />
        </Card>
      </div>
      <Card>
        {filtered.length === 0 ? (
          <EmptyState
            icon={Ban}
            title="No blockers match your filters"
            description="Active blockers will appear here when teams report impediments."
            action={
              filters.searchQuery ? (
                <button
                  type="button"
                  onClick={() => setFilter('blockers', { searchQuery: '' })}
                  className="rounded-md border border-surface-border px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Clear search
                </button>
              ) : undefined
            }
          />
        ) : (
        <TableScroll minWidth="720px">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-slate-500">
              <th className="pb-2">Blocker</th>
              <th className="pb-2">Owner</th>
              <th className="pb-2">Initiative</th>
              <th className="pb-2">Severity</th>
              <th className="pb-2">Days open</th>
              <th className="pb-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((b) => (
              <tr key={b.id} className="border-b dark:border-slate-800">
                <td className="py-2"><EntityLink type="blocker" id={b.id} label={b.title} /></td>
                <td className="py-2"><MemberLink memberId={b.ownerId} /></td>
                <td className="py-2"><InitiativeLink initiativeId={b.initiativeId} /></td>
                <td className="py-2"><StatusBadge label={b.severity} variant="danger" /></td>
                <td className="py-2">{daysOpen(b.createdAt)}</td>
                <td className="py-2"><BlockerInlineActions blockerId={b.id} compact /></td>
              </tr>
            ))}
          </tbody>
        </table>
        </TableScroll>
        )}
      </Card>
    </PageContainer>
  );
}

export function BlockerDetailPage({ blockerId }: { blockerId: string }) {
  const router = useRouter();
  const { showToast } = useToast();
  const entities = useAppStore((s) => s.entities);
  const blocker = entities.blockers[blockerId];
  const resolveBlocker = useAppStore((s) => s.resolveBlocker);
  const escalateBlocker = useAppStore((s) => s.escalateBlocker);
  const [escalating, setEscalating] = useState(false);

  if (!blocker) {
    return (
      <EntityNotFound
        entityLabel="Blocker"
        backHref={ROUTES.blockers.list}
        backLabel="Back to blockers"
        primaryHref={ROUTES.blockers.list}
        primaryLabel="View blockers"
      />
    );
  }

  const task = blocker.taskId ? entities.tasks[blocker.taskId] : undefined;
  const escalation = blocker.escalationId ? entities.escalations[blocker.escalationId] : undefined;
  const isOpen = !blocker.resolvedAt;

  const timeline: TimelineEvent[] = [
    { date: blocker.createdAt, label: 'Blocker reported', description: blocker.description },
    ...(escalation ? [{ date: escalation.createdAt, label: 'Escalated to leadership', description: escalation.title }] : []),
    ...(blocker.resolvedAt ? [{ date: blocker.resolvedAt, label: 'Blocker resolved', description: 'Marked as resolved' }] : []),
  ];

  function handleEscalate() {
    const newEscalation: Escalation = {
      id: `esc-gen-${Date.now()}`,
      initiativeId: blocker.initiativeId,
      type: 'blocked_task',
      severity: blocker.severity === 'critical' ? 'critical' : 'high',
      status: 'open',
      ownerId: blocker.ownerId,
      dueDate: '2026-06-28',
      impact: blocker.description,
      resolutionPlan: 'Escalated from blocker — assign leadership review within 48 hours.',
      relatedEntityType: 'blocker',
      relatedEntityId: blocker.id,
      blockerId: blocker.id,
      title: `Escalated: ${blocker.title}`,
      description: blocker.description,
      createdAt: new Date().toISOString(),
    };
    escalateBlocker(blockerId, newEscalation);
    setEscalating(false);
    showToast('Blocker escalated');
    router.push(ROUTES.escalations.detail(newEscalation.id));
  }

  return (
    <PageContainer>
      <SectionHeader title={blocker.title} description={blocker.description} />
      <div className="mb-4 flex flex-wrap gap-2">
        <StatusBadge label={blocker.severity} variant="danger" />
        {isOpen ? <StatusBadge label="open" variant="warning" /> : <StatusBadge label="resolved" variant="success" />}
        <StatusBadge label={`${daysOpen(blocker.createdAt, blocker.resolvedAt)} days open`} />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <DetailSection title="Overview">
          <DetailGrid>
            <DetailField label="Severity">{blocker.severity}</DetailField>
            <DetailField label="Status">{isOpen ? 'Open' : 'Resolved'}</DetailField>
            <DetailField label="Days open">{daysOpen(blocker.createdAt, blocker.resolvedAt)}</DetailField>
            <DetailField label="Created">{formatDate(blocker.createdAt.slice(0, 10))}</DetailField>
          </DetailGrid>
        </DetailSection>

        <DetailSection title="Ownership">
          <DetailGrid>
            <DetailField label="Owner"><MemberLink memberId={blocker.ownerId} /></DetailField>
            <DetailField label="Initiative"><InitiativeLink initiativeId={blocker.initiativeId} /></DetailField>
            <DetailField label="Initiative owner">
              <MemberLink memberId={entities.initiatives[blocker.initiativeId]?.ownerId ?? blocker.ownerId} />
            </DetailField>
          </DetailGrid>
        </DetailSection>

        <DetailSection title="Related entities" className="lg:col-span-2">
          <DetailGrid>
            {task ? (
              <DetailField label="Related task">
                <EntityLink type="task" id={task.id} label={task.title} />
              </DetailField>
            ) : (
              <DetailField label="Related task">None linked</DetailField>
            )}
            {blocker.escalationId ? (
              <DetailField label="Escalation">
                <EntityLink type="escalation" id={blocker.escalationId} label={escalation?.title ?? 'View escalation'} />
              </DetailField>
            ) : (
              <DetailField label="Escalation">Not escalated</DetailField>
            )}
          </DetailGrid>
        </DetailSection>

        <DetailSection title="Timeline & history">
          <EntityTimeline events={timeline} />
        </DetailSection>

        {isOpen ? (
          <DetailSection title="Available actions">
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  resolveBlocker(blockerId);
                  showToast('Blocker resolved');
                }}
                className="rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700"
              >
                Resolve blocker
              </button>
              {!blocker.escalationId ? (
                <button
                  type="button"
                  onClick={() => (escalating ? handleEscalate() : setEscalating(true))}
                  className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                >
                  {escalating ? 'Confirm escalate' : 'Escalate blocker'}
                </button>
              ) : null}
            </div>
            {escalating ? (
              <p className="mt-3 text-sm text-slate-600">This will create an escalation and link it to this blocker.</p>
            ) : null}
          </DetailSection>
        ) : null}
      </div>
    </PageContainer>
  );
}
