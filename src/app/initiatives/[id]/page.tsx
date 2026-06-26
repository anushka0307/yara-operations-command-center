'use client';

import { InitiativeOverviewTab } from '@/components/features/initiatives/InitiativeDetail';
import { use } from 'react';

export default function InitiativeOverviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <InitiativeOverviewTab initiativeId={id} />;
}
