import React from 'react';
import {
  CheckCircle2,
  Circle,
  Clock,
  FolderGit2,
  Sparkles,
} from 'lucide-react';
import { CareerAnalysisResult } from '../types/career';

interface LearningJourneySectionProps {
  analysis: CareerAnalysisResult;
  onToggleMilestone: (milestoneId: string) => void;
}

export const LearningJourneySection: React.FC<LearningJourneySectionProps> = ({
  analysis,
  onToggleMilestone,
}) => {
  const {
    baseReadinessPct,
    projectedReadinessPct,
    journeyMilestones,
    stats,
    targetCareer,
  } = analysis;

  const roadmapDelta = projectedReadinessPct - baseReadinessPct;

  return (
    <section id="journey" className="scroll-mt-24 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
            03. Learning Journey & Progress Towards {targetCareer.title}
          </h2>
          <p className="mt-1.5 text-sm sm:text-base text-slate-600 max-w-2xl">
            Milestones adapt automatically to your current skill inventory. Check off completed steps to project your readiness trajectory.
          </p>
        </div>
        <div className="text-xs text-slate-500 font-mono tabular-nums whitespace-nowrap shrink-0">
          {stats.completedMilestonesCount} / {stats.totalActionableMilestonesCount} roadmap milestones checked
        </div>
      </div>

      {/* Progress Towards Dream Job Ledger */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-3 mb-3">
          <div>
            <div className="text-xs font-medium text-slate-500">
              Progress Towards Dream Job
            </div>
            <div className="flex items-baseline gap-3 mt-1">
              <span className="text-3xl font-bold font-mono tabular-nums text-slate-900">
                {projectedReadinessPct}%
              </span>
              {roadmapDelta > 0 ? (
                <span className="text-xs font-medium text-emerald-700 font-mono tabular-nums">
                  {baseReadinessPct}% current baseline + {roadmapDelta}% from completed milestones
                </span>
              ) : (
                <span className="text-xs text-slate-500 font-mono tabular-nums">
                  {baseReadinessPct}% from your current skills
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-slate-600">
            <div>
              <div className="text-slate-500">Requirements Met</div>
              <div className="text-base font-semibold font-mono tabular-nums text-slate-900 mt-0.5">
                {stats.matchedRequirements} / {stats.totalRequirements}
              </div>
            </div>
            <div>
              <div className="text-slate-500">Core Gaps Left</div>
              <div className="text-base font-semibold font-mono tabular-nums text-slate-900 mt-0.5">
                {stats.criticalGapsCount}
              </div>
            </div>
            <div>
              <div className="text-slate-500">Estimated Study Left</div>
              <div className="text-base font-semibold font-mono tabular-nums text-slate-900 mt-0.5">
                {stats.estimatedHoursRemaining} hrs
              </div>
            </div>
          </div>
        </div>

        {/* Dual-layer Trajectory Progress Bar */}
        <div className="relative h-3.5 w-full rounded-md bg-slate-100 overflow-hidden">
          {roadmapDelta > 0 && (
            <div
              className="absolute inset-y-0 left-0 bg-[#059669] transition-all duration-300"
              style={{ width: `${projectedReadinessPct}%` }}
            />
          )}
          <div
            className="absolute inset-y-0 left-0 bg-[#1D4ED8] transition-all duration-300"
            style={{ width: `${baseReadinessPct}%` }}
          />
        </div>

        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#1D4ED8]" aria-hidden="true" />
              Current Skill Baseline
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#059669]" aria-hidden="true" />
              Projected Gain from Milestones
            </span>
          </div>
          <span>Saved automatically in your browser</span>
        </div>
      </div>

      {/* 4-Phase Milestone Timeline */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {journeyMilestones.map((milestone) => {
          const isCovered = milestone.status === 'covered';
          const isCompleted = milestone.status === 'completed';
          const isNext = milestone.status === 'next';

          return (
            <article
              key={milestone.id}
              className={`rounded-xl border p-5 flex flex-col justify-between transition-colors ${
                isCompleted || isCovered
                  ? 'border-emerald-200 bg-emerald-50/30'
                  : isNext
                  ? 'border-[#1D4ED8]/40 bg-white'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <div>
                {/* Unboxed quiet metadata line */}
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-2">
                  <div className="flex items-center gap-1.5 truncate">
                    <span className="font-mono font-medium text-slate-700">
                      Phase 0{milestone.phase}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{milestone.phaseTitle}</span>
                  </div>
                  <span className="inline-flex items-center gap-1 font-mono tabular-nums whitespace-nowrap shrink-0">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    {milestone.estimatedHours} hrs
                  </span>
                </div>

                <h3 className="text-lg font-semibold text-slate-900 leading-snug">
                  {milestone.title}
                </h3>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                  {milestone.description}
                </p>

                {/* Skill targets */}
                <div className="mt-4 pt-3 border-t border-slate-100 space-y-2 text-xs">
                  {milestone.missingOrGapSkills.length > 0 && (
                    <div className="text-slate-700">
                      <span className="font-semibold text-slate-900">Skills to build: </span>
                      <span>{milestone.missingOrGapSkills.join(', ')}</span>
                    </div>
                  )}
                  {milestone.alreadyMetSkills.length > 0 && (
                    <div className="text-emerald-700">
                      <span className="font-semibold">Already met: </span>
                      <span>{milestone.alreadyMetSkills.join(', ')}</span>
                    </div>
                  )}
                  <div className="flex items-start gap-2 text-slate-700 pt-1">
                    <FolderGit2 className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-slate-900">GitHub Capstone: </span>
                      <span>{milestone.capstoneProject}</span>
                    </div>
                  </div>
                  <div className="text-slate-500 pt-0.5">
                    <span className="font-medium text-slate-700">Focus topics: </span>
                    <span>{milestone.studyTopics.join(' · ')}</span>
                  </div>
                </div>
              </div>

              {/* Action Footer */}
              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                <span className="text-xs font-medium">
                  {isCovered ? (
                    <span className="inline-flex items-center gap-1.5 text-emerald-700">
                      <CheckCircle2 className="w-4 h-4" />
                      Already covered by your skills
                    </span>
                  ) : isCompleted ? (
                    <span className="inline-flex items-center gap-1.5 text-emerald-700">
                      <CheckCircle2 className="w-4 h-4" />
                      Milestone completed
                    </span>
                  ) : isNext ? (
                    <span className="inline-flex items-center gap-1.5 text-[#1D4ED8]">
                      <Sparkles className="w-4 h-4" />
                      Recommended next step
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-slate-500">
                      <Circle className="w-4 h-4" />
                      Upcoming phase
                    </span>
                  )}
                </span>

                {!isCovered && (
                  <button
                    type="button"
                    onClick={() => onToggleMilestone(milestone.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      isCompleted
                        ? 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-50'
                        : 'bg-[#1D4ED8] hover:bg-[#1E40AF] text-white'
                    }`}
                  >
                    {isCompleted ? 'Mark Incomplete' : 'Mark Complete'}
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
