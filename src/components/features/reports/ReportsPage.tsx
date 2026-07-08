'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardHeader } from '@/components/features/shared/Card';
import { DetailField, DetailGrid, DetailSection } from '@/components/features/shared/DetailSections';
import { EntityLink } from '@/components/features/shared/EntityLink';
import { EntityTimeline, type TimelineEvent } from '@/components/features/shared/EntityTimeline';
import { HorizontalBars } from '@/components/features/shared/HorizontalBars';
import { InitiativeLink } from '@/components/features/shared/InitiativeLink';
import { MemberLink } from '@/components/features/shared/MemberLink';
import { EntityNotFound } from '@/components/ui/EntityNotFound';
import { EmptyState } from '@/components/ui/EmptyState';
import { PageContainer } from '@/components/ui/PageContainer';
import { FileText } from 'lucide-react';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatDate, getInitiativeName, getMemberName } from '@/lib/entities';
import { ROUTES } from '@/routes';
import { getAppState, useAppStore } from '@/store';
import { useToast } from '@/components/providers/ToastProvider';
import { createReportEntity } from '@/lib/create-entities';
import type { ReportType } from '@/types';

const TYPE_LABELS: Record<ReportType, string> = {
  weekly_status: 'Weekly Status',
  leadership_summary: 'Leadership Summary',
  initiative_health: 'Initiative Health',
  team_performance: 'Team Performance',
};

export function ReportsListPage() {
  const entities = useAppStore((s) => s.entities);
  const reports = Object.values(entities.reports).sort((a, b) =>
    b.generatedAt.localeCompare(a.generatedAt),
  );

  return (
    <PageContainer>
      <SectionHeader
        title="Reports"
        description="Status summaries for leadership and operational review."
        actions={
          <Link
            href={ROUTES.reports.generate}
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Generate report
          </Link>
        }
      />
      <div className="grid gap-4">
        {reports.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No reports yet"
            description="Generate a status or performance report to share with leadership."
            action={
              <Link
                href={ROUTES.reports.generate}
                className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
              >
                Generate report
              </Link>
            }
          />
        ) : (
          reports.map((r) => (
          <Card key={r.id}>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <EntityLink type="report" id={r.id} label={r.title} className="text-base" />
                <p className="mt-1 text-sm text-slate-500">
                  {TYPE_LABELS[r.type]} · {formatDate(r.periodStart)} – {formatDate(r.periodEnd)}
                </p>
                <p className="mt-2 line-clamp-2 text-sm text-slate-600">{r.summary}</p>
              </div>
              <div className="text-right text-sm text-slate-500">
                <p><MemberLink memberId={r.generatedById} /></p>
                <p>{formatDate(r.generatedAt.slice(0, 10))}</p>
              </div>
            </div>
          </Card>
        ))
        )}
      </div>
    </PageContainer>
  );
}

