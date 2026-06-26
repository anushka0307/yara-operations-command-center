import { cn } from '@/lib/utils';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  /** Subtle lift and shadow on hover */
  interactive?: boolean;
  /** Stronger visual weight for priority content */
  emphasis?: boolean;
  /** Remove shadow — nested or flat layouts */
  flat?: boolean;
}

const paddingClasses = {
  none: '',
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
};

export function Card({
  children,
  className,
  padding = 'md',
  interactive = false,
  emphasis = false,
  flat = false,
}: CardProps) {
  return (
    <div
      className={cn(
        'rounded-xl border border-surface-border bg-surface dark:border-slate-700/80 dark:bg-slate-900',
        !flat && 'shadow-card',
        interactive && 'transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-card-hover dark:hover:border-slate-600',
        emphasis && 'ring-1 ring-slate-900/[0.04] dark:ring-white/[0.06]',
        paddingClasses[padding],
        className,
      )}
    >
      {children}
    </div>
  );
}

interface CardHeaderProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export function CardHeader({ title, description, action, className }: CardHeaderProps) {
  return (
    <div className={cn('mb-5 flex items-start justify-between gap-4', className)}>
      <div className="min-w-0">
        <h3 className="text-card-title">{title}</h3>
        {description ? <p className="text-meta mt-1">{description}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

interface CardFooterProps {
  children: React.ReactNode;
  className?: string;
}

export function CardFooter({ children, className }: CardFooterProps) {
  return (
    <div
      className={cn(
        '-mx-5 -mb-5 mt-6 border-t border-surface-border px-5 py-4 sm:-mx-6 sm:-mb-6 sm:px-6 dark:border-slate-700',
        className,
      )}
    >
      {children}
    </div>
  );
}
