'use client';

import { InitiativeDetailLayout } from '@/components/features/initiatives/InitiativeDetail';
import { use } from 'react';

export default function InitiativeLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return <InitiativeDetailLayout initiativeId={id}>{children}</InitiativeDetailLayout>;
}
