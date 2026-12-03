export type PillarId =
  | 'foundations'
  | 'engineering'
  | 'systems'
  | 'data'
  | 'product'
  | 'delivery';

export interface PillarMeta {
  id: PillarId;
  label: string;
  shortLabel: string;
  description: string;
}

export type ProficiencyLevel = 1 | 2 | 3 | 4 | 5;

export interface SkillDefinition {
  id: string;
  name: string;
  pillar: PillarId;
  summary: string;
  isCustom?: boolean;
}

export interface StudentSkill {
  skillId: string;
  name: string;
  pillar: PillarId;
  level: ProficiencyLevel;
  isCustom?: boolean;
}

export interface CareerSkillRequirement {
  skillId: string;
  targetLevel: ProficiencyLevel;
  importance: 'core' | 'supporting';
  weight: number; // 1 to 3
}

export interface CareerMilestoneTemplate {
  id: string;
  phase: 1 | 2 | 3 | 4;
  phaseTitle: string;
  title: string;
  description: string;
  targetSkillIds: string[];
  estimatedHours: number;
  capstoneProject: string;
  studyTopics: string[];
}

export interface CareerProfile {
  id: string;
  title: string;
  domain: string;
  tagline: string;
  overview: string;
  entryCompensation: string;
  marketDemand: string;
  pillarBenchmarks: Record<PillarId, number>; // 0 - 100 ideal distribution
  requirements: CareerSkillRequirement[];
  milestones: CareerMilestoneTemplate[];
}

export interface StudentPreset {
  id: string;
  label: string;
  subtitle: string;
  defaultCareerId: string;
  skills: Array<{ skillId: string; level: ProficiencyLevel }>;
}

export type SkillGapStatus = 'missing' | 'needs-depth' | 'ready' | 'surplus';

export interface SkillGapItem {
  skillId: string;
  name: string;
  pillar: PillarId;
  pillarLabel: string;
  importance: 'core' | 'supporting';
  weight: number;
  currentLevel: number; // 0 to 5
  projectedLevel: number; // 0 to 5 after checked milestones
  targetLevel: ProficiencyLevel;
  gap: number; // targetLevel - currentLevel
  status: SkillGapStatus;
}

export interface PillarComparisonItem {
  id: PillarId;
  label: string;
  shortLabel: string;
  currentScore: number; // 0 - 100
  projectedScore: number; // 0 - 100
  targetScore: number; // 0 - 100
  delta: number; // currentScore - targetScore
}

export interface JourneyMilestoneItem extends CareerMilestoneTemplate {
  status: 'covered' | 'completed' | 'next' | 'upcoming';
  missingOrGapSkills: string[];
  alreadyMetSkills: string[];
}

export interface PotentialCareerMatch {
  career: CareerProfile;
  compatibilityPct: number;
  matchedSkillsCount: number;
  totalRequiredCount: number;
  overlapWithDreamPct: number;
  topMatchedSkills: string[];
  keyMissingSkills: string[];
}

export interface CareerAnalysisResult {
  targetCareer: CareerProfile;
  baseReadinessPct: number;
  projectedReadinessPct: number;
  standingTitle: string;
  standingSummary: string;
  strongestPillar: PillarComparisonItem;
  bottleneckPillar: PillarComparisonItem;
  bestCurrentFit: PotentialCareerMatch;
  pillarComparison: PillarComparisonItem[];
  skillGaps: SkillGapItem[];
  journeyMilestones: JourneyMilestoneItem[];
  potentialCareers: PotentialCareerMatch[];
  stats: {
    skillsEntered: number;
    matchedRequirements: number;
    totalRequirements: number;
    criticalGapsCount: number;
    completedMilestonesCount: number;
    totalActionableMilestonesCount: number;
    estimatedHoursRemaining: number;
  };
}
