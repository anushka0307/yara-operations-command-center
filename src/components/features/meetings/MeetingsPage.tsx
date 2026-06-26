'use client';

import { useState } from 'react';
import { Calendar } from 'lucide-react';
import { Card } from '@/components/features/shared/Card';
import { DetailField, DetailGrid, DetailSection } from '@/components/features/shared/DetailSections';
import { EntityLink } from '@/components/features/shared/EntityLink';
import { EntityTimeline, type TimelineEvent } from '@/components/features/shared/EntityTimeline';
import { ActionItemInlineActions } from '@/components/features/shared/InlineActions';
import { InitiativeLink } from '@/components/features/shared/InitiativeLink';
import { MemberLink } from '@/components/features/shared/MemberLink';
import { EntityNotFound } from '@/components/ui/EntityNotFound';
import { EmptyState } from '@/components/ui/EmptyState';
import { PageContainer } from '@/components/ui/PageContainer';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { TableScroll } from '@/components/ui/TableScroll';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useToast } from '@/components/providers/ToastProvider';
import { useShell } from '@/components/layout/ShellContext';
import { formatDate } from '@/lib/entities';
import { cn } from '@/lib/utils';
import { ROUTES } from '@/routes';
import { useAppStore } from '@/store';
import type { MeetingStatus } from '@/types';

function meetingStatusVariant(status: MeetingStatus): 'info' | 'warning' | 'success' | 'neutral' {
  if (status === 'completed') return 'success';
  if (status === 'in_progress') return 'warning';
  if (status === 'cancelled') return 'neutral';
  return 'info';
}

