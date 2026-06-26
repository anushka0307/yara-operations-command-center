'use client';

import { memo, useMemo, useState } from 'react';
import Link from 'next/link';
import { Card, CardHeader } from '@/components/features/shared/Card';
import { DetailField, DetailGrid, DetailSection } from '@/components/features/shared/DetailSections';
import { EntityLink } from '@/components/features/shared/EntityLink';
import { EntityTimeline, type TimelineEvent } from '@/components/features/shared/EntityTimeline';
import { InitiativeLink } from '@/components/features/shared/InitiativeLink';
import { MemberLink } from '@/components/features/shared/MemberLink';
import { TaskInlineActions } from '@/components/features/shared/InlineActions';
import { PriorityBadge } from '@/components/ui/PriorityBadge';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { TableScroll } from '@/components/ui/TableScroll';
import { PageContainer } from '@/components/ui/PageContainer';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { EmptyState } from '@/components/ui/EmptyState';
import { EntityNotFound } from '@/components/ui/EntityNotFound';
import { CheckSquare } from 'lucide-react';
import { formatDate, getInitiativeName, getMemberName, getTeamForMember } from '@/lib/entities';
import { ROUTES } from '@/routes';
import { useAppStore } from '@/store';
import { useToast } from '@/components/providers/ToastProvider';
import type { Task, TaskStatus } from '@/types';

const STATUSES: TaskStatus[] = ['not_started', 'in_progress', 'waiting', 'blocked', 'completed'];

const STATUS_LABELS: Record<TaskStatus, string> = {
  not_started: 'Not Started',
  in_progress: 'In Progress',
  waiting: 'Waiting',
  blocked: 'Blocked',
  completed: 'Completed',
};

