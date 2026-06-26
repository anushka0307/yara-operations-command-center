'use client';

import { TeamDetailPage } from '@/components/features/teams/TeamsPage';
import { use } from 'react';

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <TeamDetailPage teamId={id} />;
}
