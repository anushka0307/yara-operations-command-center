import { ROUTES } from '@/routes';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

const PAGE_TITLES: Record<string, string> = {
  [ROUTES.dashboard]: 'Dashboard',
  [ROUTES.initiatives.list]: 'Initiatives',
  [ROUTES.tasks.root]: 'Tasks',
  [ROUTES.teams.list]: 'Teams',
  [ROUTES.meetings.list]: 'Meetings',
  '/blockers': 'Blockers',
  '/escalations': 'Escalations',
  [ROUTES.reports.list]: 'Reports',
  [ROUTES.reports.generate]: 'Generate Report',
  [ROUTES.settings]: 'Settings',
};

export function getPageTitle(pathname: string): string {
  if (PAGE_TITLES[pathname]) {
    return PAGE_TITLES[pathname];
  }

  const segments = pathname.split('/').filter(Boolean);
  if (segments.length === 0) return 'Dashboard';

  const root = `/${segments[0]}`;
  if (PAGE_TITLES[root]) {
    if (segments.length === 1) return PAGE_TITLES[root];
    return `${PAGE_TITLES[root]} Detail`;
  }

  return segments[segments.length - 1]
    .split('-')
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join(' ');
}

export function getBreadcrumbs(pathname: string): BreadcrumbItem[] {
  const crumbs: BreadcrumbItem[] = [{ label: 'Home', href: ROUTES.dashboard }];

  if (pathname === ROUTES.dashboard) {
    return [{ label: 'Dashboard' }];
  }

  const segments = pathname.split('/').filter(Boolean);
  let currentPath = '';

  segments.forEach((segment, index) => {
    currentPath += `/${segment}`;
    const isLast = index === segments.length - 1;
    const label =
      PAGE_TITLES[currentPath] ??
      segment
        .split('-')
        .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
        .join(' ');

    crumbs.push({
      label,
      href: isLast ? undefined : currentPath,
    });
  });

  return crumbs;
}

export function isNavActive(pathname: string, href: string): boolean {
  if (href === ROUTES.dashboard) {
    return pathname === ROUTES.dashboard;
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}