export function ReportDetailPage({ reportId }: { reportId: string }) {
  const entities = useAppStore((s) => s.entities);
  const report = entities.reports[reportId];

  if (!report) {
    return (
      <EntityNotFound
        entityLabel="Report"
        backHref={ROUTES.reports.list}
        backLabel="Back to reports"
        primaryHref={ROUTES.reports.list}
        primaryLabel="View reports"
      />
    );
  }

  const m = report.metrics;
  const timeline: TimelineEvent[] = [
    { date: report.generatedAt, label: 'Report generated', description: report.summary },
    { date: report.periodStart, label: 'Period start', description: formatDate(report.periodStart) },
    { date: report.periodEnd, label: 'Period end', description: formatDate(report.periodEnd) },
  ];

  return (
    <PageContainer>
      <SectionHeader title={report.title} description={report.summary} />
      <div className="mb-4 grid grid-cols-2 gap-4 md:grid-cols-4">
        <Card padding="sm"><p className="text-xs text-slate-500">Completion rate</p><p className="text-xl font-semibold">{m.completionRate}%</p></Card>
        <Card padding="sm"><p className="text-xs text-slate-500">Delays</p><p className="text-xl font-semibold">{m.delayCount}</p></Card>
        <Card padding="sm"><p className="text-xs text-slate-500">Open risks</p><p className="text-xl font-semibold">{m.openRisks}</p></Card>
        <Card padding="sm"><p className="text-xs text-slate-500">Open escalations</p><p className="text-xl font-semibold">{m.openEscalations}</p></Card>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <DetailSection title="Overview">
          <DetailGrid>
            <DetailField label="Type">{TYPE_LABELS[report.type]}</DetailField>
            <DetailField label="Period">{formatDate(report.periodStart)} – {formatDate(report.periodEnd)}</DetailField>
            <DetailField label="Generated">{formatDate(report.generatedAt.slice(0, 10))}</DetailField>
            <DetailField label="Generated by"><MemberLink memberId={report.generatedById} /></DetailField>
          </DetailGrid>
        </DetailSection>

        <DetailSection title="Related entities">
          <DetailGrid>
            {report.initiativeId ? (
              <DetailField label="Initiative"><InitiativeLink initiativeId={report.initiativeId} /></DetailField>
            ) : (
              <DetailField label="Initiative">All initiatives</DetailField>
            )}
            {report.teamId ? (
              <DetailField label="Team"><EntityLink type="team" id={report.teamId} label={entities.teams[report.teamId]?.name ?? report.teamId} /></DetailField>
            ) : (
              <DetailField label="Team">All teams</DetailField>
            )}
          </DetailGrid>
        </DetailSection>

        <DetailSection title="Metrics" className="lg:col-span-2">
          <div className="grid gap-5 lg:grid-cols-2">
            <div>
              <CardHeader title="Team workload" />
              <HorizontalBars
                items={Object.entries(m.workloadDistribution).map(([teamId, value]) => ({
                  label: entities.teams[teamId]?.name ?? teamId,
                  value,
                  color: value >= 90 ? 'bg-red-500' : value >= 75 ? 'bg-yellow-500' : 'bg-green-500',
                }))}
              />
            </div>
            <div>
              <CardHeader title="Operational snapshot" />
              <p className="text-2xl font-semibold">{m.escalationTrend > 0 ? '+' : ''}{m.escalationTrend} escalation trend</p>
              <p className="mt-2 text-sm text-slate-500">Open blockers: {m.openBlockers}</p>
              <p className="text-sm text-slate-500">Overdue tasks: {m.overdueTasks}</p>
            </div>
          </div>
        </DetailSection>

        <DetailSection title="Timeline & history" className="lg:col-span-2">
          <EntityTimeline events={timeline} />
        </DetailSection>
      </div>
    </PageContainer>
  );
}

export function GenerateReportPage() {
  const router = useRouter();
  const entities = useAppStore((s) => s.entities);
  const addReport = useAppStore((s) => s.addReport);
  const currentMemberId = useAppStore((s) => s.currentMemberId);
  const getTeamUtilization = useAppStore((s) => s.getTeamUtilization);
  const { showToast } = useToast();

  const [type, setType] = useState<ReportType>('weekly_status');
  const [periodStart, setPeriodStart] = useState('2026-06-14');
  const [periodEnd, setPeriodEnd] = useState('2026-06-20');
  const [initiativeId, setInitiativeId] = useState('');
  const [departmentId, setDepartmentId] = useState('');

  function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    const state = getAppState();
    const report = createReportEntity({
      type,
      periodStart,
      periodEnd,
      initiativeId: initiativeId || undefined,
      generatedById: currentMemberId,
      kpis: state.getDashboardKpis(),
      entities: state.entities,
      getTeamUtilization: state.getTeamUtilization,
    });
    addReport(report);
    showToast('Report generated');
    router.push(ROUTES.reports.detail(report.id));
  }

  return (
    <PageContainer>
      <SectionHeader title="Generate report" description="Create a new status or performance report." />
      <Card className="max-w-lg">
        <form onSubmit={handleGenerate} className="space-y-4">
          <div>
            <label className="text-sm font-medium">Report type</label>
            <select value={type} onChange={(e) => setType(e.target.value as ReportType)} className="mt-1 block w-full rounded-md border px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900">
              {Object.entries(TYPE_LABELS).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium">Period start</label>
              <input type="date" value={periodStart} onChange={(e) => setPeriodStart(e.target.value)} className="mt-1 block w-full rounded-md border px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900" />
            </div>
            <div>
              <label className="text-sm font-medium">Period end</label>
              <input type="date" value={periodEnd} onChange={(e) => setPeriodEnd(e.target.value)} className="mt-1 block w-full rounded-md border px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900" />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium">Initiative (optional)</label>
            <select value={initiativeId} onChange={(e) => setInitiativeId(e.target.value)} className="mt-1 block w-full rounded-md border px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900">
              <option value="">All initiatives</option>
              {Object.values(entities.initiatives).map((i) => (
                <option key={i.id} value={i.id}>{i.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium">Department (optional)</label>
            <select value={departmentId} onChange={(e) => setDepartmentId(e.target.value)} className="mt-1 block w-full rounded-md border px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900">
              <option value="">All departments</option>
              {Object.values(entities.departments).map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>
          <button type="submit" className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
            Generate report
          </button>
        </form>
      </Card>
    </PageContainer>
  );
}
