import Link from 'next/link';
import { cn } from '@/lib/utils';
import { ROUTES } from '@/routes';

type EntityType = 'initiative' | 'task' | 'member' | 'team' | 'blocker' | 'escalation' | 'meeting' | 'report';

const hrefBuilders: Record<EntityType, (id: string) => string> = {
  initiative: (id) => ROUTES.initiatives.detail(id),
  task: (id) => ROUTES.tasks.detail(id),
  member: (id) => ROUTES.members.detail(id),
  team: (id) => ROUTES.teams.detail(id),
  blocker: (id) => ROUTES.blockers.detail(id),
  escalation: (id) => ROUTES.escalations.detail(id),
  meeting: (id) => ROUTES.meetings.detail(id),
  report: (id) => ROUTES.reports.detail(id),
};

interface EntityLinkProps {
  type: EntityType;
  id: string;
  label: string;
  className?: string;
  /** @deprecated Member links now route to profile pages */
  teamId?: string;
}

export function EntityLink({ type, id, label, className }: EntityLinkProps) {
  const href = hrefBuilders[type](id);

  return (
    <Link href={href} className={cn('link-entity', className)}>
      {label}
    </Link>
  );
}
