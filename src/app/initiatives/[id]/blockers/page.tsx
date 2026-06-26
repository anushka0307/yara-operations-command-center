'use client';

import { InitiativeBlockersTab } from '@/components/features/initiatives/InitiativeTabs';
import { use } from 'react';

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <InitiativeBlockersTab initiativeId={id} />;
}
