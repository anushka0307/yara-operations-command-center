'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  AlertTriangle,
  Ban,
  Calendar,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  FileText,
  LayoutDashboard,
  Settings,
  Target,
  Users,
} from 'lucide-react';
import { formatMemberRole } from '@/lib/format';
import { isNavActive } from '@/lib/nav';
import { cn } from '@/lib/utils';
import { ROUTES } from '@/routes';
import { useAppStore } from '@/store';
import { useStoreCount } from '@/hooks/useStoreDerived';
import { MemberAvatar } from '@/components/ui/MemberAvatar';
import { useShell } from './ShellContext';

const iconMap = {
  'layout-dashboard': LayoutDashboard,
  target: Target,
  'check-square': CheckSquare,
  users: Users,
  calendar: Calendar,
  ban: Ban,
  'alert-triangle': AlertTriangle,
  'file-text': FileText,
  settings: Settings,
} as const;

const NAV_LINKS = [
  { label: 'Dashboard', path: ROUTES.dashboard, icon: 'layout-dashboard' as const },
  { label: 'Initiatives', path: ROUTES.initiatives.list, icon: 'target' as const },
  { label: 'Tasks', path: ROUTES.tasks.root, icon: 'check-square' as const, badgeKey: 'overdueTasks' as const },
  { label: 'Teams', path: ROUTES.teams.list, icon: 'users' as const },
  { label: 'Meetings', path: ROUTES.meetings.list, icon: 'calendar' as const },
  { label: 'Blockers', path: ROUTES.blockers.list, icon: 'ban' as const, badgeKey: 'blockers' as const },
  { label: 'Escalations', path: ROUTES.escalations.list, icon: 'alert-triangle' as const, badgeKey: 'escalations' as const },
  { label: 'Reports', path: ROUTES.reports.list, icon: 'file-text' as const },
  { label: 'Settings', path: ROUTES.settings, icon: 'settings' as const },
];

function NavBadge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <span className="ml-auto inline-flex min-w-[1.125rem] items-center justify-center rounded-full bg-red-100 px-1 py-px text-[11px] font-semibold leading-none text-health-red dark:bg-red-950 dark:text-red-400">
      {count > 99 ? '99+' : count}
    </span>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  const { mobileNavOpen, setMobileNavOpen } = useShell();
  const hydrated = useAppStore((s) => s._hydrated);
  const collapsed = useAppStore((s) => s.ui.sidebarCollapsed);
  const showCollapsed = hydrated && collapsed;
  const setSidebarCollapsed = useAppStore((s) => s.setSidebarCollapsed);
  const member = useAppStore((s) => s.entities.members[s.currentMemberId]);
  const openBlockers = useStoreCount((s) => s.getOpenBlockers().length);
  const openEscalations = useStoreCount((s) => s.getOpenEscalations().length);
  const overdueTasks = useStoreCount((s) => s.getOverdueTasks().length);

  const badgeCounts = {
    blockers: openBlockers,
    escalations: openEscalations,
    overdueTasks: overdueTasks,
  };

  return (
    <aside
      className={cn(
        'fixed inset-y-0 left-0 z-50 flex flex-col border-r border-surface-border bg-surface transition-[transform,width] duration-200 dark:border-theme-border dark:bg-theme-bg',
        'w-64 lg:translate-x-0',
        mobileNavOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        showCollapsed ? 'lg:w-[72px]' : 'lg:w-64',
      )}
    >
      <div className={cn('flex h-14 items-center border-b border-surface-border px-3.5 dark:border-slate-700', showCollapsed && 'lg:justify-center lg:px-2')}>
        <div className={cn('min-w-0', showCollapsed && 'lg:hidden')}>
          <p className="truncate text-body font-semibold text-slate-900 dark:text-white">Yara</p>
          <p className="truncate text-caption text-slate-500 dark:text-theme-text-secondary">Operations Command Center</p>
        </div>
        <div className={cn('hidden h-8 w-8 items-center justify-center rounded-lg bg-primary text-caption font-bold text-primary-foreground', showCollapsed && 'lg:flex')}>
          Y
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-2 py-3" aria-label="Main navigation">
        <ul className="space-y-px">
          {NAV_LINKS.map((item) => {
            const Icon = iconMap[item.icon];
            const active = isNavActive(pathname, item.path);
            const badge = item.badgeKey ? badgeCounts[item.badgeKey] : 0;

            return (
              <li key={item.path}>
                <Link
                  href={item.path}
                  title={showCollapsed ? item.label : undefined}
                  onClick={() => setMobileNavOpen(false)}
                  className={cn(
                    'relative flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-body font-medium transition-all duration-200',
                    active
                      ? 'bg-primary-muted text-primary shadow-sm dark:bg-theme-elevated dark:text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-theme-text-secondary dark:hover:bg-theme-elevated dark:hover:text-white',
                    showCollapsed ? 'lg:justify-center lg:px-2' : '',
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className={cn('truncate', showCollapsed && 'lg:hidden')}>{item.label}</span>
                  <span className={cn(showCollapsed && 'lg:hidden')}>
                    <NavBadge count={badge} />
                  </span>
                  {showCollapsed && badge > 0 ? (
                    <span className="absolute right-2 top-2 hidden h-2 w-2 rounded-full bg-health-red lg:block" />
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-surface-border p-2 dark:border-slate-700">
        {member ? (
          <div className={cn('mb-1.5 flex items-center gap-2.5 rounded-md px-1 py-1', showCollapsed && 'lg:justify-center lg:px-0')}>
            <MemberAvatar name={member.name} size="sm" />
            <div className={cn('min-w-0 flex-1', showCollapsed && 'lg:hidden')}>
              <p className="truncate text-body font-medium text-slate-900 dark:text-white">{member.name}</p>
              <p className="truncate text-caption text-slate-500 dark:text-theme-text-secondary">{formatMemberRole(member.role)}</p>
            </div>
          </div>
        ) : null}

        <button
          type="button"
          onClick={() => setSidebarCollapsed(!collapsed)}
          className="hidden h-7 w-full items-center justify-center gap-1.5 rounded-md border border-surface-border px-2.5 text-caption font-medium text-slate-600 transition-colors hover:bg-slate-100 dark:border-theme-border dark:text-theme-text-secondary dark:hover:bg-theme-elevated lg:flex"
          aria-label={showCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {showCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          <span className={cn(showCollapsed && 'lg:hidden')}>Collapse</span>
        </button>
      </div>
    </aside>
  );
}
