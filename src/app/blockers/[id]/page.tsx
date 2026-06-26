'use client';

import { BlockerDetailPage } from '@/components/features/blockers/BlockersPage';
import { use } from 'react';

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <BlockerDetailPage blockerId={id} />;
}