export function TasksPage() {
  const entities = useAppStore((s) => s.entities);
  const viewMode = useAppStore((s) => s.ui.taskViewMode);
  const setTaskViewMode = useAppStore((s) => s.setTaskViewMode);
  const filters = useAppStore((s) => s.ui.filters.tasks);
  const setFilter = useAppStore((s) => s.setFilter);
  const updateTaskStatus = useAppStore((s) => s.updateTaskStatus);
  const isTaskOverdue = useAppStore((s) => s.isTaskOverdue);
  const [dragTaskId, setDragTaskId] = useState<string | null>(null);

  const tasks = useMemo(() => {
    let list = Object.values(entities.tasks);
    const q = filters.searchQuery.toLowerCase();
    if (q) list = list.filter((t) => t.title.toLowerCase().includes(q));
    if (filters.initiativeId) list = list.filter((t) => t.initiativeId === filters.initiativeId);
    if (filters.ownerId) list = list.filter((t) => t.ownerId === filters.ownerId);
    return list;
  }, [entities.tasks, filters]);

  const initiatives = Object.values(entities.initiatives);
  const members = Object.values(entities.members);

  const tasksByStatus = useMemo(() => {
    const grouped: Record<TaskStatus, Task[]> = {
      not_started: [],
      in_progress: [],
      waiting: [],
      blocked: [],
      completed: [],
    };
    for (const task of tasks) {
      grouped[task.status].push(task);
    }
    return grouped;
  }, [tasks]);

  function handleDrop(status: TaskStatus) {
    if (dragTaskId) {
      updateTaskStatus(dragTaskId, status);
      setDragTaskId(null);
    }
  }

  return (
    <PageContainer>
      <SectionHeader title="Tasks" description="Execution tracking across all initiatives." />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="flex rounded-md border border-surface-border dark:border-slate-700">
          {(['kanban', 'list', 'calendar', 'timeline'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setTaskViewMode(mode)}
              className={`px-3 py-1.5 text-sm capitalize ${viewMode === mode ? 'bg-primary text-white' : 'text-slate-600 dark:text-slate-400'}`}
            >
              {mode}
            </button>
          ))}
        </div>
        <input
          type="search"
          placeholder="Search tasks…"
          value={filters.searchQuery}
          onChange={(e) => setFilter('tasks', { searchQuery: e.target.value })}
          className="rounded-md border px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-900"
        />
        <select
          value={filters.initiativeId ?? ''}
          onChange={(e) => setFilter('tasks', { initiativeId: e.target.value || undefined })}
          className="rounded-md border px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-900"
        >
          <option value="">All initiatives</option>
          {initiatives.map((i) => (
            <option key={i.id} value={i.id}>{i.name}</option>
          ))}
        </select>
        <select
          value={filters.ownerId ?? ''}
          onChange={(e) => setFilter('tasks', { ownerId: e.target.value || undefined })}
          className="rounded-md border px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-900"
        >
          <option value="">All members</option>
          {members.map((m) => (
            <option key={m.id} value={m.id}>{m.name}</option>
          ))}
        </select>
      </div>

      {tasks.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="No tasks match your filters"
          description="Adjust search or filters, or create a new task to get started."
          action={
            filters.searchQuery || filters.initiativeId || filters.ownerId ? (
              <button
                type="button"
                onClick={() => setFilter('tasks', { searchQuery: '', initiativeId: undefined, ownerId: undefined })}
                className="rounded-md border border-surface-border px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Clear filters
              </button>
            ) : undefined
          }
        />
      ) : null}

      {tasks.length > 0 && viewMode === 'kanban' ? (
        <div className="flex gap-3 overflow-x-auto pb-2">
          {STATUSES.map((status) => (
            <div
              key={status}
              className="w-[220px] shrink-0 rounded-lg bg-slate-50 p-3 dark:bg-slate-900/50"
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => handleDrop(status)}
            >
              <h3 className="mb-3 text-xs font-semibold uppercase text-slate-500">{STATUS_LABELS[status]}</h3>
              <div className="space-y-2">
                {tasksByStatus[status].map((t) => (
                  <TaskCard
                    key={t.id}
                    task={t}
                    ownerName={getMemberName(entities, t.ownerId)}
                    draggable
                    onDragStart={() => setDragTaskId(t.id)}
                    overdue={isTaskOverdue(t)}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {tasks.length > 0 && viewMode === 'list' ? (
        <Card>
          <TableScroll minWidth="880px">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-slate-500">
                <th className="pb-2">Task</th>
                <th className="pb-2">Initiative</th>
                <th className="pb-2">Owner</th>
                <th className="pb-2">Due</th>
                <th className="pb-2">Status</th>
                <th className="pb-2">Priority</th>
                <th className="pb-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((t) => (
                <tr key={t.id} className="border-b dark:border-slate-800">
                  <td className="py-2"><EntityLink type="task" id={t.id} label={t.title} /></td>
                  <td className="py-2"><InitiativeLink initiativeId={t.initiativeId} /></td>
                  <td className="py-2"><MemberLink memberId={t.ownerId} /></td>
                  <td className="py-2">{formatDate(t.dueDate)}{isTaskOverdue(t) ? ' ⚠' : ''}</td>
                  <td className="py-2"><StatusBadge label={t.status} /></td>
                  <td className="py-2"><PriorityBadge priority={t.priority} /></td>
                  <td className="py-2"><TaskInlineActions taskId={t.id} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          </TableScroll>
        </Card>
      ) : null}

      {tasks.length > 0 && viewMode === 'calendar' ? (
        <Card>
          <CardHeader title="Tasks by due date" />
          <div className="space-y-4">
            {[...new Set(tasks.map((t) => t.dueDate))].sort().map((date) => (
              <div key={date}>
                <p className="mb-2 text-sm font-medium text-slate-700 dark:text-slate-300">{formatDate(date)}</p>
                <ul className="space-y-1 border-l-2 border-primary pl-4">
                  {tasks.filter((t) => t.dueDate === date).map((t) => (
                    <li key={t.id} className="text-sm">
                      <EntityLink type="task" id={t.id} label={t.title} /> · {getMemberName(entities, t.ownerId)}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Card>
      ) : null}

      {tasks.length > 0 && viewMode === 'timeline' ? (
        <Card>
          <div className="space-y-3">
            {tasks.sort((a, b) => a.startDate.localeCompare(b.startDate)).map((t) => (
              <div key={t.id} className="flex items-center gap-4 border-b pb-3 dark:border-slate-800">
                <div className="w-32 shrink-0 text-xs text-slate-500">{formatDate(t.startDate)} – {formatDate(t.dueDate)}</div>
                <div className="h-2 flex-1 rounded-full bg-slate-100 dark:bg-slate-800">
                  <div className="h-full w-2/3 rounded-full bg-primary" />
                </div>
                <EntityLink type="task" id={t.id} label={t.title} className="w-48 shrink-0 truncate text-sm" />
              </div>
            ))}
          </div>
        </Card>
      ) : null}
    </PageContainer>
  );
}

const TaskCard = memo(function TaskCard({
  task,
  ownerName,
  draggable,
  onDragStart,
  overdue,
}: {
  task: Task;
  ownerName: string;
  draggable?: boolean;
  onDragStart?: () => void;
  overdue?: boolean;
}) {
  return (
    <div
      draggable={draggable}
      onDragStart={onDragStart}
      className="cursor-grab rounded-md border border-surface-border bg-surface p-3 shadow-sm active:cursor-grabbing dark:border-slate-700 dark:bg-slate-900"
    >
      <Link href={ROUTES.tasks.detail(task.id)} className="text-sm font-medium text-slate-900 hover:text-primary dark:text-slate-100">
        {task.title}
      </Link>
      <p className="mt-1 text-xs text-slate-500">{ownerName}</p>
      <div className="mt-2 flex items-center justify-between">
        <PriorityBadge priority={task.priority} />
        <span className={`text-xs ${overdue ? 'text-health-red font-medium' : 'text-slate-500'}`}>{formatDate(task.dueDate)}</span>
      </div>
      {task.blockerIds.length > 0 ? (
        <p className="mt-1 text-xs text-health-red">{task.blockerIds.length} blocker(s)</p>
      ) : null}
    </div>
  );
});

export function TaskDetailPage({ taskId }: { taskId: string }) {
  const entities = useAppStore((s) => s.entities);
  const task = entities.tasks[taskId];
  const updateTaskStatus = useAppStore((s) => s.updateTaskStatus);
  const isTaskOverdue = useAppStore((s) => s.isTaskOverdue);
  const { showToast } = useToast();

  if (!task) {
    return (
      <EntityNotFound
        entityLabel="Task"
        backHref={ROUTES.tasks.root}
        backLabel="Back to tasks"
        primaryHref={ROUTES.tasks.root}
        primaryLabel="View tasks"
      />
    );
  }

  const comments = task.commentIds.map((id) => entities.comments[id]).filter(Boolean);
  const blockers = task.blockerIds.map((id) => entities.blockers[id]).filter(Boolean);
  const team = getTeamForMember(entities, task.ownerId);
  const deps = Object.values(entities.dependencies).filter(
    (d) => d.sourceTaskId === taskId || d.targetTaskId === taskId,
  );
  const relatedTasks = deps
    .map((d) => (d.sourceTaskId === taskId ? entities.tasks[d.targetTaskId] : entities.tasks[d.sourceTaskId]))
    .filter(Boolean);

  const timeline: TimelineEvent[] = [
    { date: task.startDate, label: 'Task started', description: `Status: ${STATUS_LABELS[task.status]}` },
    { date: task.dueDate, label: 'Due date', description: isTaskOverdue(task) ? 'Overdue' : 'On schedule' },
    ...comments.map((c) => ({
      date: c.createdAt,
      label: `Comment by ${getMemberName(entities, c.authorId)}`,
      description: c.content,
    })),
    ...blockers.map((b) => ({
      date: b.createdAt,
      label: `Blocker linked: ${b.title}`,
      description: b.resolvedAt ? 'Resolved' : 'Open',
    })),
  ];

  return (
    <PageContainer>
      <SectionHeader title={task.title} description={task.description} />
      <div className="mb-4 flex flex-wrap gap-2">
        <StatusBadge label={task.status} />
        <PriorityBadge priority={task.priority} />
        {isTaskOverdue(task) ? <StatusBadge label="overdue" variant="danger" /> : null}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <DetailSection title="Overview">
          <DetailGrid>
            <DetailField label="Status">{STATUS_LABELS[task.status]}</DetailField>
            <DetailField label="Priority">{task.priority}</DetailField>
            <DetailField label="Due date">{formatDate(task.dueDate)}</DetailField>
            <DetailField label="Effort">{task.actualEffort}h / {task.estimatedEffort}h</DetailField>
            <DetailField label="Tags">{task.tags.length ? task.tags.join(', ') : 'None'}</DetailField>
            <DetailField label="Workstream">{entities.workstreams[task.workstreamId]?.name ?? '—'}</DetailField>
          </DetailGrid>
        </DetailSection>

        <DetailSection title="Ownership">
          <DetailGrid>
            <DetailField label="Owner"><MemberLink memberId={task.ownerId} /></DetailField>
            <DetailField label="Team">{team ? <EntityLink type="team" id={team.id} label={team.name} /> : '—'}</DetailField>
            <DetailField label="Department">{entities.departments[task.departmentId]?.name ?? '—'}</DetailField>
            <DetailField label="Initiative"><InitiativeLink initiativeId={task.initiativeId} /></DetailField>
          </DetailGrid>
        </DetailSection>

        <DetailSection title="Related entities" className="lg:col-span-2">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="mb-2 text-xs font-medium uppercase text-slate-500">Blockers</p>
              {blockers.length ? blockers.map((b) => (
                <div key={b.id} className="mb-2 flex items-center justify-between gap-2">
                  <EntityLink type="blocker" id={b.id} label={b.title} />
                  <StatusBadge label={b.resolvedAt ? 'resolved' : 'open'} variant={b.resolvedAt ? 'success' : 'warning'} />
                </div>
              )) : <p className="text-sm text-slate-500">No linked blockers</p>}
            </div>
            <div>
              <p className="mb-2 text-xs font-medium uppercase text-slate-500">Dependencies</p>
              {relatedTasks.length ? relatedTasks.map((t) => (
                <div key={t.id} className="mb-2">
                  <EntityLink type="task" id={t.id} label={t.title} />
                </div>
              )) : <p className="text-sm text-slate-500">No dependencies</p>}
            </div>
          </div>
        </DetailSection>

        <DetailSection title="Timeline & history">
          <EntityTimeline events={timeline} />
        </DetailSection>

        <DetailSection title="Available actions">
          <TaskInlineActions taskId={taskId} />
          <div className="mt-4">
            <label className="text-sm text-slate-500">Update status</label>
            <select
              value={task.status}
              onChange={(e) => {
                updateTaskStatus(taskId, e.target.value as TaskStatus);
                showToast('Task status updated');
              }}
              className="mt-1 block w-full rounded-md border px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>{STATUS_LABELS[s]}</option>
              ))}
            </select>
          </div>
        </DetailSection>

        {comments.length > 0 ? (
          <DetailSection title="Comments" className="lg:col-span-2">
            {comments.map((c) => (
              <div key={c.id} className="mb-3 border-b pb-3 dark:border-slate-800">
                <p className="text-xs text-slate-500"><MemberLink memberId={c.authorId} /> · {formatDate(c.createdAt.slice(0, 10))}</p>
                <p className="text-sm">{c.content}</p>
              </div>
            ))}
          </DetailSection>
        ) : null}
      </div>
    </PageContainer>
  );
}
