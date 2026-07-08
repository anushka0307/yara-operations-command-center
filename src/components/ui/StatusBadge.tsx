import { cn } from '@/lib/utils';

type StatusVariant = 'neutral' | 'success' | 'warning' | 'danger' | 'info';

interface StatusBadgeProps {
  label: string;
  variant?: StatusVariant;
  className?: string;
  dot?: boolean;
}

const variantClasses: Record<StatusVariant, { badge: string; dot: string }> = {
  neutral: {
    badge: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    dot: 'bg-slate-400',
  },
  success: {
    badge: 'bg-green-50 text-health-green ring-1 ring-inset ring-green-600/10 dark:bg-green-950/40 dark:text-green-400 dark:ring-green-500/20',
    dot: 'bg-health-green',
  },
  warning: {
    badge: 'bg-amber-50 text-health-yellow ring-1 ring-inset ring-amber-600/10 dark:bg-amber-950/40 dark:text-yellow-400 dark:ring-amber-500/20',
    dot: 'bg-health-yellow',
  },
  danger: {
    badge: 'bg-red-50 text-health-red ring-1 ring-inset ring-red-600/10 dark:bg-red-950/40 dark:text-red-400 dark:ring-red-500/20',
    dot: 'bg-health-red',
  },
  info: {
    badge: 'bg-blue-50 text-primary ring-1 ring-inset ring-blue-600/10 dark:bg-blue-950/40 dark:text-blue-300 dark:ring-blue-500/20',
    dot: 'bg-primary',
  },
};

export function StatusBadge({ label, variant = 'neutral', className, dot = true }: StatusBadgeProps) {
  const styles = variantClasses[variant];

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-md px-1 py-0 text-caption font-medium capitalize',
        styles.badge,
        className,
      )}
    >
      {dot ? <span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', styles.dot)} aria-hidden /> : null}
      {label.replace(/_/g, ' ')}
    </span>
  );
}
