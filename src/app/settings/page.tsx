'use client';

import { DEMO_PERSONAS } from '@/types/enums';
import { useAppStore } from '@/store';
import { defaultMemberPreferences } from '@/store/types';
import { PageContainer } from '@/components/ui/PageContainer';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Card } from '@/components/features/shared/Card';
import { MemberAvatar } from '@/components/ui/MemberAvatar';
import { cn } from '@/lib/utils';

export default function SettingsPage() {
  const currentMemberId = useAppStore((s) => s.currentMemberId);
  const setCurrentMember = useAppStore((s) => s.setCurrentMember);
  const resetToSeed = useAppStore((s) => s.resetToSeed);
  const entities = useAppStore((s) => s.entities);
  const prefs = useAppStore(
    (s) => s.memberPreferences[currentMemberId] ?? defaultMemberPreferences,
  );
  const updateMemberPreferences = useAppStore((s) => s.updateMemberPreferences);
  const sidebarCollapsed = useAppStore((s) => s.ui.sidebarCollapsed);

  return (
    <PageContainer>
      <SectionHeader
        title="Settings"
        description="Theme, persona, and demo data preferences — saved automatically."
      />
      <div className="max-w-xl space-y-6">
        <Card>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Theme preference</h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Choose your preferred appearance.</p>
          <div className="mt-4 flex gap-2">
            {(['light', 'dark'] as const).map((theme) => (
              <button
                key={theme}
                type="button"
                onClick={() => updateMemberPreferences(currentMemberId, { theme })}
                className={cn(
                  'rounded-md border px-4 py-2 text-sm font-medium capitalize transition-colors',
                  prefs.theme === theme
                    ? 'border-primary bg-primary-muted text-primary dark:bg-blue-950 dark:text-blue-300'
                    : 'border-surface-border text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800',
                )}
              >
                {theme}
              </button>
            ))}
          </div>
        </Card>

        <Card>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Demo persona switcher</h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Switch perspective without authentication.</p>
          <ul className="mt-4 space-y-2">
            {DEMO_PERSONAS.map((personaId) => {
              const member = entities.members[personaId];
              if (!member) return null;
              const active = personaId === currentMemberId;
              return (
                <li key={personaId}>
                  <button
                    type="button"
                    onClick={() => setCurrentMember(personaId)}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-md border px-3 py-2 text-left transition-colors',
                      active
                        ? 'border-primary bg-primary-muted dark:bg-blue-950'
                        : 'border-surface-border hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800',
                    )}
                  >
                    <MemberAvatar name={member.name} size="sm" />
                    <span>
                      <span className="block text-sm font-medium">{member.personaLabel}</span>
                      <span className="block text-xs text-slate-500">{member.name}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Card>

        <Card>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Layout</h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Sidebar is {sidebarCollapsed ? 'collapsed' : 'expanded'}. Toggle from the sidebar footer.
          </p>
        </Card>

        <Card>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Reset demo data</h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Restore all initiatives, tasks, blockers, and reports to the original seed dataset.
          </p>
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Reset all demo data to seed state?')) {
                resetToSeed();
              }
            }}
            className="mt-4 rounded-md border border-health-red px-4 py-2 text-sm font-medium text-health-red hover:bg-red-50 dark:hover:bg-red-950"
          >
            Reset demo data
          </button>
        </Card>
      </div>
    </PageContainer>
  );
}
