'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Modal } from '@/components/ui/Modal';
import { useToast } from '@/components/providers/ToastProvider';
import { formatDate } from '@/lib/entities';
import {
  createBlockerEntity,
  createInitiativeEntity,
  createMeetingEntity,
  createReportEntity,
  createTaskEntity,
} from '@/lib/create-entities';
import { ROUTES } from '@/routes';
import { getAppState, useAppStore } from '@/store';
import type { BlockerSeverity, InitiativeCategory, Priority, ReportType } from '@/types';

export type QuickActionType = 'initiative' | 'task' | 'blocker' | 'meeting' | 'report';

interface QuickActionModalsProps {
  active: QuickActionType | null;
  onClose: () => void;
}

const inputClass = 'form-input';
const selectClass = 'form-select';
const textareaClass = 'form-textarea';

const REPORT_TYPE_LABELS: Record<ReportType, string> = {
  weekly_status: 'Weekly Status',
  leadership_summary: 'Leadership Summary',
  initiative_health: 'Initiative Health',
  team_performance: 'Team Performance',
};

export function QuickActionModals({ active, onClose }: QuickActionModalsProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const entities = useAppStore((s) => s.entities);
  const currentMemberId = useAppStore((s) => s.currentMemberId);
  const addInitiative = useAppStore((s) => s.addInitiative);
  const addTask = useAppStore((s) => s.addTask);
  const addBlocker = useAppStore((s) => s.addBlocker);
  const addMeeting = useAppStore((s) => s.addMeeting);
  const addReport = useAppStore((s) => s.addReport);
  const getTeamUtilization = useAppStore((s) => s.getTeamUtilization);

  const members = Object.values(entities.members);
  const initiatives = Object.values(entities.initiatives);
  const tasks = Object.values(entities.tasks);
  const departments = Object.values(entities.departments);

  const [initName, setInitName] = useState('');
  const [initObjective, setInitObjective] = useState('');
  const [initCategory, setInitCategory] = useState<InitiativeCategory>('operations');
  const [initOwnerId, setInitOwnerId] = useState(currentMemberId);

  const [taskTitle, setTaskTitle] = useState('');
  const [taskDescription, setTaskDescription] = useState('');
  const [taskInitiativeId, setTaskInitiativeId] = useState(initiatives[0]?.id ?? '');
  const [taskOwnerId, setTaskOwnerId] = useState(currentMemberId);
  const [taskPriority, setTaskPriority] = useState<Priority>('medium');
  const [taskDueDate, setTaskDueDate] = useState('2026-07-15');

  const [blockerTitle, setBlockerTitle] = useState('');
  const [blockerDescription, setBlockerDescription] = useState('');
  const [blockerInitiativeId, setBlockerInitiativeId] = useState(initiatives[0]?.id ?? '');
  const [blockerTaskId, setBlockerTaskId] = useState('');
  const [blockerOwnerId, setBlockerOwnerId] = useState(currentMemberId);
  const [blockerSeverity, setBlockerSeverity] = useState<BlockerSeverity>('high');

  const [meetingTitle, setMeetingTitle] = useState('');
  const [meetingInitiativeId, setMeetingInitiativeId] = useState('');
  const [meetingDate, setMeetingDate] = useState('2026-06-25');
  const [meetingTime, setMeetingTime] = useState('10:00');
  const [meetingDuration, setMeetingDuration] = useState(60);
  const [meetingAgenda, setMeetingAgenda] = useState('');
  const [meetingParticipants, setMeetingParticipants] = useState<string[]>([currentMemberId]);

  const [reportType, setReportType] = useState<ReportType>('weekly_status');
  const [reportPeriodStart, setReportPeriodStart] = useState('2026-06-14');
  const [reportPeriodEnd, setReportPeriodEnd] = useState('2026-06-20');
  const [reportInitiativeId, setReportInitiativeId] = useState('');

  function resetAndClose(message: string, href?: string) {
    showToast(message);
    onClose();
    if (href) router.push(href);
  }

  function handleCreateInitiative(e: React.FormEvent) {
    e.preventDefault();
    const initiative = createInitiativeEntity({
      name: initName,
      objective: initObjective,
      ownerId: initOwnerId,
      category: initCategory,
      departmentIds: departments.slice(0, 2).map((d) => d.id),
    });
    addInitiative(initiative);
    setInitName('');
    setInitObjective('');
    resetAndClose('Initiative created', ROUTES.initiatives.detail(initiative.id));
  }

  function handleCreateTask(e: React.FormEvent) {
    e.preventDefault();
    const task = createTaskEntity(entities, {
      title: taskTitle,
      description: taskDescription,
      initiativeId: taskInitiativeId,
      ownerId: taskOwnerId,
      priority: taskPriority,
      dueDate: taskDueDate,
    });
    addTask(task);
    setTaskTitle('');
    setTaskDescription('');
    resetAndClose('Task created', ROUTES.tasks.detail(task.id));
  }

  function handleCreateBlocker(e: React.FormEvent) {
    e.preventDefault();
    const blocker = createBlockerEntity({
      title: blockerTitle,
      description: blockerDescription,
      initiativeId: blockerInitiativeId,
      ownerId: blockerOwnerId,
      severity: blockerSeverity,
      taskId: blockerTaskId || undefined,
    });
    addBlocker(blocker);
    setBlockerTitle('');
    setBlockerDescription('');
    resetAndClose('Blocker created', ROUTES.blockers.detail(blocker.id));
  }

  function handleScheduleMeeting(e: React.FormEvent) {
    e.preventDefault();
    const meeting = createMeetingEntity({
      title: meetingTitle,
      initiativeId: meetingInitiativeId || undefined,
      scheduledAt: `${meetingDate}T${meetingTime}:00.000Z`,
      durationMinutes: meetingDuration,
      participantIds: meetingParticipants.length ? meetingParticipants : [currentMemberId],
      agenda: meetingAgenda || 'Agenda to be confirmed.',
    });
    addMeeting(meeting);
    setMeetingTitle('');
    setMeetingAgenda('');
    resetAndClose('Meeting scheduled', ROUTES.meetings.detail(meeting.id));
  }

  function handleGenerateReport(e: React.FormEvent) {
    e.preventDefault();
    const state = getAppState();
    const report = createReportEntity({
      type: reportType,
      periodStart: reportPeriodStart,
      periodEnd: reportPeriodEnd,
      initiativeId: reportInitiativeId || undefined,
      generatedById: currentMemberId,
      kpis: state.getDashboardKpis(),
      entities: state.entities,
      getTeamUtilization: state.getTeamUtilization,
    });
    addReport(report);
    resetAndClose('Report generated', ROUTES.reports.detail(report.id));
  }

  function toggleParticipant(memberId: string) {
    setMeetingParticipants((prev) =>
      prev.includes(memberId) ? prev.filter((id) => id !== memberId) : [...prev, memberId],
    );
  }

  const initiativeTasks = tasks.filter((t) => t.initiativeId === blockerInitiativeId);

  return (
    <>
      <Modal
        open={active === 'initiative'}
        onClose={onClose}
        title="Create initiative"
        description="Start a new cross-functional program."
      >
        <form onSubmit={handleCreateInitiative} className="space-y-5">
          <div>
            <label className="text-field-label">Name</label>
            <input required value={initName} onChange={(e) => setInitName(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className="text-field-label">Objective</label>
            <textarea required value={initObjective} onChange={(e) => setInitObjective(e.target.value)} rows={3} className={inputClass} />
          </div>
          <div>
            <label className="text-field-label">Category</label>
            <select value={initCategory} onChange={(e) => setInitCategory(e.target.value as InitiativeCategory)} className={inputClass}>
              <option value="operations">Operations</option>
              <option value="event">Event</option>
              <option value="procurement">Procurement</option>
              <option value="recruitment">Recruitment</option>
              <option value="technology">Technology</option>
              <option value="compliance">Compliance</option>
              <option value="marketing">Marketing</option>
            </select>
          </div>
          <div>
            <label className="text-field-label">Owner</label>
            <select value={initOwnerId} onChange={(e) => setInitOwnerId(e.target.value)} className={inputClass}>
              {members.map((m) => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
          </div>
          <button type="submit" className="btn-primary">
            Create initiative
          </button>
        </form>
      </Modal>

      <Modal open={active === 'task'} onClose={onClose} title="Create task" description="Add a task to an initiative.">
        <form onSubmit={handleCreateTask} className="space-y-4">
          <div>
            <label className="text-field-label">Title</label>
            <input required value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className="text-field-label">Description</label>
            <textarea value={taskDescription} onChange={(e) => setTaskDescription(e.target.value)} rows={2} className={inputClass} />
          </div>
          <div>
            <label className="text-field-label">Initiative</label>
            <select value={taskInitiativeId} onChange={(e) => setTaskInitiativeId(e.target.value)} className={inputClass}>
              {initiatives.map((i) => (
                <option key={i.id} value={i.id}>{i.name}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="text-field-label">Owner</label>
              <select value={taskOwnerId} onChange={(e) => setTaskOwnerId(e.target.value)} className={inputClass}>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-field-label">Priority</label>
              <select value={taskPriority} onChange={(e) => setTaskPriority(e.target.value as Priority)} className={inputClass}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-field-label">Due date</label>
            <input type="date" required value={taskDueDate} onChange={(e) => setTaskDueDate(e.target.value)} className={inputClass} />
          </div>
          <button type="submit" className="btn-primary">
            Create task
          </button>
        </form>
      </Modal>

      <Modal open={active === 'blocker'} onClose={onClose} title="Create blocker" description="Log an impediment blocking progress.">
        <form onSubmit={handleCreateBlocker} className="space-y-4">
          <div>
            <label className="text-field-label">Title</label>
            <input required value={blockerTitle} onChange={(e) => setBlockerTitle(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className="text-field-label">Description</label>
            <textarea required value={blockerDescription} onChange={(e) => setBlockerDescription(e.target.value)} rows={2} className={inputClass} />
          </div>
          <div>
            <label className="text-field-label">Initiative</label>
            <select value={blockerInitiativeId} onChange={(e) => setBlockerInitiativeId(e.target.value)} className={inputClass}>
              {initiatives.map((i) => (
                <option key={i.id} value={i.id}>{i.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-field-label">Related task (optional)</label>
            <select value={blockerTaskId} onChange={(e) => setBlockerTaskId(e.target.value)} className={inputClass}>
              <option value="">None</option>
              {initiativeTasks.map((t) => (
                <option key={t.id} value={t.id}>{t.title}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="text-field-label">Owner</label>
              <select value={blockerOwnerId} onChange={(e) => setBlockerOwnerId(e.target.value)} className={inputClass}>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-field-label">Severity</label>
              <select value={blockerSeverity} onChange={(e) => setBlockerSeverity(e.target.value as BlockerSeverity)} className={inputClass}>
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>
          <button type="submit" className="btn-primary">
            Create blocker
          </button>
        </form>
      </Modal>

      <Modal open={active === 'meeting'} onClose={onClose} title="Schedule meeting" description="Set up a coordination session.">
        <form onSubmit={handleScheduleMeeting} className="space-y-4">
          <div>
            <label className="text-field-label">Title</label>
            <input required value={meetingTitle} onChange={(e) => setMeetingTitle(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className="text-field-label">Initiative (optional)</label>
            <select value={meetingInitiativeId} onChange={(e) => setMeetingInitiativeId(e.target.value)} className={inputClass}>
              <option value="">Cross-initiative</option>
              {initiatives.map((i) => (
                <option key={i.id} value={i.id}>{i.name}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="text-field-label">Date</label>
              <input type="date" required value={meetingDate} onChange={(e) => setMeetingDate(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="text-field-label">Time</label>
              <input type="time" required value={meetingTime} onChange={(e) => setMeetingTime(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="text-field-label">Duration (min)</label>
              <input type="number" min={15} step={15} value={meetingDuration} onChange={(e) => setMeetingDuration(Number(e.target.value))} className={inputClass} />
            </div>
          </div>
          <div>
            <label className="text-field-label">Agenda</label>
            <textarea value={meetingAgenda} onChange={(e) => setMeetingAgenda(e.target.value)} rows={3} className={inputClass} />
          </div>
          <div>
            <label className="text-field-label">Participants</label>
            <div className="mt-2 max-h-32 space-y-1 overflow-y-auto rounded-md border border-surface-border p-2 dark:border-slate-700">
              {members.map((m) => (
                <label key={m.id} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={meetingParticipants.includes(m.id)}
                    onChange={() => toggleParticipant(m.id)}
                  />
                  {m.name}
                </label>
              ))}
            </div>
          </div>
          <button type="submit" className="btn-primary">
            Schedule meeting
          </button>
        </form>
      </Modal>

      <Modal open={active === 'report'} onClose={onClose} title="Generate report" description={`Period ${formatDate(reportPeriodStart)} – ${formatDate(reportPeriodEnd)}`}>
        <form onSubmit={handleGenerateReport} className="space-y-4">
          <div>
            <label className="text-field-label">Report type</label>
            <select value={reportType} onChange={(e) => setReportType(e.target.value as ReportType)} className={inputClass}>
              {Object.entries(REPORT_TYPE_LABELS).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="text-field-label">Period start</label>
              <input type="date" value={reportPeriodStart} onChange={(e) => setReportPeriodStart(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="text-field-label">Period end</label>
              <input type="date" value={reportPeriodEnd} onChange={(e) => setReportPeriodEnd(e.target.value)} className={inputClass} />
            </div>
          </div>
          <div>
            <label className="text-field-label">Initiative (optional)</label>
            <select value={reportInitiativeId} onChange={(e) => setReportInitiativeId(e.target.value)} className={inputClass}>
              <option value="">All initiatives</option>
              {initiatives.map((i) => (
                <option key={i.id} value={i.id}>{i.name}</option>
              ))}
            </select>
          </div>
          <button type="submit" className="btn-primary">
            Generate report
          </button>
        </form>
      </Modal>
    </>
  );
}
