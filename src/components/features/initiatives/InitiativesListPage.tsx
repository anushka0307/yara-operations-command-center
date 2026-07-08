'use client';

import { useMemo } from 'react';
import { Card } from '@/components/features/shared/Card';
import { EntityLink } from '@/components/features/shared/EntityLink';
import { ProgressBar } from '@/components/features/shared/ProgressBar';
import { HealthBadge } from '@/components/ui/HealthBadge';
import { PriorityBadge } from '@/components/ui/PriorityBadge';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { PageContainer } from '@/components/ui/PageContainer';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { MemberLink } from '@/components/features/shared/MemberLink';
import { EmptyState } from '@/components/ui/EmptyState';
import { useShell } from '@/components/layout/ShellContext';
import { Target } from 'lucide-react';
import { getMemberName } from '@/lib/entities';
import { useAppStore } from '@/store';

export function InitiativesListPage() {
  const { setQuickAction } = useShell();
  const entities = useAppStore((s) => s.entities);
  const filters = useAppStore((s) => s.ui.filters.initiatives);
  const setFilter = useAppStore((s) => s.setFilter);
  const getInitiativeHealthCategory = useAppStore((s) => s.getInitiativeHealthCategory);

  const initiatives = useMemo(() => {
    let list = Object.values(entities.initiatives);
    const q = filters.searchQuery.toLowerCase();
    if (q) {
      list = list.filter(
        (i) =>
          i.name.toLowerCase().includes(q) ||
          i.description.toLowerCase().includes(q) ||
          getMemberName(entities, i.ownerId).toLowerCase().includes(q),
      );
    }
    if (filters.status) {
      list = list.filter((i) => i.status === filters.status);
    }
    return list.sort((a, b) => b.priorityScore - a.priorityScore);
  }, [entities, filters]);

  return (
    <PageContainer>
      <SectionHeader
        title="Initiatives"
        description="Cross-functional programs — status, health, and ownership at a glance."
      />

      <div className="mb-4 flex flex-wrap gap-2.5">
        <input
          type="search"
          value={filters.searchQuery}
          onChange={(e) => setFilter('initiatives', { searchQuery: e.target.value })}
          placeholder="Search initiatives…"
          className="form-input max-w-md"
        />
        <select
          value={filters.status ?? ''}
          onChange={(e) => setFilter('initiatives', { status: e.target.value || undefined })}
          className="form-select"
        >
          <option value="">All statuses</option>
          <option value="planning">Planning</option>
          <option value="in_progress">In Progress</option>
          <option value="at_risk">At Risk</option>
          <option value="blocked">Blocked</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      <div className="grid gap-3">
        {initiatives.length === 0 ? (
          <EmptyState
            icon={Target}
            title="No initiatives found"
            description={
              filters.searchQuery || filters.status
                ? 'Try adjusting your search or filters to see more results.'
                : 'Create your first initiative to start tracking cross-functional programs.'
            }
            action={
              filters.searchQuery || filters.status ? (
                <button
                  type="button"
                  onClick={() => setFilter('initiatives', { searchQuery: '', status: undefined })}
                  className="rounded-md border border-surface-border px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Clear filters
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setQuickAction('initiative')}
                  className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
                >
                  Create initiative
                </button>
              )
            }
          />
        ) : (
          initiatives.map((init) => (
          <Card key={init.id} padding="sm">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <EntityLink type="initiative" id={init.id} label={init.name} className="text-body" />
                  <StatusBadge label={init.status} variant={init.status === 'blocked' ? 'danger' : init.status === 'at_risk' ? 'warning' : 'info'} />
                  <HealthBadge category={getInitiativeHealthCategory(init.id)} score={init.healthScore.overall} />
                </div>
                <p className="text-secondary mt-0.5 line-clamp-1 text-slate-600 dark:text-slate-400">{init.objective}</p>
                <div className="text-caption mt-1.5 flex flex-wrap gap-3 text-slate-500">
                  <span>Owner: <MemberLink memberId={init.ownerId} className="text-caption" /></span>
                  <span className="capitalize">Phase: {init.phase.replace('_', ' ')}</span>
                  <span className="capitalize">Category: {init.category}</span>
                  <span>Priority score: {init.priorityScore}</span>
                </div>
              </div>
              <div className="w-full lg:w-44">
                <div className="mb-0.5 flex items-center justify-between text-caption">
                  <PriorityBadge priority={init.priority} />
                  <span className="tabular-nums">{init.progress}%</span>
                </div>
                <ProgressBar value={init.progress} showLabel={false} />
              </div>
            </div>
          </Card>
        ))
        )}
      </div>
    </PageContainer>
  );
}