export function MeetingsListPage() {
  const entities = useAppStore((s) => s.entities);
  const filters = useAppStore((s) => s.ui.filters.meetings);
  const setFilter = useAppStore((s) => s.setFilter);
  const { setQuickAction } = useShell();
  const meetings = Object.values(entities.meetings)
    .filter((m) => {
      const q = filters.searchQuery.toLowerCase();
      if (!q) return true;
      return m.title.toLowerCase().includes(q) || m.agenda.toLowerCase().includes(q);
    })
    .sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt));

  return (
    <PageContainer>
      <SectionHeader title="Meetings" description="Schedules, agendas, minutes, and action items." />
      <input
        type="search"
        placeholder="Search meetings…"
        value={filters.searchQuery}
        onChange={(e) => setFilter('meetings', { searchQuery: e.target.value })}
        className="mb-6 w-full max-w-md rounded-md border border-surface-border px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
      />
      {meetings.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No meetings scheduled"
          description={
            filters.searchQuery
              ? 'Try a different search term or clear filters.'
              : 'Schedule a meeting to align teams and capture action items.'
          }
          action={
            filters.searchQuery ? (
              <button
                type="button"
                onClick={() => setFilter('meetings', { searchQuery: '' })}
                className="rounded-md border border-surface-border px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Clear search
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setQuickAction('meeting')}
                className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
              >
                Schedule meeting
              </button>
            )
          }
        />
      ) : (
        <div className="grid gap-4">
          {meetings.map((m) => {
            const actionItems = m.actionItemIds.map((id) => entities.actionItems[id]).filter(Boolean);
            const completed = actionItems.filter((a) => a.status === 'completed').length;
            const rate = actionItems.length ? Math.round((completed / actionItems.length) * 100) : 0;
            const isCompleted = m.status === 'completed';
            return (
              <Card
                key={m.id}
                className={cn(
                  isCompleted && 'border-green-200 bg-green-50/30 dark:border-green-900 dark:bg-green-950/20',
                  m.status === 'in_progress' && 'border-amber-200 dark:border-amber-900',
                )}
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <EntityLink type="meeting" id={m.id} label={m.title} className="text-base" />
                    <p className="mt-1 text-sm text-slate-500">
                      {formatDate(m.scheduledAt.slice(0, 10))} · {m.durationMinutes} min · {m.participantIds.length} participants
                    </p>
                    {m.initiativeId ? (
                      <p className="mt-1 text-xs text-slate-500">
                        Initiative: <InitiativeLink initiativeId={m.initiativeId} />
                      </p>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <StatusBadge label={m.status} variant={meetingStatusVariant(m.status)} />
                    {actionItems.length > 0 ? (
                      <StatusBadge label={`${rate}% actions done`} variant={rate >= 80 ? 'success' : 'warning'} />
                    ) : null}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </PageContainer>
  );
}

export function MeetingDetailPage({ meetingId }: { meetingId: string }) {
  const entities = useAppStore((s) => s.entities);
  const meeting = entities.meetings[meetingId];
  const updateMeeting = useAppStore((s) => s.updateMeeting);
  const { showToast } = useToast();
  const [minutes, setMinutes] = useState(meeting?.minutes ?? '');

  if (!meeting) {
    return (
      <EntityNotFound
        entityLabel="Meeting"
        backHref={ROUTES.meetings.list}
        backLabel="Back to meetings"
        primaryHref={ROUTES.meetings.list}
        primaryLabel="View meetings"
      />
    );
  }

  const actionItems = meeting.actionItemIds.map((id) => entities.actionItems[id]).filter(Boolean);
  const completed = actionItems.filter((a) => a.status === 'completed').length;
  const pending = actionItems.filter((a) => a.status === 'pending' || a.status === 'in_progress').length;
  const attendanceRate = meeting.participantIds.length
    ? Math.round((meeting.attendedIds.length / meeting.participantIds.length) * 100)
    : 0;

  const timeline: TimelineEvent[] = [
    { date: meeting.scheduledAt, label: 'Meeting scheduled', description: `${meeting.durationMinutes} minutes · ${meeting.participantIds.length} participants` },
    ...(meeting.status === 'in_progress' || meeting.status === 'completed'
      ? [{ date: meeting.scheduledAt, label: 'Meeting started', description: 'Marked in progress' }]
      : []),
    ...(meeting.status === 'completed'
      ? [{ date: meeting.scheduledAt, label: 'Meeting completed', description: minutes ? 'Minutes recorded' : 'No minutes yet' }]
      : []),
    ...actionItems.map((a) => ({
      date: a.dueDate,
      label: `Action item: ${a.title}`,
      description: `${a.status} · due ${formatDate(a.dueDate)}`,
    })),
  ];

  function toggleAttendance(memberId: string) {
    const attended = meeting.attendedIds.includes(memberId);
    const attendedIds = attended
      ? meeting.attendedIds.filter((id) => id !== memberId)
      : [...meeting.attendedIds, memberId];
    updateMeeting(meetingId, { attendedIds });
    showToast(attended ? 'Attendance removed' : 'Marked as attended');
  }

  function startMeeting() {
    updateMeeting(meetingId, { status: 'in_progress' });
    showToast('Meeting started');
  }

  function completeMeeting() {
    updateMeeting(meetingId, { status: 'completed', minutes: minutes || meeting.minutes });
    showToast('Meeting completed');
  }

  return (
    <PageContainer>
      <SectionHeader
        title={meeting.title}
        description={`${formatDate(meeting.scheduledAt.slice(0, 10))} · ${meeting.durationMinutes} minutes`}
      />
      <div className="mb-4 flex flex-wrap gap-2">
        <StatusBadge label={meeting.status} variant={meetingStatusVariant(meeting.status)} />
        {meeting.status === 'completed' ? (
          <StatusBadge label="Archived" variant="neutral" />
        ) : null}
      </div>

      {meeting.status !== 'completed' && meeting.status !== 'cancelled' ? (
        <div className="mb-6 flex flex-wrap gap-3">
          {meeting.status === 'scheduled' ? (
            <button
              type="button"
              onClick={startMeeting}
              className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
            >
              Start meeting
            </button>
          ) : null}
          {meeting.status === 'in_progress' ? (
            <button
              type="button"
              onClick={completeMeeting}
              className="rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-green-700"
            >
              Complete meeting
            </button>
          ) : null}
        </div>
      ) : null}

      <div className={cn('mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3', meeting.status === 'completed' && 'opacity-90')}>
        <Card padding="sm"><p className="text-xs text-slate-500">Attendance</p><p className="text-xl font-semibold">{attendanceRate}%</p></Card>
        <Card padding="sm"><p className="text-xs text-slate-500">Action items done</p><p className="text-xl font-semibold">{completed}/{actionItems.length}</p></Card>
        <Card padding="sm"><p className="text-xs text-slate-500">Pending decisions</p><p className="text-xl font-semibold">{pending}</p></Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <DetailSection title="Overview">
          <DetailGrid>
            <DetailField label="Status">{meeting.status.replace(/_/g, ' ')}</DetailField>
            <DetailField label="Scheduled">{formatDate(meeting.scheduledAt.slice(0, 10))}</DetailField>
            <DetailField label="Duration">{meeting.durationMinutes} minutes</DetailField>
            <DetailField label="Participants">{meeting.participantIds.length}</DetailField>
          </DetailGrid>
        </DetailSection>

        <DetailSection title="Ownership & context">
          <DetailGrid>
            {meeting.initiativeId ? (
              <DetailField label="Initiative"><InitiativeLink initiativeId={meeting.initiativeId} /></DetailField>
            ) : (
              <DetailField label="Initiative">Cross-initiative</DetailField>
            )}
            <DetailField label="Facilitator">
              <MemberLink memberId={meeting.participantIds[0] ?? meeting.participantIds[meeting.participantIds.length - 1]} />
            </DetailField>
          </DetailGrid>
        </DetailSection>

        <DetailSection title="Agenda" className="lg:col-span-2">
          <pre className="whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-300">{meeting.agenda}</pre>
        </DetailSection>

        <DetailSection title="Participants & attendance">
          <ul className="space-y-2 text-sm">
            {meeting.participantIds.map((id) => {
              const attended = meeting.attendedIds.includes(id);
              const canEdit = meeting.status !== 'completed' && meeting.status !== 'cancelled';
              return (
                <li key={id} className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-surface-border px-3 py-2 dark:border-slate-700">
                  <MemberLink memberId={id} />
                  {canEdit ? (
                    <button
                      type="button"
                      onClick={() => toggleAttendance(id)}
                      className={cn(
                        'rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
                        attended
                          ? 'bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-400'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400',
                      )}
                    >
                      {attended ? 'Attended' : 'Mark attended'}
                    </button>
                  ) : attended ? (
                    <span className="text-xs text-green-600 dark:text-green-400">Attended</span>
                  ) : (
                    <span className="text-xs text-slate-400">Absent</span>
                  )}
                </li>
              );
            })}
          </ul>
        </DetailSection>

        <DetailSection title="Timeline & history">
          <EntityTimeline events={timeline} />
        </DetailSection>

        <DetailSection title="Minutes" className="lg:col-span-2">
          <textarea
            value={minutes}
            onChange={(e) => setMinutes(e.target.value)}
            onBlur={() => {
              updateMeeting(meetingId, { minutes });
              showToast('Minutes saved');
            }}
            rows={4}
            disabled={meeting.status === 'completed'}
            className="w-full rounded-md border px-3 py-2 text-sm disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900"
            placeholder="Add meeting minutes…"
          />
        </DetailSection>

        <DetailSection title="Action items" className="lg:col-span-2">
          {actionItems.length === 0 ? (
            <EmptyState
              title="No action items"
              description="Action items from this meeting will appear here."
              className="py-10"
            />
          ) : (
            <TableScroll minWidth="720px">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-slate-500">
                    <th className="pb-2">Action</th>
                    <th className="pb-2">Owner</th>
                    <th className="pb-2">Due</th>
                    <th className="pb-2">Status</th>
                    <th className="pb-2">Related</th>
                    <th className="pb-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {actionItems.map((a) => (
                    <tr key={a.id} className="border-b dark:border-slate-800">
                      <td className="py-2 font-medium">{a.title}</td>
                      <td className="py-2"><MemberLink memberId={a.ownerId} /></td>
                      <td className="py-2">{formatDate(a.dueDate)}</td>
                      <td className="py-2"><StatusBadge label={a.status} /></td>
                      <td className="py-2">
                        {a.linkedTaskId ? (
                          <EntityLink type="task" id={a.linkedTaskId} label="Linked task" />
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="py-2"><ActionItemInlineActions actionItemId={a.id} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableScroll>
          )}
        </DetailSection>
      </div>
    </PageContainer>
  );
}
