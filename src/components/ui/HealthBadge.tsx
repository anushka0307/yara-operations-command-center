import { cn } from '@/lib/utils';
import type { HealthCategory } from '@/types';

interface HealthBadgeProps {
  category: HealthCategory;
  score?: number;
  className?: string;
}

const categoryClasses: Record<HealthCategory, { badge: string; dot: string }> = {
  green: {
    badge: 'bg-green-50 text-health-green ring-1 ring-inset ring-green-600/10 dark:bg-green-950/40 dark:text-green-400',
    dot: 'bg-health-green',
  },
  yellow: {
    badge: 'bg-amber-50 text-health-yellow ring-1 ring-inset ring-amber-600/10 dark:bg-amber-950/40 dark:text-yellow-400',
    dot: 'bg-health-yellow',
  },
  red: {
    badge: 'bg-red-50 text-health-red ring-1 ring-inset ring-red-600/10 dark:bg-red-950/40 dark:text-red-400',
    dot: 'bg-health-red',
  },
};

const categoryLabels: Record<HealthCategory, string> = {
  green: 'Healthy',
  yellow: 'At Risk',
  red: 'Critical',
};

export function HealthBadge({ category, score, className }: HealthBadgeProps) {
  const styles = categoryClasses[category];

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-md px-1 py-0 text-caption font-medium',
        styles.badge,
        className,
      )}
    >
      <span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', styles.dot)} aria-hidden />
      {categoryLabels[category]}
      {score !== undefined ? <span className="font-semibold tabular-nums opacity-90">{score}</span> : null}
    </span>
  );
}
