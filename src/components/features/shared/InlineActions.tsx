'use client';

import { useToast } from '@/components/providers/ToastProvider';
import { useAppStore } from '@/store';
import type { Escalation } from '@/types';
import { ROUTES } from '@/routes';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

const btnPrimary = 'rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700';
const btnSuccess = 'rounded-md bg-green-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-green-700';

export function BlockerInlineActions({ blockerId, compact }: { blockerId: string; compact?: boolean }) {
  const router = useRouter();
  const { showToast } = useToast();
  const entities = useAppStore((s) => s.entities);
  const resolveBlocker = useAppStore((s) => s.resolveBlocker);
  const escalateBlocker = useAppStore((s) => s.escalateBlocker);
  const [confirmEscalate, setConfirmEscalate] = useState(false);

  const blocker = entities.blockers[blockerId];
  if (!blocker || blocker.resolvedAt) return null;

  function handleResolve() {
    resolveBlocker(blockerId);
    showToast('Blocker resolved');
  }

  function handleEscalate() {
    const escalation: Escalation = {
      id: `esc-gen-${Date.now()}`,
      initiativeId: blocker!.initiativeId,
      type: 'blocked_task',
      severity: blocker!.severity === 'critical' ? 'critical' : 'high',
      status: 'open',
      ownerId: blocker!.ownerId,
      dueDate: '2026-06-28',
      impact: blocker!.description,
      resolutionPlan: 'Escalated from blocker — assign leadership review within 48 hours.',
      relatedEntityType: 'blocker',
      relatedEntityId: blocker!.id,
      blockerId: blocker!.id,
      title: `Escalated: ${blocker!.title}`,
      description: blocker!.description,
      createdAt: new Date().toISOString(),
    };
    escalateBlocker(blockerId, escalation);
    showToast('Blocker escalated');
    setConfirmEscalate(false);
    router.push(ROUTES.escalations.detail(escalation.id));
  }

  return (
    <div className={`flex flex-wrap gap-2 ${compact ? '' : 'mt-2'}`}>
      <button type="button" onClick={handleResolve} className={btnSuccess}>
        Resolve
      </button>
      {!blocker.escalationId ? (
        confirmEscalate ? (
          <>
            <button type="button" onClick={handleEscalate} className={btnPrimary}>Confirm</button>
            <button type="button" onClick={() => setConfirmEscalate(false)} className="text-xs text-slate-500 hover:underline">Cancel</button>
          </>
        ) : (
          <button type="button" onClick={() => setConfirmEscalate(true)} className={btnPrimary}>
            Escalate
          </button>
        )
      ) : null}
    </div>
  );
}

export function TaskInlineActions({ taskId }: { taskId: string }) {
  const { showToast } = useToast();
  const entities = useAppStore((s) => s.entities);
  const updateTaskStatus = useAppStore((s) => s.updateTaskStatus);
  const assignTaskOwner = useAppStore((s) => s.assignTaskOwner);

  const task = entities.tasks[taskId];
  if (!task) return null;

  const members = Object.values(entities.members);

  function handleComplete() {
    updateTaskStatus(taskId, 'completed');
    showToast('Task completed');
  }

  function handleReassign(ownerId: string) {
    assignTaskOwner(taskId, ownerId);
    showToast('Task reassigned');
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {task.status !== 'completed' ? (
        <button type="button" onClick={handleComplete} className={btnSuccess}>
          Complete task
        </button>
      ) : null}
      <select
        value={task.ownerId}
        onChange={(e) => handleReassign(e.target.value)}
        className="rounded-md border px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
        aria-label="Reassign task"
      >
        {members.map((m) => (
          <option key={m.id} value={m.id}>Assign: {m.name}</option>
        ))}
      </select>
    </div>
  );
}

export function EscalationInlineActions({
  escalationId,
  resolutionPlan,
}: {
  escalationId: string;
  resolutionPlan: string;
}) {
  const { showToast } = useToast();
  const resolveEscalation = useAppStore((s) => s.resolveEscalation);
  const entities = useAppStore((s) => s.entities);
  const escalation = entities.escalations[escalationId];

  if (!escalation || (escalation.status !== 'open' && escalation.status !== 'in_progress')) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={() => {
        resolveEscalation(escalationId, resolutionPlan || 'Resolved via inline action.');
        showToast('Escalation resolved');
      }}
      className={btnSuccess}
    >
      Resolve escalation
    </button>
  );
}

export function ActionItemInlineActions({ actionItemId }: { actionItemId: string }) {
  const { showToast } = useToast();
  const updateActionItemStatus = useAppStore((s) => s.updateActionItemStatus);
  const entities = useAppStore((s) => s.entities);
  const item = entities.actionItems[actionItemId];

  if (!item || item.status === 'completed') return null;

  return (
    <button
      type="button"
      onClick={() => {
        updateActionItemStatus(actionItemId, 'completed');
        showToast('Action item completed');
      }}
      className={btnSuccess}
    >
      Complete
    </button>
  );
}
