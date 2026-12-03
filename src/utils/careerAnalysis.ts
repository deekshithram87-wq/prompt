import {
  CAREER_PROFILES,
  PILLARS,
  PILLAR_MAP,
  PROFICIENCY_LABELS,
  SKILL_MAP,
} from '../data/careerAtlas';
import {
  CareerAnalysisResult,
  CareerProfile,
  JourneyMilestoneItem,
  PillarComparisonItem,
  PillarId,
  PotentialCareerMatch,
  SkillGapItem,
  SkillGapStatus,
  StudentSkill,
} from '../types/career';

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function getStandingFromReadiness(
  readinessPct: number,
  skillsCount: number
): { title: string; summary: string } {
  if (skillsCount === 0) {
    return {
      title: 'Uncharted Starting Point',
      summary:
        'Add the tools, languages, or coursework skills you already have to plot your baseline against your dream career.',
    };
  }
  if (readinessPct < 25) {
    return {
      title: 'Early Explorer',
      summary:
        'You have taken first steps, and your biggest leverage now is locking in core foundational skills before specializing.',
    };
  }
  if (readinessPct < 50) {
    return {
      title: 'Foundation Builder',
      summary:
        'Your core base is taking shape. Closing a few high-weight skill gaps with applied projects will rapidly accelerate readiness.',
    };
  }
  if (readinessPct < 75) {
    return {
      title: 'Emerging Practitioner',
      summary:
        'You already meet several target benchmarks. Focus on deepening intermediate skills into portfolio-ready proof.',
    };
  }
  if (readinessPct < 90) {
    return {
      title: 'Pre-Launch Candidate',
      summary:
        'You align strongly with this career profile. Polish remaining supporting skills and ship one flagship repository to stand out.',
    };
  }
  return {
    title: 'Launch Ready',
    summary:
      'Your current skill profile meets or exceeds the core benchmarks for this target role. Focus on targeted applications and interviews.',
  };
}

function computeCareerCompatibility(
  studentSkills: StudentSkill[],
  career: CareerProfile,
  dreamCareer: CareerProfile
): PotentialCareerMatch {
  const skillLevelMap = new Map<string, number>();
  for (const s of studentSkills) {
    skillLevelMap.set(s.skillId, s.level);
  }

  let earnedWeight = 0;
  let totalWeight = 0;
  let matchedCount = 0;
  const topMatchedSkills: string[] = [];
  const keyMissingSkills: string[] = [];

  for (const req of career.requirements) {
    const current = skillLevelMap.get(req.skillId) ?? 0;
    const ratio = clamp(current / req.targetLevel, 0, 1);
    earnedWeight += ratio * req.weight;
    totalWeight += req.weight;

    const skillName = SKILL_MAP[req.skillId]?.name ?? req.skillId;
    if (current >= Math.max(2, req.targetLevel - 1)) {
      matchedCount += 1;
      if (topMatchedSkills.length < 3) {
        topMatchedSkills.push(skillName);
      }
    } else if (req.importance === 'core' && keyMissingSkills.length < 3) {
      keyMissingSkills.push(skillName);
    }
  }

  // Compute overlap with the currently chosen dream career
  const dreamReqIds = new Set(dreamCareer.requirements.map((r) => r.skillId));
  const sharedReqCount = career.requirements.filter((r) => dreamReqIds.has(r.skillId)).length;
  const unionCount = new Set([
    ...career.requirements.map((r) => r.skillId),
    ...dreamCareer.requirements.map((r) => r.skillId),
  ]).size;
  const overlapWithDreamPct = unionCount > 0 ? Math.round((sharedReqCount / unionCount) * 100) : 0;

  return {
    career,
    compatibilityPct: totalWeight > 0 ? Math.round((earnedWeight / totalWeight) * 100) : 0,
    matchedSkillsCount: matchedCount,
    totalRequiredCount: career.requirements.length,
    overlapWithDreamPct,
    topMatchedSkills,
    keyMissingSkills,
  };
}

