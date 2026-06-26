import type { EntityCollections } from '@/store/entities';
import { REFERENCE_DATE } from '@/store/selectors';
import { ROUTES } from '@/routes';
import type { Task } from '@/types';

export type NotificationType = 'blocker' | 'escalation' | 'meeting' | 'task' | 'report';

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  href: string;
  createdAt: string;
}

function isOverdueTask(task: Task): boolean {
  if (task.status === 'completed') return false;
  return task.dueDate < REFERENCE_DATE;
}

export function deriveNotifications(
  entities: EntityCollections,
  currentMemberId: string,
): AppNotification[] {
  const notifications: AppNotification[] = [];

  for (const blocker of Object.values(entities.blockers)) {
    if (blocker.resolvedAt) continue;
    notifications.push({
      id: `blocker-${blocker.id}`,
      type: 'blocker',
      title: 'New blocker reported',
      message: blocker.title,
      href: ROUTES.blockers.detail(blocker.id),
      createdAt: blocker.createdAt,
    });
  }

  for (const escalation of Object.values(entities.escalations)) {
    if (escalation.status === 'resolved' || escalation.status === 'dismissed') continue;
    if (escalation.ownerId !== currentMemberId) continue;
    notifications.push({
      id: `escalation-${escalation.id}`,
      type: 'escalation',
      title: 'Escalation assigned to you',
      message: escalation.title,
      href: ROUTES.escalations.detail(escalation.id),
      createdAt: escalation.createdAt,
    });
  }

  for (const meeting of Object.values(entities.meetings)) {
    if (meeting.status !== 'scheduled' && meeting.status !== 'in_progress') continue;
    if (!meeting.participantIds.includes(currentMemberId)) continue;
    notifications.push({
      id: `meeting-${meeting.id}`,
      type: 'meeting',
      title: meeting.status === 'in_progress' ? 'Meeting in progress' : 'Meeting scheduled',
      message: `${meeting.title} · ${meeting.scheduledAt.slice(0, 10)}`,
      href: ROUTES.meetings.detail(meeting.id),
      createdAt: meeting.scheduledAt,
    });
  }

  for (const task of Object.values(entities.tasks)) {
    if (!isOverdueTask(task)) continue;
    if (task.ownerId !== currentMemberId) continue;
    notifications.push({
      id: `task-${task.id}`,
      type: 'task',
      title: 'Task overdue',
      message: task.title,
      href: ROUTES.tasks.detail(task.id),
      createdAt: `${task.dueDate}T00:00:00.000Z`,
    });
  }

  for (const report of Object.values(entities.reports)) {
    notifications.push({
      id: `report-${report.id}`,
      type: 'report',
      title: 'Report generated',
      message: report.title,
      href: ROUTES.reports.detail(report.id),
      createdAt: report.generatedAt,
    });
  }

  return notifications.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function getUnreadNotifications(
  notifications: AppNotification[],
  readNotificationIds: string[],
): AppNotification[] {
  const read = new Set(readNotificationIds);
  return notifications.filter((n) => !read.has(n.id));
}

export function getUnreadNotificationCount(
  notifications: AppNotification[],
  readNotificationIds: string[],
): number {
  return getUnreadNotifications(notifications, readNotificationIds).length;
}
