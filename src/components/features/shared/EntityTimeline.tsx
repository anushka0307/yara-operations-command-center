import { formatDate } from '@/lib/entities';

export interface TimelineEvent {
  date: string;
  label: string;
  description?: string;
}

interface EntityTimelineProps {
  events: TimelineEvent[];
}

export function EntityTimeline({ events }: EntityTimelineProps) {
  const sorted = [...events].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <ol className="space-y-4">
      {sorted.map((event, index) => (
        <li key={`${event.date}-${event.label}-${index}`} className="relative pl-6">
          <span className="absolute left-0 top-1.5 h-2 w-2 rounded-full bg-primary" />
          {index < sorted.length - 1 ? (
            <span className="absolute left-[3px] top-4 h-full w-px bg-surface-border dark:bg-slate-700" />
          ) : null}
          <p className="text-xs text-slate-500">{formatDate(event.date.slice(0, 10))}</p>
          <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{event.label}</p>
          {event.description ? (
            <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">{event.description}</p>
          ) : null}
        </li>
      ))}
    </ol>
  );
}
