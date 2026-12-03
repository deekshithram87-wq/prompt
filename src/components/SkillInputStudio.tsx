import React, { useMemo, useState } from 'react';
import { Plus, RotateCcw, Search, Trash2 } from 'lucide-react';
import {
  CAREER_PROFILES,
  PILLARS,
  PILLAR_MAP,
  PROFICIENCY_LABELS,
  SKILL_CATALOG,
  STUDENT_PRESETS,
} from '../data/careerAtlas';
import {
  PillarId,
  ProficiencyLevel,
  StudentPreset,
  StudentSkill,
} from '../types/career';

interface SkillInputStudioProps {
  selectedCareerId: string;
  onSelectCareer: (careerId: string) => void;
  studentSkills: StudentSkill[];
  onAddSkill: (skill: StudentSkill) => void;
  onUpdateSkillLevel: (skillId: string, level: ProficiencyLevel) => void;
  onRemoveSkill: (skillId: string) => void;
  onApplyPreset: (preset: StudentPreset) => void;
  onClearAll: () => void;
}

export const SkillInputStudio: React.FC<SkillInputStudioProps> = ({
  selectedCareerId,
  onSelectCareer,
  studentSkills,
  onAddSkill,
  onUpdateSkillLevel,
  onRemoveSkill,
  onApplyPreset,
  onClearAll,
}) => {
  const [query, setQuery] = useState('');
  const [customPillar, setCustomPillar] = useState<PillarId>('engineering');
  const [customLevel, setCustomLevel] = useState<ProficiencyLevel>(2);
  const [showAllSuggestions, setShowAllSuggestions] = useState(false);

  const enteredIds = useMemo(
    () => new Set(studentSkills.map((s) => s.skillId)),
    [studentSkills]
  );

  const filteredCatalog = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SKILL_CATALOG.filter((skill) => {
      if (enteredIds.has(skill.id)) return false;
      if (!q) return true;
      return (
        skill.name.toLowerCase().includes(q) ||
        PILLAR_MAP[skill.pillar].label.toLowerCase().includes(q)
      );
    });
  }, [query, enteredIds]);

  const exactCatalogMatch = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return SKILL_CATALOG.some((s) => s.name.toLowerCase() === q);
  }, [query]);

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    const slug = `custom-${trimmed
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')}`;
    if (enteredIds.has(slug)) {
      setQuery('');
      return;
    }
    onAddSkill({
      skillId: slug || `custom-${Date.now()}`,
      name: trimmed,
      pillar: customPillar,
      level: customLevel,
      isCustom: true,
    });
    setQuery('');
  };

  const selectedCareer =
    CAREER_PROFILES.find((c) => c.id === selectedCareerId) ?? CAREER_PROFILES[0];

  const displayedSuggestions = showAllSuggestions
    ? filteredCatalog
    : filteredCatalog.slice(0, 8);

  return (
    <aside
      aria-label="Student Skills and Dream Career Controls"
      className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 flex flex-col gap-6"
    >
      {/* Dream Career Selector */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          <label
            htmlFor="dream-career-select"
            className="text-sm font-semibold text-slate-900"
          >
            Dream Career Target
          </label>
          <span className="text-xs text-slate-500">{selectedCareer.domain}</span>
        </div>
        <select
          id="dream-career-select"
          value={selectedCareerId}
          onChange={(e) => onSelectCareer(e.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/25 focus:border-[#1D4ED8] transition-colors"
        >
          {CAREER_PROFILES.map((career) => (
            <option key={career.id} value={career.id}>
              {career.title}
            </option>
          ))}
        </select>
        <p className="mt-2 text-xs leading-relaxed text-slate-600">
          {selectedCareer.tagline}
        </p>
        <div className="mt-2 text-xs text-slate-500 flex flex-wrap items-center gap-1.5">
          <span>{selectedCareer.entryCompensation}</span>
          <span aria-hidden="true">·</span>
          <span>{selectedCareer.marketDemand}</span>
        </div>
      </div>

      <div className="h-px bg-slate-100" />

      {/* Starter Student Profiles */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <span className="text-xs font-semibold text-slate-700">
            Quick Student Profiles
          </span>
          <button
            type="button"
            onClick={onClearAll}
            disabled={studentSkills.length === 0}
            className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset</span>
          </button>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {STUDENT_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onApplyPreset(preset)}
              className="text-left rounded-lg border border-slate-200 bg-slate-50/70 hover:bg-slate-100 hover:border-slate-300 px-3 py-2 transition-colors"
            >
              <div className="text-xs font-semibold text-slate-800 truncate">
                {preset.label}
              </div>
              <div className="text-[11px] text-slate-500 truncate mt-0.5">
                {preset.subtitle}
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="h-px bg-slate-100" />

      {/* Add Skills Search & Custom Entry */}
      <div>
        <label
          htmlFor="skill-search-input"
          className="block text-sm font-semibold text-slate-900 mb-2"
        >
          Enter Your Current Skills
        </label>
        <form onSubmit={handleAddCustom} className="space-y-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="skill-search-input"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search skills (e.g. Python, Figma, SQL) or type custom..."
              className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/25 focus:border-[#1D4ED8]"
            />
          </div>

          {query.trim().length > 0 && !exactCatalogMatch && (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-2.5">
              <div className="text-xs font-medium text-slate-700">
                Add custom skill &ldquo;{query.trim()}&rdquo;
              </div>
              <div className="grid grid-cols-2 gap-2">
                <select
                  aria-label="Custom skill pillar"
                  value={customPillar}
                  onChange={(e) => setCustomPillar(e.target.value as PillarId)}
                  className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-800"
                >
                  {PILLARS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.shortLabel}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Custom skill proficiency"
                  value={customLevel}
                  onChange={(e) =>
                    setCustomLevel(Number(e.target.value) as ProficiencyLevel)
                  }
                  className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-800"
                >
                  {([1, 2, 3, 4, 5] as ProficiencyLevel[]).map((lvl) => (
                    <option key={lvl} value={lvl}>
                      L{lvl} · {PROFICIENCY_LABELS[lvl].label}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-md bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-medium px-3 py-2 transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Custom Skill</span>
              </button>
            </div>
          )}
        </form>

        {/* Quick-Add Suggestions */}
        {displayedSuggestions.length > 0 && (
          <div className="mt-3">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
              <span>{query ? 'Matching skills' : 'Quick-add from catalog'}</span>
              {filteredCatalog.length > 8 && (
                <button
                  type="button"
                  onClick={() => setShowAllSuggestions((v) => !v)}
                  className="text-[#1D4ED8] hover:underline font-medium whitespace-nowrap shrink-0"
                >
                  {showAllSuggestions
                    ? 'Show fewer'
                    : `View all (${filteredCatalog.length})`}
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5 max-h-44 overflow-y-auto pr-1">
              {displayedSuggestions.map((skill) => (
                <button
                  key={skill.id}
                  type="button"
                  onClick={() =>
                    onAddSkill({
                      skillId: skill.id,
                      name: skill.name,
                      pillar: skill.pillar,
                      level: 2,
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white hover:border-[#1D4ED8] hover:bg-blue-50/60 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:text-[#1D4ED8] transition-colors whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3 h-3 text-slate-400" />
                  <span>{skill.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="h-px bg-slate-100" />

      {/* Current Entered Skills & Proficiency Calibration */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="text-sm font-semibold text-slate-900">
            Your Skill Inventory
          </span>
          <span className="font-mono tabular-nums text-xs text-slate-500">
            {studentSkills.length} {studentSkills.length === 1 ? 'skill' : 'skills'}
          </span>
        </div>

        {studentSkills.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50/70 p-4 text-center">
            <p className="text-xs text-slate-600 leading-relaxed">
              No skills added yet. Click any skill above, type your own, or load a starter profile to plot your position.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
            {studentSkills.map((skill) => (
              <div
                key={skill.skillId}
                className="rounded-lg border border-slate-200 bg-slate-50/50 p-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-slate-900 truncate">
                      {skill.name}
                    </div>
                    <div className="text-[11px] text-slate-500 flex items-center gap-1.5 mt-0.5">
                      <span>{PILLAR_MAP[skill.pillar].shortLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {PROFICIENCY_LABELS[skill.level].label} (L{skill.level})
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveSkill(skill.skillId)}
                    aria-label={`Remove ${skill.name}`}
                    className="p-1 text-slate-400 hover:text-red-600 rounded transition-colors shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* 5-step proficiency selector */}
                <div
                  className="mt-2.5 grid grid-cols-5 gap-1"
                  role="group"
                  aria-label={`Proficiency level for ${skill.name}`}
                >
                  {([1, 2, 3, 4, 5] as ProficiencyLevel[]).map((lvl) => {
                    const active = skill.level === lvl;
                    return (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => onUpdateSkillLevel(skill.skillId, lvl)}
                        title={`${PROFICIENCY_LABELS[lvl].label}: ${PROFICIENCY_LABELS[lvl].detail}`}
                        className={`py-1 text-xs font-mono tabular-nums rounded transition-colors ${
                          active
                            ? 'bg-[#1D4ED8] text-white font-semibold'
                            : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900'
                        }`}
                      >
                        L{lvl}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
};
