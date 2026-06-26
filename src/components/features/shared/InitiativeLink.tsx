'use client';

import { EntityLink } from '@/components/features/shared/EntityLink';
import { getInitiativeName } from '@/lib/entities';
import { useAppStore } from '@/store';

interface InitiativeLinkProps {
  initiativeId: string;
  className?: string;
}

export function InitiativeLink({ initiativeId, className }: InitiativeLinkProps) {
  const entities = useAppStore((s) => s.entities);

  return (
    <EntityLink
      type="initiative"
      id={initiativeId}
      label={getInitiativeName(entities, initiativeId)}
      className={className}
    />
  );
}
