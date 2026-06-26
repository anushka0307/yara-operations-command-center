'use client';

import { MeetingDetailPage } from '@/components/features/meetings/MeetingsPage';
import { use } from 'react';

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <MeetingDetailPage meetingId={id} />;
}
