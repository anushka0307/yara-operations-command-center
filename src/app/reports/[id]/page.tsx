'use client';

import { ReportDetailPage } from '@/components/features/reports/ReportsPage';
import { use } from 'react';

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <ReportDetailPage reportId={id} />;
}
