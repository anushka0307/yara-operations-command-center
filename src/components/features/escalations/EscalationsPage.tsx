'use client';

import { useState } from 'react';
import { Card, CardHeader } from '@/components/features/shared/Card';
import { DetailField, DetailGrid, DetailSection } from '@/components/features/shared/DetailSections';
import { EntityLink } from '@/components/features/shared/EntityLink';
import { EntityTimeline, type TimelineEvent } from '@/components/features/shared/EntityTimeline';
import { HorizontalBars } from '@/components/features/shared/HorizontalBars';
import { EscalationInlineActions } from '@/components/features/shared/InlineActions';
import { InitiativeLink } from '@/components/features/shared/InitiativeLink';
import { MemberLink } from '@/components/features/shared/MemberLink';
import { PageContainer } from '@/components/ui/PageContainer';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { TableScroll } from '@/components/ui/TableScroll';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useToast } from '@/components/providers/ToastProvider';
import { EntityNotFound } from '@/components/ui/EntityNotFound';
import { EmptyState } from '@/components/ui/EmptyState';
import { AlertTriangle } from 'lucide-react';
import { ROUTES } from '@/routes';
import { compareSeverity, formatDate } from '@/lib/entities';
import { useAppStore } from '@/store';
import { useEntitiesDerived } from '@/hooks/useStoreDerived';

const SEVERITY_ORDER = ['critical', 'high', 'medium', 'low'] as const;

