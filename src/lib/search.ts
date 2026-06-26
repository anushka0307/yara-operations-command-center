import type { EntityCollections } from '@/store/entities';
import { ROUTES } from '@/routes';

export type SearchResultType = 'initiative' | 'task' | 'member' | 'blocker';

export interface SearchResult {
  id: string;
  type: SearchResultType;
  title: string;
  subtitle: string;
  href: string;
}

export function globalSearch(entities: EntityCollections, query: string, limit = 8): SearchResult[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const results: SearchResult[] = [];

  for (const initiative of Object.values(entities.initiatives)) {
    if (
      initiative.name.toLowerCase().includes(q) ||
      initiative.description.toLowerCase().includes(q)
    ) {
      results.push({
        id: initiative.id,
        type: 'initiative',
        title: initiative.name,
        subtitle: initiative.status.replace('_', ' '),
        href: `/initiatives/${initiative.id}`,
      });
    }
  }

  for (const task of Object.values(entities.tasks)) {
    if (task.title.toLowerCase().includes(q) || task.description.toLowerCase().includes(q)) {
      results.push({
        id: task.id,
        type: 'task',
        title: task.title,
        subtitle: task.status.replace('_', ' '),
        href: `/tasks/${task.id}`,
      });
    }
  }

  for (const member of Object.values(entities.members)) {
    if (
      member.name.toLowerCase().includes(q) ||
      member.email.toLowerCase().includes(q) ||
      member.title.toLowerCase().includes(q)
    ) {
      results.push({
        id: member.id,
        type: 'member',
        title: member.name,
        subtitle: member.title,
        href: ROUTES.members.detail(member.id),
      });
    }
  }

  for (const blocker of Object.values(entities.blockers)) {
    if (
      !blocker.resolvedAt &&
      (blocker.title.toLowerCase().includes(q) || blocker.description.toLowerCase().includes(q))
    ) {
      results.push({
        id: blocker.id,
        type: 'blocker',
        title: blocker.title,
        subtitle: blocker.severity,
        href: `/blockers/${blocker.id}`,
      });
    }
  }

  return results.slice(0, limit);
}
