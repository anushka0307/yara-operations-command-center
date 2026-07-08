import { cn } from '@/lib/utils';
import type { Priority } from '@/types';

interface PriorityBadgeProps {
  priority: Priority;
  className?: string;
}

const priorityClasses: Record<Priority, { badge: string; dot: string }> = {
  low: {
    badge: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400',
    dot: 'bg-slate-400',
  },
  medium: {
    badge: 'bg-blue-50 text-primary ring-1 ring-inset ring-blue-600/10 dark:bg-blue-950/40 dark:text-blue-300',
    dot: 'bg-primary',
  },
  high: {
    badge: 'bg-amber-50 text-health-yellow ring-1 ring-inset ring-amber-600/10 dark:bg-amber-950/40 dark:text-yellow-400',
    dot: 'bg-health-yellow',
  },
  critical: {
    badge: 'bg-red-50 text-health-red ring-1 ring-inset ring-red-600/10 dark:bg-red-950/40 dark:text-red-400',
    dot: 'bg-health-red',
  },
};

export function PriorityBadge({ priority, className }: PriorityBadgeProps) {
  const styles = priorityClasses[priority];

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-md px-1 py-0 text-caption font-medium capitalize',
        styles.badge,
        className,
      )}
    >
      <span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', styles.dot)} aria-hidden />
      {priority}
    </span>
  );
}
