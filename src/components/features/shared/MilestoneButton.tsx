'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';
import { MilestoneDetailModal } from '@/components/features/shared/MilestoneDetailModal';

interface MilestoneButtonProps {
  milestoneId: string;
  children: React.ReactNode;
  className?: string;
}

export function MilestoneButton({ milestoneId, children, className }: MilestoneButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          'text-left transition-colors hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 dark:hover:text-blue-400',
          className,
        )}
      >
        {children}
      </button>
      <MilestoneDetailModal milestoneId={milestoneId} open={open} onClose={() => setOpen(false)} />
    </>
  );
}
