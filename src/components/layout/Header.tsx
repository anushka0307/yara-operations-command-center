'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Bell,
  ChevronDown,
  FileText,
  Menu,
  Plus,
  Search,
  Settings,
  Calendar,
  Ban,
  CheckSquare,
  Target,
  X,
} from 'lucide-react';
import { formatDateTime } from '@/lib/format';
import { getBreadcrumbs, getPageTitle } from '@/lib/nav';
import {
  deriveNotifications,
  getUnreadNotificationCount,
} from '@/lib/notifications';
import { globalSearch, type SearchResult } from '@/lib/search';
import { cn } from '@/lib/utils';
import { ROUTES } from '@/routes';
import { DEMO_PERSONAS } from '@/types/enums';
import { useAppStore } from '@/store';
import { useEntitiesDerived } from '@/hooks/useStoreDerived';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { EmptyState } from '@/components/ui/EmptyState';
import { MemberAvatar } from '@/components/ui/MemberAvatar';
import { NotificationPanel } from '@/components/layout/NotificationPanel';
import { useShell } from './ShellContext';
import type { QuickActionType } from '@/components/features/quick-actions/QuickActionModals';
const QUICK_ACTIONS: { label: string; icon: typeof Target; action: QuickActionType }[] = [
  { label: 'Create initiative', icon: Target, action: 'initiative' },
  { label: 'Create task', icon: CheckSquare, action: 'task' },
  { label: 'Create blocker', icon: Ban, action: 'blocker' },
  { label: 'Schedule meeting', icon: Calendar, action: 'meeting' },
  { label: 'Generate report', icon: FileText, action: 'report' },
];

const SEARCH_TYPE_LABELS: Record<SearchResult['type'], string> = {
  initiative: 'Initiative',
  task: 'Task',
  member: 'Member',
  blocker: 'Blocker',
};

interface HeaderProps {
  pathname: string;
}

