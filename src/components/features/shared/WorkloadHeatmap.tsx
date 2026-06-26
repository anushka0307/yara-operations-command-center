'use client';

import type { TeamWorkloadCell } from '@/types';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/store';
import { useEntitiesDerived } from '@/hooks/useStoreDerived';
import { getMemberName, getTeamName } from '@/lib/entities';

interface WorkloadHeatmapProps {
  cells?: TeamWorkloadCell[];
  compact?: boolean;
}

function utilizationColor(pct: number): string {
  if (pct >= 90) return 'bg-red-500';
  if (pct >= 75) return 'bg-yellow-500';
  return 'bg-green-500';
}

export function WorkloadHeatmap({ cells, compact }: WorkloadHeatmapProps) {
  const entities = useAppStore((s) => s.entities);
  const defaultCells = useEntitiesDerived((s) => s.getTeamWorkloadHeatmap());
  const data = cells ?? defaultCells;

  const teams = [...new Set(data.map((c) => c.teamId))];

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[480px] text-left text-xs">
        <thead>
          <tr>
            <th className="pb-2 pr-3 font-medium text-slate-500 dark:text-slate-400">Team</th>
            {!compact ? (
              <th className="pb-2 pr-3 font-medium text-slate-500 dark:text-slate-400">Member</th>
            ) : null}
            <th className="pb-2 font-medium text-slate-500 dark:text-slate-400">Utilization</th>
          </tr>
        </thead>
        <tbody>
            {data.map((cell) => (
            <tr key={`${cell.teamId}-${cell.memberId}`} className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
              <td className="py-2 pr-3 text-slate-700 dark:text-slate-300">
                {getTeamName(entities, cell.teamId)}
              </td>
              {!compact ? (
                <td className="py-2 pr-3 text-slate-600 dark:text-slate-400">
                  {getMemberName(entities, cell.memberId)}
                </td>
              ) : null}
              <td className="py-2">
                <div className="flex items-center gap-2">
                  <div className="h-2 flex-1 max-w-[120px] overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className={cn('h-full rounded-full', utilizationColor(cell.utilizationPercent))}
                      style={{ width: `${cell.utilizationPercent}%` }}
                    />
                  </div>
                  <span className="w-8 tabular-nums text-slate-900 dark:text-slate-100">
                    {cell.utilizationPercent}%
                  </span>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {teams.length === 0 ? (
        <p className="py-4 text-sm text-slate-500">No workload data</p>
      ) : null}
    </div>
  );
}
