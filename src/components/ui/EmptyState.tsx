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
        'flex flex-col items-center justify-center rounded-xl border border-dashed border-surface-border bg-surface-muted/50 px-6 py-12 text-center dark:border-theme-border dark:bg-theme-surface',
        className,
      )}
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 shadow-sm dark:bg-theme-elevated">
        <Icon className="h-5 w-5 text-slate-500 dark:text-theme-text-secondary" strokeWidth={1.75} />
      </div>
      <h3 className="text-section-title">{title}</h3>
      {description ? <p className="text-supporting mt-2 max-w-md">{description}</p> : null}
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}