export function Header({ pathname }: HeaderProps) {
  const router = useRouter();
  const { setQuickAction, setMobileNavOpen } = useShell();
  const [now, setNow] = useState(() => new Date());
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [actionsOpen, setActionsOpen] = useState(false);
  const [memberOpen, setMemberOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);

  const currentMemberId = useAppStore((s) => s.currentMemberId);
  const setCurrentMember = useAppStore((s) => s.setCurrentMember);
  const readNotificationIds = useAppStore((s) => s.ui.readNotificationIds);
  const markNotificationRead = useAppStore((s) => s.markNotificationRead);
  const markAllNotificationsRead = useAppStore((s) => s.markAllNotificationsRead);
  const members = useAppStore((s) => s.entities.members);
  const member = members[currentMemberId];
  const demoMembers = useMemo(
    () => DEMO_PERSONAS.map((id) => members[id]).filter(Boolean),
    [members],
  );
  const notifications = useEntitiesDerived((s) =>
    deriveNotifications(s.entities, s.currentMemberId),
  );
  const unreadCount = useMemo(
    () => getUnreadNotificationCount(notifications, readNotificationIds),
    [notifications, readNotificationIds],
  );

  const pageTitle = getPageTitle(pathname);
  const breadcrumbs = getBreadcrumbs(pathname);
  const searchResults = useMemo(() => {
    if (!debouncedQuery.trim()) return [];
    return globalSearch(useAppStore.getState().entities, debouncedQuery);
  }, [debouncedQuery]);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(searchQuery), 200);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setSearchOpen(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
        setNotificationsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  function handleSearchSelect(result: SearchResult) {
    setSearchQuery('');
    setDebouncedQuery('');
    setSearchOpen(false);
    router.push(result.href);
  }

  function handleQuickAction(action: QuickActionType) {
    setActionsOpen(false);
    setQuickAction(action);
  }

  function handleMemberSwitch(memberId: string) {
    setCurrentMember(memberId);
    setMemberOpen(false);
  }

  function renderSearchResults() {
    if (!debouncedQuery.trim()) return null;
    return (
      <div className="absolute left-0 right-0 top-full z-[55] mt-2 overflow-hidden rounded-xl border border-surface-border bg-surface shadow-elevated animate-slide-up dark:border-slate-700 dark:bg-slate-900">
        {searchResults.length === 0 ? (
          <EmptyState
            title="No results found"
            description="Try a different search term or check your spelling."
            className="border-0 bg-transparent py-8 shadow-none"
          />
        ) : (
          <ul>
            {searchResults.map((result) => (
              <li key={`${result.type}-${result.id}`}>
                <button
                  type="button"
                  onClick={() => handleSearchSelect(result)}
                  className="flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  <span className="mt-0.5 text-xs font-medium uppercase tracking-wide text-slate-400">
                    {SEARCH_TYPE_LABELS[result.type]}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                      {result.title}
                    </span>
                    <span className="block truncate text-xs text-slate-500 dark:text-slate-400">
                      {result.subtitle}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  }

  return (
    <header className="sticky top-0 z-50 border-b border-surface-border bg-surface/95 shadow-sm backdrop-blur-md dark:border-slate-700 dark:bg-slate-950/95">
      <div className="flex h-16 min-w-0 items-center gap-2 px-4 sm:gap-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => setMobileNavOpen(true)}
          className="shrink-0 rounded-md p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 lg:hidden"
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0 flex-1">
          <h1 className="text-page-title truncate">{pageTitle}</h1>
          <Breadcrumbs items={breadcrumbs} className="mt-1 hidden min-w-0 sm:flex" />
        </div>

        <div ref={searchRef} className="relative hidden min-w-0 flex-1 md:block md:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSearchOpen(true);
            }}
            onFocus={() => setSearchOpen(true)}
            placeholder="Search initiatives, tasks, members, blockers…"
            className="form-input mt-0 pl-9"
          />
          {searchOpen ? renderSearchResults() : null}
        </div>

        <button
          type="button"
          onClick={() => setMobileSearchOpen((open) => !open)}
          className="shrink-0 rounded-md p-2 text-slate-600 transition-colors hover:bg-slate-100 md:hidden dark:text-slate-400 dark:hover:bg-slate-800"
          aria-label={mobileSearchOpen ? 'Close search' : 'Open search'}
        >
          {mobileSearchOpen ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
        </button>

        <p className="hidden shrink-0 text-sm text-slate-500 xl:block dark:text-slate-400">
          {formatDateTime(now)}
        </p>

        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setActionsOpen(!actionsOpen)}
            className="inline-flex min-h-10 items-center gap-1 rounded-lg bg-primary px-2 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-all hover:bg-blue-700 hover:shadow-md active:scale-[0.98] sm:gap-2 sm:px-3"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Quick actions</span>
            <ChevronDown className="hidden h-4 w-4 opacity-70 sm:block" />
          </button>
          {actionsOpen ? (
            <>
              <div className="fixed inset-0 z-[54]" onClick={() => setActionsOpen(false)} aria-hidden />
              <div className="absolute right-0 top-full z-[55] mt-1 w-52 overflow-hidden rounded-md border border-surface-border bg-surface shadow-lg dark:border-slate-700 dark:bg-slate-900">
                {QUICK_ACTIONS.map((action) => (
                  <button
                    key={action.label}
                    type="button"
                    onClick={() => handleQuickAction(action.action)}
                    className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-slate-700 transition-colors hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <action.icon className="h-4 w-4 text-slate-400" />
                    {action.label}
                  </button>
                ))}
              </div>
            </>
          ) : null}
        </div>

        <div ref={notificationsRef} className="relative shrink-0">
          <button
            type="button"
            onClick={() => setNotificationsOpen(!notificationsOpen)}
            className="relative rounded-md p-2 text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
            aria-label="Notifications"
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 ? (
              <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-health-red px-1 text-[10px] font-semibold text-white">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            ) : null}
          </button>
          {notificationsOpen ? (
            <>
              <div className="fixed inset-0 z-[54]" onClick={() => setNotificationsOpen(false)} aria-hidden />
              <NotificationPanel
                notifications={notifications}
                readNotificationIds={readNotificationIds}
                onMarkRead={markNotificationRead}
                onMarkAllRead={() => markAllNotificationsRead(notifications.map((n) => n.id))}
                onClose={() => setNotificationsOpen(false)}
              />
            </>
          ) : null}
        </div>

        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setMemberOpen(!memberOpen)}
            className="flex items-center gap-2 rounded-md border border-surface-border px-2 py-1.5 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
            aria-label="Switch member persona"
          >
            <MemberAvatar name={member?.name ?? 'User'} size="sm" />
            <span className="hidden max-w-[8rem] truncate text-sm font-medium text-slate-900 dark:text-slate-100 lg:inline">
              {member?.personaLabel ?? 'Member'}
            </span>
            <ChevronDown className="hidden h-4 w-4 text-slate-400 sm:block" />
          </button>
          {memberOpen ? (
            <>
              <div className="fixed inset-0 z-[54]" onClick={() => setMemberOpen(false)} aria-hidden />
              <div className="absolute right-0 top-full z-[55] mt-1 w-64 overflow-hidden rounded-md border border-surface-border bg-surface shadow-lg dark:border-slate-700 dark:bg-slate-900">
                <p className="border-b border-surface-border px-4 py-2 text-xs font-medium uppercase tracking-wide text-slate-500 dark:border-slate-700 dark:text-slate-400">
                  Switch persona
                </p>
                {demoMembers.map((persona) => {
                  const isActive = persona.id === currentMemberId;
                  return (
                    <button
                      key={persona.id}
                      type="button"
                      onClick={() => handleMemberSwitch(persona.id)}
                      className={cn(
                        'flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800',
                        isActive && 'bg-primary-muted dark:bg-blue-950',
                      )}
                    >
                      <MemberAvatar name={persona.name} size="sm" />
                      <span>
                        <span className="block text-sm font-medium text-slate-900 dark:text-slate-100">
                          {persona.personaLabel}
                        </span>
                        <span className="block text-xs text-slate-500 dark:text-slate-400">{persona.name}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </>
          ) : null}
        </div>

        <Link
          href={ROUTES.settings}
          className="shrink-0 rounded-md p-2 text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          aria-label="Settings"
        >
          <Settings className="h-5 w-5" />
        </Link>
      </div>

      {mobileSearchOpen ? (
        <div ref={searchRef} className="border-t border-surface-border px-4 py-3 md:hidden dark:border-slate-700">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchOpen(true);
              }}
              onFocus={() => setSearchOpen(true)}
              placeholder="Search initiatives, tasks, members…"
              className="w-full rounded-md border border-surface-border bg-surface-muted py-2.5 pl-9 pr-3 text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-primary focus:ring-1 focus:ring-primary dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
            {searchOpen ? renderSearchResults() : null}
          </div>
        </div>
      ) : null}
    </header>
  );
}
