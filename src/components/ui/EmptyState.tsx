import type { LucideIcon } from 'lucide-react';
import { Inbox } from 'lucide-react';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
  icon?: LucideIcon;
  className?: string;
}

export function EmptyState({
  title,
  description,
  action,
  icon: Icon = Inbox,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-xl border border-dashed border-surface-border bg-surface-muted/50 px-6 py-16 text-center dark:border-slate-700 dark:bg-slate-900/30',
        className,
      )}
    >
      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 shadow-sm dark:bg-slate-800">
        <Icon className="h-6 w-6 text-slate-500 dark:text-slate-400" strokeWidth={1.75} />
      </div>
      <h3 className="text-section-title">{title}</h3>
      {description ? <p className="text-supporting mt-2 max-w-md">{description}</p> : null}
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}
