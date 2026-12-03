import React, { useEffect, useMemo, useState } from 'react';
import {
  CAREER_PROFILES,
  PILLAR_MAP,
  SKILL_MAP,
  STUDENT_PRESETS,
} from './data/careerAtlas';
import {
  PillarId,
  ProficiencyLevel,
  SkillGapStatus,
  StudentPreset,
  StudentSkill,
} from './types/career';
import { analyzeCareerFit } from './utils/careerAnalysis';
import { SkillInputStudio } from './components/SkillInputStudio';
import { SkillRadarComparison } from './components/SkillRadarComparison';
import { SkillDeltaChart } from './components/SkillDeltaChart';
import { LearningJourneySection } from './components/LearningJourneySection';
import { PotentialCareersSection } from './components/PotentialCareersSection';
import { ExportRoadmapModal } from './components/ExportRoadmapModal';

const STORAGE_KEY = 'wayfinder_career_atlas_v1';

type GapFilter = 'all' | 'missing' | 'needs-depth' | 'met';

interface PersistedState {
  selectedCareerId: string;
  studentSkills: StudentSkill[];
  completedMilestoneIds: string[];
}

function presetToStudentSkills(preset: StudentPreset): StudentSkill[] {
  return preset.skills
    .map((item) => {
      const def = SKILL_MAP[item.skillId];
      if (!def) return null;
      return {
        skillId: def.id,
        name: def.name,
        pillar: def.pillar,
        level: item.level,
      };
    })
    .filter((s): s is StudentSkill => s !== null);
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedState;
      if (
        parsed &&
        typeof parsed.selectedCareerId === 'string' &&
        Array.isArray(parsed.studentSkills) &&
        Array.isArray(parsed.completedMilestoneIds)
      ) {
        return parsed;
      }
    }
  } catch {
    // Ignore storage read errors and fall back to default preset
  }
  const starter = STUDENT_PRESETS[0];
  return {
    selectedCareerId: starter.defaultCareerId,
    studentSkills: presetToStudentSkills(starter),
    completedMilestoneIds: [],
  };
}

