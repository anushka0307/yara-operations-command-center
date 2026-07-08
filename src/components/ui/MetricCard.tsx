import { Minus, TrendingDown, TrendingUp } from 'lucide-react';
import { cn } from '@/lib/utils';

export type MetricTone = 'default' | 'success' | 'warning' | 'danger' | 'info';

interface MetricTrend {
  label: string;
  direction?: 'up' | 'down' | 'neutral';
}

interface MetricCardProps {
  label: string;
  value: string | number;
  hint?: string;
  trend?: MetricTrend;
  tone?: MetricTone;
  /** 0–100 mini progress indicator */
  progress?: number;
  className?: string;
  prominent?: boolean;
}

const toneStyles: Record<MetricTone, { border: string; accent: string; dot: string }> = {
  default: {
    border: 'border-surface-border dark:border-theme-border',
    accent: 'text-slate-900 dark:text-white',
    dot: 'bg-slate-400',
  },
  success: {
    border: 'border-green-200/80 dark:border-green-900/60',
    accent: 'text-health-green dark:text-green-400',
    dot: 'bg-health-green',
  },
  warning: {
    border: 'border-amber-200/80 dark:border-amber-900/60',
    accent: 'text-health-yellow dark:text-yellow-400',
    dot: 'bg-health-yellow',
  },
  danger: {
    border: 'border-red-200/80 dark:border-red-900/60',
    accent: 'text-health-red dark:text-red-400',
    dot: 'bg-health-red',
  },
  info: {
    border: 'border-blue-200/80 dark:border-blue-900/60',
    accent: 'text-primary dark:text-blue-400',
    dot: 'bg-primary',
  },
};

function TrendIcon({ direction }: { direction?: 'up' | 'down' | 'neutral' }) {
  if (direction === 'up') return <TrendingUp className="h-3.5 w-3.5" />;
  if (direction === 'down') return <TrendingDown className="h-3.5 w-3.5" />;
  return <Minus className="h-3.5 w-3.5" />;
}

export function MetricCard({
  label,
  value,
  hint,
  trend,
  tone = 'default',
  progress,
  className,
  prominent = false,
}: MetricCardProps) {
  const styles = toneStyles[tone];

  return (
    <div
      className={cn(
        'group relative overflow-hidden rounded-xl border bg-surface p-3.5 shadow-card transition-all duration-200 dark:bg-[#171717] dark:shadow-dark-card',
        styles.border,
        prominent && 'shadow-card-hover ring-1 ring-slate-900/5 dark:ring-white/5',
        tone !== 'default' && 'bg-gradient-to-br from-surface to-slate-50/50 dark:from-[#171717] dark:to-[#191919]',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', styles.dot)} aria-hidden />
            <p className="text-meta font-medium">{label}</p>
          </div>
          <p className={cn('text-metric mt-2', styles.accent)}>{value}</p>
          {hint ? <p className="text-meta mt-1">{hint}</p> : null}
        </div>
        {trend ? (
          <div
            className={cn(
              'flex shrink-0 items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[11px] font-medium',
              tone === 'danger' && 'bg-red-50 text-health-red dark:bg-red-950/50 dark:text-red-400',
              tone === 'warning' && 'bg-amber-50 text-health-yellow dark:bg-amber-950/50 dark:text-yellow-400',
              tone === 'success' && 'bg-green-50 text-health-green dark:bg-green-950/50 dark:text-green-400',
              tone === 'default' && 'bg-slate-100 text-slate-600 dark:bg-theme-elevated dark:text-theme-text-secondary',
              tone === 'info' && 'bg-blue-50 text-primary dark:bg-blue-950/50 dark:text-blue-400',
            )}
          >
            <TrendIcon direction={trend.direction} />
            <span>{trend.label}</span>
          </div>
        ) : null}
      </div>
      {progress !== undefined ? (
        <div className="mt-3 h-1 overflow-hidden rounded-full bg-slate-100 dark:bg-theme-elevated">
          <div
            className={cn('h-full rounded-full transition-all duration-500', styles.dot)}
            style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
          />
        </div>
      ) : null}
    </div>
  );
}
