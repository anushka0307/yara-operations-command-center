'use client';

import { EscalationDetailPage } from '@/components/features/escalations/EscalationsPage';
import { use } from 'react';

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <EscalationDetailPage escalationId={id} />;
}