export function EscalationsListPage() {
  const escalations = useEntitiesDerived((s) => [...s.getOpenEscalations()].sort(compareSeverity));
  const summary = useEntitiesDerived((s) => s.getEscalationSummary());
  const trend = useEntitiesDerived((s) => s.getTaskCompletionTrend());

  return (
    <PageContainer>
      <SectionHeader title="Escalations" description="Leadership-visible issues requiring resolution plans and owners." />

      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader title="Severity distribution" />
          <HorizontalBars items={SEVERITY_ORDER.map((s) => ({
            label: s.charAt(0).toUpperCase() + s.slice(1),
            value: summary.bySeverity[s],
            color: s === 'critical' ? 'bg-red-500' : s === 'high' ? 'bg-orange-500' : s === 'medium' ? 'bg-yellow-500' : 'bg-slate-400',
          }))} />
        </Card>
        <Card>
          <CardHeader title="Escalation trends (weekly)" />
          <HorizontalBars items={trend.map((p) => ({
            label: formatDate(p.date).slice(0, 6),
            value: p.completed + summary.openCount > 0 ? 1 : 0,
            color: 'bg-primary',
          }))} />
          <p className="mt-2 text-xs text-slate-500">Open: {summary.openCount} · Resolved this week: {summary.resolvedThisWeek}</p>
        </Card>
        <Card>
          <CardHeader title="Resolution time" />
          <p className="text-2xl font-semibold">4.2 days</p>
          <p className="text-sm text-slate-500">Average time to resolve (demo metric)</p>
        </Card>
      </div>

      <Card>
        {escalations.length === 0 ? (
          <EmptyState
            icon={AlertTriangle}
            title="No open escalations"
            description="Leadership-visible issues will appear here when teams escalate blockers or risks."
          />
        ) : (
        <TableScroll minWidth="800px">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-slate-500">
              <th className="pb-2">Escalation</th>
              <th className="pb-2">Severity</th>
              <th className="pb-2">Owner</th>
              <th className="pb-2">Due</th>
              <th className="pb-2">Initiative</th>
              <th className="pb-2">Status</th>
              <th className="pb-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {escalations.map((e) => (
              <tr key={e.id} className="border-b dark:border-slate-800">
                <td className="py-2"><EntityLink type="escalation" id={e.id} label={e.title} /></td>
                <td className="py-2"><StatusBadge label={e.severity} variant={e.severity === 'critical' ? 'danger' : 'warning'} /></td>
                <td className="py-2"><MemberLink memberId={e.ownerId} /></td>
                <td className="py-2">{formatDate(e.dueDate)}</td>
                <td className="py-2"><InitiativeLink initiativeId={e.initiativeId} /></td>
                <td className="py-2"><StatusBadge label={e.status} /></td>
                <td className="py-2">
                  <EscalationInlineActions
                    escalationId={e.id}
                    resolutionPlan={e.resolutionPlan}
                  />
                </td>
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

export function EscalationDetailPage({ escalationId }: { escalationId: string }) {
  const entities = useAppStore((s) => s.entities);
  const escalation = entities.escalations[escalationId];
  const resolveEscalation = useAppStore((s) => s.resolveEscalation);
  const assignEscalationOwner = useAppStore((s) => s.assignEscalationOwner);
  const { showToast } = useToast();
  const [plan, setPlan] = useState(escalation?.resolutionPlan ?? '');

  if (!escalation) {
    return (
      <EntityNotFound
        entityLabel="Escalation"
        backHref={ROUTES.escalations.list}
        backLabel="Back to escalations"
        primaryHref={ROUTES.escalations.list}
        primaryLabel="View escalations"
      />
    );
  }

  const isOpen = escalation.status === 'open' || escalation.status === 'in_progress';
  const blocker = escalation.blockerId ? entities.blockers[escalation.blockerId] : undefined;
  const relatedTask =
    escalation.relatedEntityType === 'task'
      ? entities.tasks[escalation.relatedEntityId]
      : undefined;

  const timeline: TimelineEvent[] = [
    { date: escalation.createdAt, label: 'Escalation opened', description: escalation.impact },
    ...(escalation.resolvedAt
      ? [{ date: escalation.resolvedAt, label: 'Escalation resolved', description: escalation.resolutionPlan }]
      : []),
  ];

  const members = Object.values(entities.members);

  return (
    <PageContainer>
      <SectionHeader title={escalation.title} description={escalation.description} />
      <div className="mb-4 flex gap-2">
        <StatusBadge label={escalation.severity} variant="danger" />
        <StatusBadge label={escalation.type.replace(/_/g, ' ')} />
        <StatusBadge label={escalation.status} variant={isOpen ? 'warning' : 'success'} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <DetailSection title="Overview">
          <DetailGrid>
            <DetailField label="Type">{escalation.type.replace(/_/g, ' ')}</DetailField>
            <DetailField label="Severity">{escalation.severity}</DetailField>
            <DetailField label="Status">{escalation.status}</DetailField>
            <DetailField label="Due date">{formatDate(escalation.dueDate)}</DetailField>
            <DetailField label="Impact">{escalation.impact}</DetailField>
          </DetailGrid>
        </DetailSection>

        <DetailSection title="Ownership">
          <DetailGrid>
            <DetailField label="Owner"><MemberLink memberId={escalation.ownerId} /></DetailField>
            <DetailField label="Initiative"><InitiativeLink initiativeId={escalation.initiativeId} /></DetailField>
          </DetailGrid>
          {isOpen ? (
            <div className="mt-4">
              <label className="text-sm text-slate-500">Reassign owner</label>
              <select
                value={escalation.ownerId}
                onChange={(e) => {
                  assignEscalationOwner(escalationId, e.target.value);
                  showToast('Escalation owner updated');
                }}
                className="mt-1 block w-full rounded-md border px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
              >
                {members.map((m) => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            </div>
          ) : null}
        </DetailSection>

        <DetailSection title="Related entities" className="lg:col-span-2">
          <DetailGrid>
            {blocker ? (
              <DetailField label="Source blocker">
                <EntityLink type="blocker" id={blocker.id} label={blocker.title} />
              </DetailField>
            ) : null}
            {relatedTask ? (
              <DetailField label="Related task">
                <EntityLink type="task" id={relatedTask.id} label={relatedTask.title} />
              </DetailField>
            ) : null}
            <DetailField label="Related entity type">{escalation.relatedEntityType}</DetailField>
          </DetailGrid>
        </DetailSection>

        <DetailSection title="Timeline & history">
          <EntityTimeline events={timeline} />
        </DetailSection>

        <DetailSection title="Available actions">
          <textarea
            value={plan}
            onChange={(e) => setPlan(e.target.value)}
            rows={5}
            placeholder="Resolution plan…"
            className="w-full rounded-md border px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
          />
          {isOpen ? (
            <button
              type="button"
              onClick={() => {
                resolveEscalation(escalationId, plan);
                showToast('Escalation resolved');
              }}
              className="mt-3 rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700"
            >
              Resolve escalation
            </button>
          ) : (
            <p className="mt-3 text-sm text-slate-500">Resolved on {formatDate(escalation.resolvedAt!.slice(0, 10))}</p>
          )}
        </DetailSection>
      </div>
    </PageContainer>
  );
}