export function analyzeCareerFit(
  studentSkills: StudentSkill[],
  targetCareer: CareerProfile,
  completedMilestoneIds: string[]
): CareerAnalysisResult {
  const completedSet = new Set(completedMilestoneIds);
  const baseSkillMap = new Map<string, number>();
  for (const s of studentSkills) {
    baseSkillMap.set(s.skillId, s.level);
  }

  // Projected skill levels when completed roadmap milestones are factored in
  const projectedSkillMap = new Map<string, number>(baseSkillMap);
  for (const milestone of targetCareer.milestones) {
    if (completedSet.has(milestone.id)) {
      for (const sid of milestone.targetSkillIds) {
        const req = targetCareer.requirements.find((r) => r.skillId === sid);
        const targetLvl = req?.targetLevel ?? 3;
        const existing = projectedSkillMap.get(sid) ?? 0;
        if (existing < targetLvl) {
          projectedSkillMap.set(sid, targetLvl);
        }
      }
    }
  }

  // Build Skill Gaps list
  let baseEarned = 0;
  let projectedEarned = 0;
  let totalWeight = 0;

  const skillGaps: SkillGapItem[] = targetCareer.requirements.map((req) => {
    const currentLevel = baseSkillMap.get(req.skillId) ?? 0;
    const projectedLevel = projectedSkillMap.get(req.skillId) ?? 0;
    const def = SKILL_MAP[req.skillId];
    const pillar: PillarId = def?.pillar ?? 'engineering';

    baseEarned += clamp(currentLevel / req.targetLevel, 0, 1) * req.weight;
    projectedEarned += clamp(projectedLevel / req.targetLevel, 0, 1) * req.weight;
    totalWeight += req.weight;

    const gap = req.targetLevel - currentLevel;
    let status: SkillGapStatus = 'ready';
    if (currentLevel === 0) {
      status = 'missing';
    } else if (gap > 0) {
      status = 'needs-depth';
    } else if (gap < 0) {
      status = 'surplus';
    }

    return {
      skillId: req.skillId,
      name: def?.name ?? req.skillId,
      pillar,
      pillarLabel: PILLAR_MAP[pillar].shortLabel,
      importance: req.importance,
      weight: req.weight,
      currentLevel,
      projectedLevel,
      targetLevel: req.targetLevel,
      gap,
      status,
    };
  });

  // Sort gaps: missing core first, then needs-depth, then ready/surplus
  const statusRank: Record<SkillGapStatus, number> = {
    missing: 0,
    'needs-depth': 1,
    ready: 2,
    surplus: 3,
  };
  skillGaps.sort((a, b) => {
    if (statusRank[a.status] !== statusRank[b.status]) {
      return statusRank[a.status] - statusRank[b.status];
    }
    if (b.gap !== a.gap) return b.gap - a.gap;
    return b.weight - a.weight;
  });

  const baseReadinessPct = totalWeight > 0 ? Math.round((baseEarned / totalWeight) * 100) : 0;
  const projectedReadinessPct =
    totalWeight > 0 ? Math.round((projectedEarned / totalWeight) * 100) : 0;

  // Compute 6-Pillar Comparison (blends career requirements in that pillar + general student skills in that pillar)
  const pillarComparison: PillarComparisonItem[] = PILLARS.map((pillar) => {
    const reqsInPillar = targetCareer.requirements.filter(
      (r) => (SKILL_MAP[r.skillId]?.pillar ?? 'engineering') === pillar.id
    );
    const studentInPillar = studentSkills.filter((s) => s.pillar === pillar.id);
    const targetBenchmark = targetCareer.pillarBenchmarks[pillar.id];

    let currentScore = 0;
    let projectedScore = 0;

    if (reqsInPillar.length > 0) {
      let curSum = 0;
      let projSum = 0;
      let wSum = 0;
      for (const req of reqsInPillar) {
        const cur = baseSkillMap.get(req.skillId) ?? 0;
        const proj = projectedSkillMap.get(req.skillId) ?? 0;
        curSum += clamp(cur / req.targetLevel, 0, 1.1) * req.weight;
        projSum += clamp(proj / req.targetLevel, 0, 1.1) * req.weight;
        wSum += req.weight;
      }
      const reqRatioCur = curSum / wSum;
      const reqRatioProj = projSum / wSum;
      // Add slight credit for extra non-required skills in this pillar
      const extraCredit = Math.min(10, studentInPillar.length * 2.5);
      currentScore = clamp(Math.round(reqRatioCur * targetBenchmark + extraCredit * 0.35), 0, 100);
      projectedScore = clamp(Math.round(reqRatioProj * targetBenchmark + extraCredit * 0.35), 0, 100);
    } else if (studentInPillar.length > 0) {
      const avgLevel =
        studentInPillar.reduce((acc, s) => acc + s.level, 0) / studentInPillar.length;
      currentScore = clamp(Math.round((avgLevel / 5) * 75), 0, 100);
      projectedScore = currentScore;
    }

    return {
      id: pillar.id,
      label: pillar.label,
      shortLabel: pillar.shortLabel,
      currentScore,
      projectedScore,
      targetScore: targetBenchmark,
      delta: currentScore - targetBenchmark,
    };
  });

  const sortedByCurrent = [...pillarComparison].sort((a, b) => b.currentScore - a.currentScore);
  const sortedByGap = [...pillarComparison].sort((a, b) => a.delta - b.delta);
  const strongestPillar = sortedByCurrent[0];
  const bottleneckPillar = sortedByGap[0];

  // Build Learning Journey milestones
  let foundNext = false;
  const journeyMilestones: JourneyMilestoneItem[] = targetCareer.milestones.map((m) => {
    const missingOrGapSkills: string[] = [];
    const alreadyMetSkills: string[] = [];

    for (const sid of m.targetSkillIds) {
      const req = targetCareer.requirements.find((r) => r.skillId === sid);
      const targetLvl = req?.targetLevel ?? 3;
      const currentLvl = baseSkillMap.get(sid) ?? 0;
      const name = SKILL_MAP[sid]?.name ?? sid;
      if (currentLvl >= targetLvl) {
        alreadyMetSkills.push(name);
      } else {
        missingOrGapSkills.push(name);
      }
    }

    let status: JourneyMilestoneItem['status'] = 'upcoming';
    if (missingOrGapSkills.length === 0) {
      status = 'covered';
    } else if (completedSet.has(m.id)) {
      status = 'completed';
    } else if (!foundNext) {
      status = 'next';
      foundNext = true;
    }

    return {
      ...m,
      status,
      missingOrGapSkills,
      alreadyMetSkills,
    };
  });

  // Potential Careers ranking
  const potentialCareers: PotentialCareerMatch[] = CAREER_PROFILES.map((career) =>
    computeCareerCompatibility(studentSkills, career, targetCareer)
  ).sort((a, b) => b.compatibilityPct - a.compatibilityPct);

  const bestCurrentFit = potentialCareers[0];
  const standing = getStandingFromReadiness(baseReadinessPct, studentSkills.length);

  const matchedRequirements = skillGaps.filter(
    (g) => g.status === 'ready' || g.status === 'surplus'
  ).length;
  const criticalGapsCount = skillGaps.filter(
    (g) => g.status === 'missing' && g.importance === 'core'
  ).length;

  const actionableMilestones = journeyMilestones.filter((m) => m.status !== 'covered');
  const completedMilestonesCount = actionableMilestones.filter(
    (m) => m.status === 'completed'
  ).length;
  const estimatedHoursRemaining = actionableMilestones
    .filter((m) => m.status !== 'completed')
    .reduce((sum, m) => sum + m.estimatedHours, 0);

  return {
    targetCareer,
    baseReadinessPct,
    projectedReadinessPct,
    standingTitle: standing.title,
    standingSummary: standing.summary,
    strongestPillar,
    bottleneckPillar,
    bestCurrentFit,
    pillarComparison,
    skillGaps,
    journeyMilestones,
    potentialCareers,
    stats: {
      skillsEntered: studentSkills.length,
      matchedRequirements,
      totalRequirements: targetCareer.requirements.length,
      criticalGapsCount,
      completedMilestonesCount,
      totalActionableMilestonesCount: actionableMilestones.length,
      estimatedHoursRemaining,
    },
  };
}

