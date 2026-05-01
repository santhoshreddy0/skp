import { Icon } from "@components/ui/Icon";
import {
  MATCH_HERO_LABELS,
  MATCH_THRESHOLDS,
  MATCH_LEVEL_LABELS,
} from "./constants";
import type { MatchScoreHeroProps, MatchBreakdown } from "./types";

const GRADIENT_PURPLE = "#8C72FF";
const GRADIENT_TEAL = "#46E9D9";
const GRADIENT_CSS = `linear-gradient(to right, ${GRADIENT_PURPLE}, ${GRADIENT_TEAL})`;

function getMatchLevel(pct: number): string {
  if (pct >= MATCH_THRESHOLDS.GREAT) return MATCH_LEVEL_LABELS.GREAT;
  if (pct >= MATCH_THRESHOLDS.GOOD) return MATCH_LEVEL_LABELS.GOOD;
  if (pct >= MATCH_THRESHOLDS.DECENT) return MATCH_LEVEL_LABELS.DECENT;
  return MATCH_LEVEL_LABELS.POTENTIAL;
}

function DonutChart({
  percentage,
  size,
}: {
  percentage: number;
  size: "lg" | "sm";
}) {
  const dim = size === "lg" ? 64 : 52;
  const cx = dim / 2;
  const cy = dim / 2;
  const r = size === "lg" ? 24 : 19;
  const strokeWidth = size === "lg" ? 6 : 5;
  const circumference = 2 * Math.PI * r;
  const clamped = Math.min(Math.max(percentage, 0), 100);
  const dashOffset = circumference * (1 - clamped / 100);
  const fontSize = size === "lg" ? 13 : 11;
  const gradId = "match-donut-grad";

  return (
    <svg
      width={dim}
      height={dim}
      viewBox={`0 0 ${dim} ${dim}`}
      className="shrink-0"
      aria-label={`${percentage}% match`}
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={GRADIENT_PURPLE} />
          <stop offset="100%" stopColor={GRADIENT_TEAL} />
        </linearGradient>
      </defs>

      <g transform={`rotate(-120, ${cx}, ${cy})`}>
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke="#F0F0F0"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
        />
      </g>

      <text
        x={cx}
        y={cy}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={fontSize}
        fontWeight="700"
        fill="#001a32"
      >
        {percentage}%
      </text>
    </svg>
  );
}

const PILL_GRADIENT =
  "linear-gradient(98.43deg, #8C72FF -0.67%, #46E9D9 99.35%)";

function MatchPill({
  iconName,
  breakdown,
  label,
  size,
}: {
  iconName: string;
  breakdown: MatchBreakdown;
  label: string;
  size: "lg" | "sm";
}) {
  const fontSize = size === "lg" ? "11px" : "10px";

  return (
    <div
      className="rounded-[4px] p-px shrink-0"
      style={{ background: PILL_GRADIENT }}
    >
      <div className="bg-white rounded-[3px] px-1.5 py-1 flex items-center gap-1">
        <Icon
          name={iconName}
          size="xs"
          className="shrink-0"
          style={{ color: GRADIENT_PURPLE }}
        />
        <span
          style={{
            background: PILL_GRADIENT,
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            textDecoration: "underline",
            textDecorationColor: GRADIENT_PURPLE,
            fontSize,
            fontWeight: 400,
            letterSpacing: "-0.04em",
            lineHeight: "120%",
            whiteSpace: "nowrap",
          }}
        >
          {breakdown.matched}/{breakdown.total} {label}
        </span>
      </div>
    </div>
  );
}

export function MatchScoreHero({
  matchPercentage,
  preferenceMatch,
  skillsMatch,
  requirementsMet,
  matchDescription = MATCH_HERO_LABELS.DEFAULT_DESCRIPTION,
  size = "lg",
}: MatchScoreHeroProps) {
  const matchLevel = getMatchLevel(matchPercentage);

  const headingTextClass =
    size === "lg"
      ? "text-sm font-medium text-[#001a32]"
      : "text-xs font-medium text-[#001a32]";
  const descTextClass =
    size === "lg"
      ? "text-[12px] text-[#6e6e6e] font-normal"
      : "text-[11px] text-[#6e6e6e] font-normal";

  return (
    <div className="w-full rounded-lg border border-[#CBCBCB] bg-white p-3 flex items-center gap-4">
      <DonutChart percentage={matchPercentage} size={size} />

      <div className="flex flex-col gap-2 min-w-0">
        <div className="flex flex-col gap-0.5">
          <p className={headingTextClass}>
            {MATCH_HERO_LABELS.YOU_ARE}{" "}
            <span
              style={{
                background: GRADIENT_CSS,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                fontWeight: 700,
                fontStyle: "italic",
              }}
            >
              {matchLevel}
            </span>
          </p>
          <p className={descTextClass}>{matchDescription}</p>
        </div>

        {(preferenceMatch || skillsMatch || requirementsMet) && (
          <div className="flex flex-wrap gap-1.5 w-fit">
            {preferenceMatch && (
              <MatchPill
                iconName="flash"
                breakdown={preferenceMatch}
                label={MATCH_HERO_LABELS.PREFERENCE_MATCH}
                size={size}
              />
            )}
            {skillsMatch && (
              <MatchPill
                iconName="tick"
                breakdown={skillsMatch}
                label={MATCH_HERO_LABELS.SKILLS_MATCH}
                size={size}
              />
            )}
            {requirementsMet && (
              <MatchPill
                iconName="checkbox-checked"
                breakdown={requirementsMet}
                label={MATCH_HERO_LABELS.REQUIREMENTS_MET}
                size={size}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
