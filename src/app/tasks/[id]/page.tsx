'use client';

import { TaskDetailPage } from '@/components/features/tasks/TasksPage';
import { use } from 'react';

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <TaskDetailPage taskId={id} />;
}
