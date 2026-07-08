'use client';

import { DEMO_PERSONAS } from '@/types/enums';
import { useAppStore } from '@/store';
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
  const sidebarCollapsed = useAppStore((s) => s.ui.sidebarCollapsed);

  return (
    <PageContainer>
      <SectionHeader
        title="Settings"
        description="Persona and demo data preferences — saved automatically. Use the sun/moon icon in the header to switch theme."
      />
      <div className="max-w-xl space-y-6">
        <Card>
          <h3 className="text-card-title">Demo persona switcher</h3>
          <p className="text-supporting mt-1">Switch perspective without authentication.</p>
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
                        ? 'border-primary bg-primary-muted dark:border-primary dark:bg-theme-elevated'
                        : 'border-surface-border hover:bg-slate-50 dark:border-theme-border dark:hover:bg-theme-elevated',
                    )}
                  >
                    <MemberAvatar name={member.name} size="sm" />
                    <span>
                      <span className="block text-base font-medium dark:text-white">{member.personaLabel}</span>
                      <span className="text-meta block">{member.name}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Card>

        <Card>
          <h3 className="text-card-title">Layout</h3>
          <p className="text-supporting mt-1">
            Sidebar is {sidebarCollapsed ? 'collapsed' : 'expanded'}. Toggle from the sidebar footer.
          </p>
        </Card>

        <Card>
          <h3 className="text-card-title">Reset demo data</h3>
          <p className="text-supporting mt-1">
            Restore all initiatives, tasks, blockers, and reports to the original seed dataset.
          </p>
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Reset all demo data to seed state?')) {
                resetToSeed();
              }
            }}
            className="btn-secondary mt-4 border-health-red text-health-red hover:bg-red-50 dark:hover:bg-red-950/40"
          >
            Reset demo data
          </button>
        </Card>
      </div>
    </PageContainer>
  );
}
