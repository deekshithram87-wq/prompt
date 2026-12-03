import React from 'react';
import { ArrowUpRight, CheckCircle2, CircleAlert, Plus, TrendingUp } from 'lucide-react';
import { SkillGapItem } from '../types/career';

interface SkillDeltaChartProps {
  skillGaps: SkillGapItem[];
  onQuickAddOrBoost: (skillId: string, nextLevel: number) => void;
  showProjected: boolean;
}

export const SkillDeltaChart: React.FC<SkillDeltaChartProps> = ({
  skillGaps,
  onQuickAddOrBoost,
  showProjected,
}) => {
  if (skillGaps.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
        No required skills match the current filter. Clear the pillar or status filter to view all requirements.
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      {/* Header Row */}
      <div className="grid grid-cols-12 items-center gap-3 px-4 py-2.5 bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-600">
        <div className="col-span-5 sm:col-span-4">Required Skill</div>
        <div className="col-span-4 sm:col-span-5 flex items-center justify-between font-mono text-[11px] text-slate-400">
          <span>0</span>
          <span>L1</span>
          <span>L2</span>
          <span>L3</span>
          <span>L4</span>
          <span>L5</span>
        </div>
        <div className="col-span-3 text-right">Status & Action</div>
      </div>

      {/* Skill Rows */}
      <div className="divide-y divide-slate-100">
        {skillGaps.map((item) => {
          const currentPct = (item.currentLevel / 5) * 100;
          const projectedPct = (item.projectedLevel / 5) * 100;
          const targetPct = (item.targetLevel / 5) * 100;
          const hasProjectedBoost =
            showProjected && item.projectedLevel > item.currentLevel;

          return (
            <div
              key={item.skillId}
              className="grid grid-cols-12 items-center gap-3 px-4 py-3 hover:bg-slate-50/70 transition-colors"
            >
              {/* Skill Name & Meta */}
              <div className="col-span-5 sm:col-span-4 min-w-0">
                <div className="text-sm font-medium text-slate-900 truncate">
                  {item.name}
                </div>
                <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5 truncate">
                  <span>{item.pillarLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span className="capitalize">{item.importance}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    L{item.currentLevel} / L{item.targetLevel}
                  </span>
                </div>
              </div>

              {/* Visual Bar vs Target Marker */}
              <div className="col-span-4 sm:col-span-5">
                <div className="relative h-5 bg-slate-100 rounded-md overflow-hidden">
                  {/* L1-L4 vertical guide ticks */}
                  {[20, 40, 60, 80].map((tick) => (
                    <div
                      key={tick}
                      className="absolute top-0 bottom-0 w-px bg-white/80 z-10 pointer-events-none"
                      style={{ left: `${tick}%` }}
                    />
                  ))}

                  {/* Projected Roadmap Progress Bar */}
                  {hasProjectedBoost && (
                    <div
                      className="absolute top-1 bottom-1 left-0 bg-emerald-500/35 border-r-2 border-emerald-600 transition-all duration-300"
                      style={{ width: `${projectedPct}%` }}
                    />
                  )}

                  {/* Current Proficiency Bar */}
                  <div
                    className={`absolute top-1 bottom-1 left-0 rounded-r transition-all duration-300 ${
                      item.status === 'ready' || item.status === 'surplus'
                        ? 'bg-[#059669]'
                        : 'bg-[#1D4ED8]'
                    }`}
                    style={{ width: `${currentPct}%` }}
                  />

                  {/* Target Career Level Line */}
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-amber-600 z-20"
                    style={{ left: `calc(${targetPct}% - 1px)` }}
                    title={`Target Level L${item.targetLevel}`}
                  />
                </div>
              </div>

              {/* Dual-Coded Status + Quick Action */}
              <div className="col-span-3 flex items-center justify-end gap-2">
                {item.status === 'missing' && (
                  <button
                    type="button"
                    onClick={() => onQuickAddOrBoost(item.skillId, 1)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-md transition-colors whitespace-nowrap shrink-0"
                    title="Add this skill to your profile at Level 1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add</span>
                  </button>
                )}

                {item.status === 'needs-depth' && (
                  <button
                    type="button"
                    onClick={() =>
                      onQuickAddOrBoost(
                        item.skillId,
                        Math.min(5, item.currentLevel + 1)
                      )
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#1D4ED8] bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-md transition-colors whitespace-nowrap shrink-0 font-mono tabular-nums"
                    title="Increment your proficiency by +1 level"
                  >
                    <CircleAlert className="w-3.5 h-3.5" />
                    <span>-{item.gap} Lvl</span>
                  </button>
                )}

                {item.status === 'ready' && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 whitespace-nowrap shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Target Met</span>
                  </span>
                )}

                {item.status === 'surplus' && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 whitespace-nowrap shrink-0 font-mono tabular-nums">
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span>+{Math.abs(item.gap)} Ahead</span>
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer Key */}
      <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#1D4ED8]" aria-hidden="true" />
            In Progress
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#059669]" aria-hidden="true" />
            Benchmark Met
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-0.5 h-3 bg-amber-600" aria-hidden="true" />
            Target Career Level
          </span>
        </div>
        <span className="inline-flex items-center gap-1 text-slate-600">
          <ArrowUpRight className="w-3.5 h-3.5" />
          Click Add or -Lvl to adjust skills inline
        </span>
      </div>
    </div>
  );
};