export function generateRoadmapMarkdown(
  studentSkills: StudentSkill[],
  analysis: CareerAnalysisResult
): string {
  const lines: string[] = [];
  lines.push(`# Career Roadmap: ${analysis.targetCareer.title}`);
  lines.push('');
  lines.push(`> Generated with Wayfinder Career Atlas`);
  lines.push('');
  lines.push(`- **Current Standing:** ${analysis.standingTitle} (${analysis.baseReadinessPct}% baseline readiness)`);
  lines.push(`- **Projected Readiness (with completed milestones):** ${analysis.projectedReadinessPct}%`);
  lines.push(`- **Estimated Hours Remaining:** ${analysis.stats.estimatedHoursRemaining} hrs`);
  lines.push(`- **Strongest Pillar:** ${analysis.strongestPillar.label} (${analysis.strongestPillar.currentScore}%)`);
  lines.push(`- **Primary Focus Area:** ${analysis.bottleneckPillar.label} (${analysis.bottleneckPillar.currentScore}% vs ${analysis.bottleneckPillar.targetScore}% target)`);
  lines.push('');
  lines.push('## Current Skill Inventory');
  lines.push('');
  if (studentSkills.length === 0) {
    lines.push('_No current skills recorded yet._');
  } else {
    for (const skill of studentSkills) {
      lines.push(
        `- **${skill.name}** (${PILLAR_MAP[skill.pillar].shortLabel}) — Level ${skill.level}/5 (${PROFICIENCY_LABELS[skill.level].label})`
      );
    }
  }
  lines.push('');
  lines.push('## Skills Needed & Gap Breakdown');
  lines.push('');
  for (const gap of analysis.skillGaps) {
    const label =
      gap.status === 'missing'
        ? 'Missing'
        : gap.status === 'needs-depth'
        ? `Level Up (${gap.currentLevel} -> ${gap.targetLevel})`
        : 'Target Met';
    lines.push(`- [${gap.status === 'ready' || gap.status === 'surplus' ? 'x' : ' '}] **${gap.name}** — ${label} (${gap.importance})`);
  }
  lines.push('');
  lines.push('## Learning Journey Milestones');
  lines.push('');
  for (const m of analysis.journeyMilestones) {
    const checked = m.status === 'covered' || m.status === 'completed' ? 'x' : ' ';
    const statusLabel =
      m.status === 'covered'
        ? 'Already Covered'
        : m.status === 'completed'
        ? 'Completed'
        : `${m.estimatedHours} hrs`;
    lines.push(`### Phase ${m.phase}: ${m.title} (${statusLabel})`);
    lines.push(`- [${checked}] ${m.description}`);
    lines.push(`- **Capstone Project:** ${m.capstoneProject}`);
    lines.push(`- **Study Topics:** ${m.studyTopics.join(', ')}`);
    lines.push('');
  }
  lines.push('## Potential Career Options');
  lines.push('');
  for (const match of analysis.potentialCareers.slice(0, 4)) {
    lines.push(
      `- **${match.career.title}** — ${match.compatibilityPct}% current match (${match.matchedSkillsCount}/${match.totalRequiredCount} skills aligned)`
    );
  }
  lines.push('');
  return lines.join('\n');
}
