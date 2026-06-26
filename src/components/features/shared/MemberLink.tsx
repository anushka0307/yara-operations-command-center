'use client';

import { EntityLink } from '@/components/features/shared/EntityLink';
import { getMemberName } from '@/lib/entities';
import { useAppStore } from '@/store';

interface MemberLinkProps {
  memberId: string;
  className?: string;
}

export function MemberLink({ memberId, className }: MemberLinkProps) {
  const entities = useAppStore((s) => s.entities);

  return (
    <EntityLink
      type="member"
      id={memberId}
      label={getMemberName(entities, memberId)}
      className={className}
    />
  );
}
