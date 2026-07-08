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
  sm: 'p-3.5',
  md: 'p-4 sm:p-5',
  lg: 'p-5 sm:p-6',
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
        'rounded-xl border border-surface-border bg-surface dark:border-theme-border dark:bg-[#171717]',
        !flat && 'shadow-card dark:shadow-dark-card',
        interactive && 'transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-card-hover dark:hover:border-theme-border',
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
  titleClassName?: string;
}

export function CardHeader({ title, description, action, className, titleClassName }: CardHeaderProps) {
  return (
    <div className={cn('mb-3 flex items-start justify-between gap-3', className)}>
      <div className="min-w-0">
        <h3 className={cn('text-card-title', titleClassName)}>{title}</h3>
        {description ? <p className="text-meta mt-0.5">{description}</p> : null}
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
        '-mx-4 -mb-4 mt-5 border-t border-surface-border px-4 py-3 sm:-mx-5 sm:-mb-5 sm:px-5 dark:border-theme-border',
        className,
      )}
    >
      {children}
    </div>
  );
}
