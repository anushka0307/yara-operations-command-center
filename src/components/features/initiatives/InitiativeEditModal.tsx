'use client';

import { useEffect, useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { useToast } from '@/components/providers/ToastProvider';
import { initiativeStatuses } from '@/lib/entities';
import { useAppStore } from '@/store';
import type { InitiativePhase, InitiativeStatus, Priority } from '@/types';

const PHASES: InitiativePhase[] = ['discovery', 'planning', 'execution', 'stabilization', 'closure'];
const PRIORITIES: Priority[] = ['low', 'medium', 'high', 'critical'];

interface InitiativeEditModalProps {
  initiativeId: string;
  open: boolean;
  onClose: () => void;
}

export function InitiativeEditModal({ initiativeId, open, onClose }: InitiativeEditModalProps) {
  const entities = useAppStore((s) => s.entities);
  const updateInitiative = useAppStore((s) => s.updateInitiative);
  const { showToast } = useToast();
  const initiative = entities.initiatives[initiativeId];
  const members = Object.values(entities.members);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [ownerId, setOwnerId] = useState('');
  const [status, setStatus] = useState<InitiativeStatus>('in_progress');
  const [phase, setPhase] = useState<InitiativePhase>('execution');
  const [priority, setPriority] = useState<Priority>('medium');
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!initiative || !open) return;
    setName(initiative.name);
    setDescription(initiative.description);
    setOwnerId(initiative.ownerId);
    setStatus(initiative.status);
    setPhase(initiative.phase);
    setPriority(initiative.priority);
    setProgress(initiative.progress);
  }, [initiative, open]);

  if (!initiative) return null;

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    updateInitiative(initiativeId, {
      name: name.trim() || initiative!.name,
      description: description.trim(),
      ownerId,
      status,
      phase,
      priority,
      progress: Math.min(100, Math.max(0, progress)),
    });
    showToast('Initiative updated');
    onClose();
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Edit initiative"
      description="Update initiative details and progress."
      footer={
        <>
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" form="initiative-edit-form" className="btn-primary">
            Save changes
          </button>
        </>
      }
    >
      <form id="initiative-edit-form" onSubmit={handleSave} className="space-y-5">
        <div>
          <label htmlFor="init-name" className="text-field-label">
            Name
          </label>
          <input
            id="init-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="form-input"
            required
          />
        </div>
        <div>
          <label htmlFor="init-desc" className="text-field-label">
            Description
          </label>
          <textarea
            id="init-desc"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="form-textarea"
          />
        </div>
        <div>
          <label htmlFor="init-owner" className="text-field-label">
            Owner
          </label>
          <select id="init-owner" value={ownerId} onChange={(e) => setOwnerId(e.target.value)} className="form-select">
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="init-status" className="text-field-label">
              Status
            </label>
            <select
              id="init-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as InitiativeStatus)}
              className="form-select"
            >
              {initiativeStatuses().map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="init-phase" className="text-field-label">
              Phase
            </label>
            <select
              id="init-phase"
              value={phase}
              onChange={(e) => setPhase(e.target.value as InitiativePhase)}
              className="form-select"
            >
              {PHASES.map((p) => (
                <option key={p} value={p}>
                  {p.replace('_', ' ')}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="init-priority" className="text-field-label">
              Priority
            </label>
            <select
              id="init-priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
              className="form-select"
            >
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="init-progress" className="text-field-label">
              Progress (%)
            </label>
            <input
              id="init-progress"
              type="number"
              min={0}
              max={100}
              value={progress}
              onChange={(e) => setProgress(Number(e.target.value))}
              className="form-input"
            />
          </div>
        </div>
      </form>
    </Modal>
  );
}
