'use client';

import { Modal } from '@/components/ui/Modal';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { InitiativeLink } from '@/components/features/shared/InitiativeLink';
import { MemberLink } from '@/components/features/shared/MemberLink';
import { formatDate } from '@/lib/entities';
import { useAppStore } from '@/store';

interface MilestoneDetailModalProps {
  milestoneId: string | null;
  open: boolean;
  onClose: () => void;
}

export function MilestoneDetailModal({ milestoneId, open, onClose }: MilestoneDetailModalProps) {
  const entities = useAppStore((s) => s.entities);
  const milestone = milestoneId ? entities.milestones[milestoneId] : undefined;

  if (!milestone) return null;

  const variant =
    milestone.status === 'missed'
      ? 'danger'
      : milestone.status === 'at_risk'
        ? 'warning'
        : milestone.status === 'completed'
          ? 'success'
          : 'info';

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={milestone.title}
      description={`Due ${formatDate(milestone.dueDate)}`}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <StatusBadge label={milestone.status} variant={variant} />
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-400">{milestone.description}</p>
        <dl className="grid grid-cols-2 gap-3 text-sm">
          <dt className="text-slate-500">Initiative</dt>
          <dd>
            <InitiativeLink initiativeId={milestone.initiativeId} />
          </dd>
          <dt className="text-slate-500">Owner</dt>
          <dd>
            <MemberLink memberId={milestone.ownerId} />
          </dd>
          <dt className="text-slate-500">Due date</dt>
          <dd className="font-medium">{formatDate(milestone.dueDate)}</dd>
          {milestone.completedAt ? (
            <>
              <dt className="text-slate-500">Completed</dt>
              <dd className="font-medium">{formatDate(milestone.completedAt.slice(0, 10))}</dd>
            </>
          ) : null}
        </dl>
      </div>
    </Modal>
  );
}
