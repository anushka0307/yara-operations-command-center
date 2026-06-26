import { cn } from '@/lib/utils';

export interface BarChartItem {
  label: string;
  value: number;
  color?: string;
}

interface HorizontalBarsProps {
  items: BarChartItem[];
  maxValue?: number;
  className?: string;
  showValues?: boolean;
}

export function HorizontalBars({ items, maxValue, className, showValues = true }: HorizontalBarsProps) {
  const max = maxValue ?? Math.max(...items.map((i) => i.value), 1);

  if (items.length === 0) {
    return <p className="text-meta py-4 text-center">No data to display</p>;
  }

  return (
    <div className={cn('space-y-4', className)}>
      {items.map((item) => {
        const pct = Math.round((item.value / max) * 100);
        return (
          <div key={item.label} className="group">
            <div className="mb-2 flex items-baseline justify-between gap-3">
              <span className="text-sm text-slate-600 dark:text-slate-400">{item.label}</span>
              {showValues ? (
                <span className="text-sm font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                  {item.value}
                </span>
              ) : null}
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className={cn(
                  'h-full rounded-full transition-all duration-500 group-hover:opacity-90',
                  item.color ?? 'bg-primary',
                )}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