export default function App() {
  const [initialState] = useState<PersistedState>(() => loadInitialState());
  const [selectedCareerId, setSelectedCareerId] = useState<string>(
    initialState.selectedCareerId
  );
  const [studentSkills, setStudentSkills] = useState<StudentSkill[]>(
    initialState.studentSkills
  );
  const [completedMilestoneIds, setCompletedMilestoneIds] = useState<string[]>(
    initialState.completedMilestoneIds
  );

  const [selectedPillar, setSelectedPillar] = useState<PillarId | null>(null);
  const [gapFilter, setGapFilter] = useState<GapFilter>('all');
  const [showProjected, setShowProjected] = useState<boolean>(true);
  const [isExportOpen, setIsExportOpen] = useState<boolean>(false);

  useEffect(() => {
    try {
      const payload: PersistedState = {
        selectedCareerId,
        studentSkills,
        completedMilestoneIds,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [selectedCareerId, studentSkills, completedMilestoneIds]);

  const targetCareer = useMemo(
    () =>
      CAREER_PROFILES.find((c) => c.id === selectedCareerId) ??
      CAREER_PROFILES[0],
    [selectedCareerId]
  );

  const analysis = useMemo(
    () => analyzeCareerFit(studentSkills, targetCareer, completedMilestoneIds),
    [studentSkills, targetCareer, completedMilestoneIds]
  );

  const filteredSkillGaps = useMemo(() => {
    return analysis.skillGaps.filter((item) => {
      if (selectedPillar && item.pillar !== selectedPillar) return false;
      if (gapFilter === 'missing') return item.status === 'missing';
      if (gapFilter === 'needs-depth') return item.status === 'needs-depth';
      if (gapFilter === 'met') {
        return item.status === 'ready' || item.status === 'surplus';
      }
      return true;
    });
  }, [analysis.skillGaps, selectedPillar, gapFilter]);

  const gapCounts = useMemo(() => {
    const counts: Record<'all' | SkillGapStatus | 'met', number> = {
      all: analysis.skillGaps.length,
      missing: 0,
      'needs-depth': 0,
      ready: 0,
      surplus: 0,
      met: 0,
    };
    for (const g of analysis.skillGaps) {
      counts[g.status] += 1;
      if (g.status === 'ready' || g.status === 'surplus') counts.met += 1;
    }
    return counts;
  }, [analysis.skillGaps]);

  const handleAddSkill = (skill: StudentSkill) => {
    setStudentSkills((prev) => {
      if (prev.some((s) => s.skillId === skill.skillId)) return prev;
      return [skill, ...prev];
    });
  };

  const handleUpdateSkillLevel = (skillId: string, level: ProficiencyLevel) => {
    setStudentSkills((prev) =>
      prev.map((s) => (s.skillId === skillId ? { ...s, level } : s))
    );
  };

  const handleRemoveSkill = (skillId: string) => {
    setStudentSkills((prev) => prev.filter((s) => s.skillId !== skillId));
  };

  const handleApplyPreset = (preset: StudentPreset) => {
    setStudentSkills(presetToStudentSkills(preset));
    setSelectedCareerId(preset.defaultCareerId);
    setCompletedMilestoneIds([]);
    setSelectedPillar(null);
  };

  const handleClearAll = () => {
    setStudentSkills([]);
    setCompletedMilestoneIds([]);
    setSelectedPillar(null);
  };

  const handleQuickAddOrBoost = (skillId: string, nextLevel: number) => {
    const clampedLevel = Math.max(1, Math.min(5, nextLevel)) as ProficiencyLevel;
    setStudentSkills((prev) => {
      const exists = prev.find((s) => s.skillId === skillId);
      if (exists) {
        return prev.map((s) =>
          s.skillId === skillId ? { ...s, level: clampedLevel } : s
        );
      }
      const def = SKILL_MAP[skillId];
      if (!def) return prev;
      return [
        {
          skillId: def.id,
          name: def.name,
          pillar: def.pillar,
          level: clampedLevel,
        },
        ...prev,
      ];
    });
  };

  const handleToggleMilestone = (milestoneId: string) => {
    setCompletedMilestoneIds((prev) =>
      prev.includes(milestoneId)
        ? prev.filter((id) => id !== milestoneId)
        : [...prev, milestoneId]
    );
  };

  const handleSelectCareerFromExplorer = (careerId: string) => {
    setSelectedCareerId(careerId);
    setSelectedPillar(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FA] text-[#111827]">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-[#F7F8FA]/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#top"
            className="text-xl font-bold font-display tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Wayfinder
          </a>

          {/* Zone 2: 4 single-line text nav links */}
          <nav
            aria-label="Primary sections"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
          >
            <a
              href="#position"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Position
            </a>
            <a
              href="#comparison"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Comparison
            </a>
            <a
              href="#journey"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Journey
            </a>
            <a
              href="#careers"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Careers
            </a>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setIsExportOpen(true)}
              className="px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Export Roadmap
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main
        id="top"
        className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-16"
      >
        {/* Editorial Intro + Dual-Zone Workbench */}
        <section id="position" className="scroll-mt-24 space-y-8">
          <div className="max-w-3xl">
            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-slate-900 leading-[1.12] text-balance">
              Map where your skills stand against the career you want next.
            </h1>
            <p className="mt-3 text-base text-slate-600 leading-relaxed max-w-2xl">
              Enter your current skills, select a dream role, and inspect the exact gap across six competency pillars, a phased learning journey, and adjacent careers you already qualify to pursue.
            </p>
          </div>

          {/* Two-Zone Workbench: Left Control Deck + Right Visual Stage */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Control Deck */}
            <div className="lg:col-span-4">
              <SkillInputStudio
                selectedCareerId={selectedCareerId}
                onSelectCareer={setSelectedCareerId}
                studentSkills={studentSkills}
                onAddSkill={handleAddSkill}
                onUpdateSkillLevel={handleUpdateSkillLevel}
                onRemoveSkill={handleRemoveSkill}
                onApplyPreset={handleApplyPreset}
                onClearAll={handleClearAll}
              />
            </div>

            {/* Right Interactive Stage */}
            <div className="lg:col-span-8 space-y-10">
              {/* 01. Your Current Position */}
              <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="max-w-xl">
                    <div className="text-xs font-medium text-slate-500">
                      01. Your Current Position · Target: {analysis.targetCareer.title}
                    </div>
                    <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                      {analysis.standingTitle}
                    </h2>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      {analysis.standingSummary}
                    </p>
                  </div>

                  <div className="shrink-0 sm:text-right">
                    <div className="text-xs text-slate-500">Current Readiness</div>
                    <div className="text-4xl font-bold font-mono tabular-nums text-[#1D4ED8] mt-0.5">
                      {analysis.baseReadinessPct}%
                    </div>
                    {analysis.projectedReadinessPct > analysis.baseReadinessPct && (
                      <div className="text-xs font-mono tabular-nums text-emerald-700 mt-0.5">
                        {analysis.projectedReadinessPct}% projected w/ milestones
                      </div>
                    )}
                  </div>
                </div>

                {/* 4-column Position Telemetry Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-5 border-t border-slate-100">
                  <div>
                    <div className="text-xs text-slate-500">Skills Matched</div>
                    <div className="mt-1 text-lg font-semibold font-mono tabular-nums text-slate-900">
                      {analysis.stats.matchedRequirements} / {analysis.stats.totalRequirements}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      target benchmarks met
                    </div>
                  </div>

                  <div>
                    <div className="text-xs text-slate-500">Strongest Pillar</div>
                    <div className="mt-1 text-lg font-semibold text-slate-900 truncate">
                      {analysis.strongestPillar.shortLabel}
                    </div>
                    <div className="text-[11px] font-mono tabular-nums text-emerald-700">
                      {analysis.strongestPillar.currentScore}% proficiency index
                    </div>
                  </div>

                  <div>
                    <div className="text-xs text-slate-500">Primary Gap Pillar</div>
                    <div className="mt-1 text-lg font-semibold text-slate-900 truncate">
                      {analysis.bottleneckPillar.shortLabel}
                    </div>
                    <div className="text-[11px] font-mono tabular-nums text-amber-700">
                      {analysis.bottleneckPillar.delta}% vs target role
                    </div>
                  </div>

                  <div>
                    <div className="text-xs text-slate-500">Best Fit Right Now</div>
                    <div className="mt-1 text-sm font-semibold text-slate-900 leading-tight line-clamp-2">
                      {analysis.bestCurrentFit.career.title}
                    </div>
                    <div className="text-[11px] font-mono tabular-nums text-slate-500 mt-0.5">
                      {analysis.bestCurrentFit.compatibilityPct}% current match
                    </div>
                  </div>
                </div>
              </div>

              {/* 02. Visual Comparison & Skills Needed */}
              <div id="comparison" className="scroll-mt-24 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                  <div>
                    <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                      02. Visual Comparison &amp; Skills You Need
                    </h2>
                    <p className="mt-1 text-sm text-slate-600">
                      Overlay of your six competency pillars against {analysis.targetCareer.title}, followed by the exact skills required.
                    </p>
                  </div>

                  <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer select-none whitespace-nowrap shrink-0">
                    <input
                      type="checkbox"
                      checked={showProjected}
                      onChange={(e) => setShowProjected(e.target.checked)}
                      className="rounded border-slate-300 text-[#059669] focus:ring-[#059669]"
                    />
                    <span>Show milestone projection</span>
                  </label>
                </div>

                {/* Radar Overlay */}
                <SkillRadarComparison
                  pillars={analysis.pillarComparison}
                  selectedPillar={selectedPillar}
                  onSelectPillar={setSelectedPillar}
                  showProjected={showProjected}
                />

                {/* Filter Controls for Skills Needed */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <div
                    className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg"
                    role="tablist"
                    aria-label="Filter required skills by status"
                  >
                    {(
                      [
                        { id: 'all', label: `All (${gapCounts.all})` },
                        { id: 'missing', label: `Missing (${gapCounts.missing})` },
                        {
                          id: 'needs-depth',
                          label: `Needs Depth (${gapCounts['needs-depth']})`,
                        },
                        { id: 'met', label: `Target Met (${gapCounts.met})` },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={gapFilter === tab.id}
                        onClick={() => setGapFilter(tab.id)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                          gapFilter === tab.id
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  {selectedPillar && (
                    <div className="text-xs text-slate-600 flex items-center gap-2">
                      <span>
                        Filtered by{' '}
                        <strong className="text-slate-900">
                          {PILLAR_MAP[selectedPillar].label}
                        </strong>
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedPillar(null)}
                        className="text-[#1D4ED8] hover:underline font-medium whitespace-nowrap shrink-0"
                      >
                        Show all pillars
                      </button>
                    </div>
                  )}
                </div>

                {/* Skill-by-Skill Delta Bar Matrix */}
                <SkillDeltaChart
                  skillGaps={filteredSkillGaps}
                  onQuickAddOrBoost={handleQuickAddOrBoost}
                  showProjected={showProjected}
                />
              </div>
            </div>
          </div>
        </section>

        <div className="h-px bg-slate-200" />

        {/* 03. Learning Journey & Progress */}
        <LearningJourneySection
          analysis={analysis}
          onToggleMilestone={handleToggleMilestone}
        />

        <div className="h-px bg-slate-200" />

        {/* 04. Potential Career Options */}
        <PotentialCareersSection
          matches={analysis.potentialCareers}
          currentDreamCareerId={selectedCareerId}
          onSelectDreamCareer={handleSelectCareerFromExplorer}
        />
      </main>

      {/* Clean Architectural Footer */}
      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            Wayfinder — Student Career &amp; Skill Gap Atlas
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setIsExportOpen(true)}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Export Markdown Roadmap
            </button>
            <a
              href="#top"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Back to top
            </a>
          </div>
        </div>
      </footer>

      <ExportRoadmapModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        studentSkills={studentSkills}
        analysis={analysis}
      />
    </div>
  );
}
