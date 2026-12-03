import React from 'react';
import { PillarComparisonItem, PillarId } from '../types/career';

interface SkillRadarComparisonProps {
  pillars: PillarComparisonItem[];
  selectedPillar: PillarId | null;
  onSelectPillar: (pillar: PillarId | null) => void;
  showProjected: boolean;
}

const CENTER_X = 230;
const CENTER_Y = 200;
const RADIUS = 128;
const RINGS = [20, 40, 60, 80, 100];

function polarToCartesian(angleDeg: number, radiusPx: number): { x: number; y: number } {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: CENTER_X + radiusPx * Math.cos(rad),
    y: CENTER_Y + radiusPx * Math.sin(rad),
  };
}

function buildPolygonPoints(scores: number[]): string {
  return scores
    .map((score, idx) => {
      const angle = (360 / scores.length) * idx;
      const r = (Math.max(4, score) / 100) * RADIUS;
      const pt = polarToCartesian(angle, r);
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    })
    .join(' ');
}

export const SkillRadarComparison: React.FC<SkillRadarComparisonProps> = ({
  pillars,
  selectedPillar,
  onSelectPillar,
  showProjected,
}) => {
  const hasAnyProjectedDelta =
    showProjected && pillars.some((p) => p.projectedScore > p.currentScore);

  const targetPoints = buildPolygonPoints(pillars.map((p) => p.targetScore));
  const currentPoints = buildPolygonPoints(pillars.map((p) => p.currentScore));
  const projectedPoints = buildPolygonPoints(pillars.map((p) => p.projectedScore));

  const activeItem = selectedPillar
    ? pillars.find((p) => p.id === selectedPillar) ?? null
    : null;

  return (
    <div className="flex flex-col">
      <div className="relative bg-drafting-grid rounded-xl border border-slate-200 bg-white/80 p-3 sm:p-4">
        {/* Legend */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-slate-100 text-xs text-slate-600">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-2 font-medium text-slate-800">
              <span className="inline-block w-3.5 h-0.5 bg-[#1D4ED8]" aria-hidden="true" />
              Current Profile
            </span>
            <span className="inline-flex items-center gap-2 font-medium text-slate-800">
              <span
                className="inline-block w-3.5 h-0.5 border-t-2 border-dashed border-[#D97706]"
                aria-hidden="true"
              />
              Target Career
            </span>
            {hasAnyProjectedDelta && (
              <span className="inline-flex items-center gap-2 font-medium text-emerald-700">
                <span
                  className="inline-block w-3.5 h-0.5 border-t-2 border-dashed border-[#059669]"
                  aria-hidden="true"
                />
                With Roadmap Progress
              </span>
            )}
          </div>
          <span className="text-slate-500">Click any axis to inspect pillar</span>
        </div>

        <svg
          viewBox="0 0 460 400"
          className="w-full max-w-[460px] mx-auto h-auto select-none"
          role="img"
          aria-label="Six-axis radar chart comparing your current skills to the target career benchmarks"
        >
          {/* Concentric hexagonal grid rings */}
          {RINGS.map((ring) => {
            const pts = pillars
              .map((_, idx) => {
                const angle = (360 / pillars.length) * idx;
                const pt = polarToCartesian(angle, (ring / 100) * RADIUS);
                return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
              })
              .join(' ');
            return (
              <g key={ring}>
                <polygon
                  points={pts}
                  fill="none"
                  stroke={ring === 100 ? '#CBD5E1' : '#E2E8F0'}
                  strokeWidth={ring === 100 ? 1.25 : 1}
                />
                <text
                  x={CENTER_X + 4}
                  y={CENTER_Y - (ring / 100) * RADIUS + 3}
                  className="fill-slate-400 font-mono text-[9px] tabular-nums"
                >
                  {ring}
                </text>
              </g>
            );
          })}

          {/* Spokes */}
          {pillars.map((pillar, idx) => {
            const angle = (360 / pillars.length) * idx;
            const edge = polarToCartesian(angle, RADIUS);
            const isSelected = selectedPillar === pillar.id;
            return (
              <line
                key={pillar.id}
                x1={CENTER_X}
                y1={CENTER_Y}
                x2={edge.x}
                y2={edge.y}
                stroke={isSelected ? '#1D4ED8' : '#E2E8F0'}
                strokeWidth={isSelected ? 1.75 : 1}
              />
            );
          })}

          {/* Target Career Benchmark Polygon */}
          <polygon
            points={targetPoints}
            fill="rgba(217, 119, 6, 0.08)"
            stroke="#D97706"
            strokeWidth={2}
            strokeDasharray="6 4"
            strokeLinejoin="round"
            className="transition-all duration-300"
          />

          {/* Projected Roadmap Polygon (if milestones checked) */}
          {hasAnyProjectedDelta && (
            <polygon
              points={projectedPoints}
              fill="rgba(5, 150, 105, 0.07)"
              stroke="#059669"
              strokeWidth={1.75}
              strokeDasharray="3 3"
              strokeLinejoin="round"
              className="transition-all duration-300"
            />
          )}

          {/* Student Current Profile Polygon */}
          <polygon
            points={currentPoints}
            fill="rgba(29, 78, 216, 0.16)"
            stroke="#1D4ED8"
            strokeWidth={2.5}
            strokeLinejoin="round"
            className="transition-all duration-300"
          />

          {/* Interactive Vertex Dots & Axis Labels */}
          {pillars.map((pillar, idx) => {
            const angle = (360 / pillars.length) * idx;
            const curPt = polarToCartesian(
              angle,
              (Math.max(4, pillar.currentScore) / 100) * RADIUS
            );
            const targetPt = polarToCartesian(
              angle,
              (Math.max(4, pillar.targetScore) / 100) * RADIUS
            );
            const labelPt = polarToCartesian(angle, RADIUS + 28);
            const isSelected = selectedPillar === pillar.id;

            let textAnchor: 'start' | 'middle' | 'end' = 'middle';
            if (labelPt.x < CENTER_X - 24) textAnchor = 'end';
            else if (labelPt.x > CENTER_X + 24) textAnchor = 'start';

            const deltaText =
              pillar.delta >= 0 ? `+${pillar.delta}%` : `${pillar.delta}%`;

            return (
              <g
                key={pillar.id}
                className="cursor-pointer group"
                onClick={() => onSelectPillar(isSelected ? null : pillar.id)}
              >
                {/* Target vertex marker */}
                <circle
                  cx={targetPt.x}
                  cy={targetPt.y}
                  r={3.5}
                  fill="#FFFFFF"
                  stroke="#D97706"
                  strokeWidth={2}
                />

                {/* Current vertex marker */}
                <circle
                  cx={curPt.x}
                  cy={curPt.y}
                  r={isSelected ? 6 : 4.5}
                  fill="#1D4ED8"
                  stroke="#FFFFFF"
                  strokeWidth={2}
                  className="transition-all duration-150"
                />

                {/* Axis Label + Delta */}
                <text
                  x={labelPt.x}
                  y={labelPt.y - 3}
                  textAnchor={textAnchor}
                  className={`text-[11.5px] font-semibold transition-colors ${
                    isSelected
                      ? 'fill-[#1D4ED8]'
                      : 'fill-slate-800 group-hover:fill-[#1D4ED8]'
                  }`}
                >
                  {pillar.shortLabel}
                </text>
                <text
                  x={labelPt.x}
                  y={labelPt.y + 11}
                  textAnchor={textAnchor}
                  className={`font-mono text-[10px] tabular-nums ${
                    pillar.delta >= 0 ? 'fill-emerald-700' : 'fill-amber-700'
                  }`}
                >
                  {pillar.currentScore}% / {pillar.targetScore}% ({deltaText})
                </text>
              </g>
            );
          })}
        </svg>

        {/* Active Axis Inspection Bar */}
        <div className="mt-2 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
          {activeItem ? (
            <>
              <div className="flex items-center gap-2 text-slate-700">
                <span className="font-semibold text-slate-900">{activeItem.label}</span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span className="font-mono tabular-nums">
                  Current {activeItem.currentScore}% vs Target {activeItem.targetScore}%
                </span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span
                  className={`font-mono tabular-nums font-medium ${
                    activeItem.delta >= 0 ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  {activeItem.delta >= 0
                    ? `Ahead by +${activeItem.delta}%`
                    : `Gap of ${Math.abs(activeItem.delta)}%`}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onSelectPillar(null)}
                className="text-slate-500 hover:text-slate-900 underline underline-offset-2 whitespace-nowrap shrink-0"
              >
                Clear pillar filter
              </button>
            </>
          ) : (
            <span className="text-slate-500">
              Select any vertex label on the radar to isolate that competency pillar in the comparison table.
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
