import { cn } from '@/lib/utils';

interface SectionHeaderProps {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  className?: string;
  /** Page-level title (larger) vs in-page section */
  level?: 'page' | 'section';
}

export function SectionHeader({
  title,
  description,
  actions,
  className,
  level = 'page',
}: SectionHeaderProps) {
  return (
    <div
      className={cn(
        'flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between',
        level === 'page' ? 'mb-5' : 'mb-4',
        className,
      )}
    >
      <div className="min-w-0 max-w-3xl">
        <h2 className={level === 'page' ? 'text-page-title' : 'text-section-title'}>{title}</h2>
        {description ? <p className="text-supporting mt-1.5">{description}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}
