'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertTriangle, Ban, Calendar, CheckSquare, FileText } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { AppNotification, NotificationType } from '@/lib/notifications';

const TYPE_ICONS: Record<NotificationType, typeof Ban> = {
  blocker: Ban,
  escalation: AlertTriangle,
  meeting: Calendar,
  task: CheckSquare,
  report: FileText,
};

function formatRelativeTime(iso: string): string {
  const date = new Date(iso);
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(date);
}

interface NotificationPanelProps {
  notifications: AppNotification[];
  readNotificationIds: string[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onClose: () => void;
}

export function NotificationPanel({
  notifications,
  readNotificationIds,
  onMarkRead,
  onMarkAllRead,
  onClose,
}: NotificationPanelProps) {
  const router = useRouter();
  const readSet = new Set(readNotificationIds);
  const unreadCount = notifications.filter((n) => !readSet.has(n.id)).length;

  function handleClick(notification: AppNotification) {
    onMarkRead(notification.id);
    onClose();
    router.push(notification.href);
  }

  return (
    <div className="absolute right-0 top-full z-[55] mt-2 w-[min(100vw-2rem,380px)] animate-slide-up overflow-hidden rounded-xl border border-surface-border bg-surface shadow-elevated dark:border-theme-border dark:bg-theme-surface">
      <div className="flex items-center justify-between border-b border-surface-border px-4 py-3 dark:border-theme-border">
        <div>
          <p className="text-base font-semibold text-slate-900 dark:text-white">Notifications</p>
          <p className="text-sm text-slate-500 dark:text-theme-text-secondary">{unreadCount} unread</p>
        </div>
        {unreadCount > 0 ? (
          <button
            type="button"
            onClick={onMarkAllRead}
            className="text-xs font-medium text-primary hover:underline dark:text-blue-400"
          >
            Mark all read
          </button>
        ) : null}
      </div>
      <div className="max-h-[min(70vh,420px)] overflow-y-auto">
        {notifications.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-slate-500">You&apos;re all caught up.</p>
        ) : (
          <ul>
            {notifications.map((notification) => {
              const Icon = TYPE_ICONS[notification.type];
              const isUnread = !readSet.has(notification.id);
              return (
                <li key={notification.id}>
                  <button
                    type="button"
                    onClick={() => handleClick(notification)}
                    className={cn(
                      'flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50 dark:hover:bg-theme-elevated',
                      isUnread && 'bg-primary-muted/40 dark:bg-theme-elevated',
                    )}
                  >
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800">
                      <Icon className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="block truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                          {notification.title}
                        </span>
                        {isUnread ? <span className="h-2 w-2 shrink-0 rounded-full bg-primary" /> : null}
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-slate-500 dark:text-slate-400">
                        {notification.message}
                      </span>
                      <span className="mt-1 block text-[11px] text-slate-400">
                        {formatRelativeTime(notification.createdAt)}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      <div className="border-t border-surface-border px-4 py-2 dark:border-slate-700">
        <Link
          href="/"
          onClick={onClose}
          className="text-xs font-medium text-slate-500 hover:text-primary dark:hover:text-blue-400"
        >
          View dashboard
        </Link>
      </div>
    </div>
  );
}
