import React from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { PotentialCareerMatch } from '../types/career';

interface PotentialCareersSectionProps {
  matches: PotentialCareerMatch[];
  currentDreamCareerId: string;
  onSelectDreamCareer: (careerId: string) => void;
}

export const PotentialCareersSection: React.FC<PotentialCareersSectionProps> = ({
  matches,
  currentDreamCareerId,
  onSelectDreamCareer,
}) => {
  return (
    <section id="careers" className="scroll-mt-24 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
            04. Potential Career Options Ranked by Your Skills
          </h2>
          <p className="mt-1.5 text-sm sm:text-base text-slate-600 max-w-2xl">
            Every career below is scored live against your current skill inventory, alongside how much it overlaps with your chosen target role.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {matches.map((match, idx) => {
          const isDream = match.career.id === currentDreamCareerId;
          return (
            <article
              key={match.career.id}
              className={`rounded-xl border p-5 flex flex-col justify-between transition-colors ${
                isDream
                  ? 'border-[#1D4ED8] bg-blue-50/25'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-2">
                  <span className="truncate">
                    #{idx + 1} Fit · {match.career.domain}
                  </span>
                  <span className="font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap shrink-0">
                    {match.compatibilityPct}% match
                  </span>
                </div>

                <h3 className="text-lg font-semibold text-slate-900 leading-snug">
                  {match.career.title}
                </h3>
                <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                  {match.career.overview}
                </p>

                {/* Match Meter */}
                <div className="mt-4">
                  <div className="h-1.5 w-full rounded-sm bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${
                        isDream ? 'bg-[#1D4ED8]' : 'bg-slate-700'
                      }`}
                      style={{ width: `${match.compatibilityPct}%` }}
                    />
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500 font-mono tabular-nums">
                    <span>
                      {match.matchedSkillsCount}/{match.totalRequiredCount} skills aligned
                    </span>
                    {!isDream && (
                      <span>{match.overlapWithDreamPct}% overlap w/ dream</span>
                    )}
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-slate-100 space-y-1.5 text-xs">
                  <div className="text-slate-700">
                    <span className="font-medium text-slate-900">Your strengths: </span>
                    <span>
                      {match.topMatchedSkills.length > 0
                        ? match.topMatchedSkills.join(', ')
                        : 'Add skills to reveal matches'}
                    </span>
                  </div>
                  {match.keyMissingSkills.length > 0 && (
                    <div className="text-slate-500">
                      <span className="font-medium text-slate-700">Top gaps: </span>
                      <span>{match.keyMissingSkills.join(', ')}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <span className="text-xs text-slate-500 truncate">
                  {match.career.entryCompensation}
                </span>

                {isDream ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] whitespace-nowrap shrink-0">
                    <Check className="w-3.5 h-3.5" />
                    Current Target
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onSelectDreamCareer(match.career.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Switch Target</span>
                    <ArrowRight className="w-3.5 h-3.5" />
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
