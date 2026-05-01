"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type RefObject,
} from "react";
import Button from "../../../../components/ui/Button";
import { RoleCard } from "../../../../components/ui/role-cards";
import {
  ComparePopup,
  CompareRole,
} from "../../../../components/ui/compare-popup";
import { PromptFlow } from "./prompt-flow";
import { useRouter } from "next/navigation";
import { NAV_ROUTES } from "./nav-bar";
import { useUserProfile } from "../../../lib/hooks/useUserProfile";
import { useProfileAnalytics } from "../../../lib/hooks/useProfileAnalytics";
import { computeZPlus1FromAPI } from "./career-map-helper";
import "./career-map.css";

/* ============================
   Types
============================ */
type ButtonVariant = NonNullable<ComponentProps<typeof Button>["variant"]>;
type Color = "green" | "blue" | "orange";
type Layer = "first" | "second" | "third";
type PromptAction = "vertical" | "lateral" | "alternate" | null;

type Job = { jobId: string; title: string; color: Color; layer: Layer };

// Progression types matching backend structure
type VerticalProgression = {
  roleId: string;
  title: string;
  roleProfile?: ExpandedRoleDataResponse;
  job_ids?: string[];
  transferable_skills?: string | null;
  match_percent?: number | null;
};

type LateralProgression = {
  roleId: string;
  title: string;
  roleProfile?: ExpandedRoleDataResponse;
  job_ids?: string[];
  transferable_skills?: string | null;
  match_percent?: number | null;
};

type AlternateProgression = {
  roleId: string;
  title: string;
  roleProfile?: ExpandedRoleDataResponse;
  job_ids?: string[];
  transferable_skills?: string | null;
  match_percent?: number | null;
};

// Legacy type for backward compatibility during migration
type CareerPathStep = {
  roleId: string;
  title: string;
};

type CareerPathResponse = {
  rootPostgresId: string;
  rootRoleTitle?: string; // Add optional root role title from backend
  pathId: string | null;
  userId: string | null;
  zState: number | null;
  vertical_progressions: VerticalProgression[];
  lateral_progressions: LateralProgression[];
  alternate_progressions: AlternateProgression[];
};

type DetailsItem = {
  title: string;
  value: boolean;
};

type DropdownRoles = {
  postgresIds: string[];
  roleTitles: string[];
  zState: number;
  yearsOfExperience: number;
};

type YearsToTransition = {
  avgYears: number;
  estimatedYears: number;
  dropdownRoles: DropdownRoles[];
};

type ExpandedRoleDataResponse = {
  postgresId: string;
  roleTitle: string;
  providers: string[] | null;
  yearsToTransition: YearsToTransition[] | null;
  avgSalary: number;
  matchPercentage: number;
  description: string[];
  requirements: DetailsItem[];
  education: DetailsItem[];
  certifications: DetailsItem[];
  keySkills: DetailsItem[];
  zState: number;
  salarySource?: string | null;
};

type RoleMeta = {
  salaryAmount: string;
  matchPercent?: number;
  certificate?: string;
  completedYears?: number;
  totalYears?: number;
  avgTimeToNextRole?: string;
  extras?: {
    certifications?: { text: string; matched: boolean }[];
    description?: string;
    requirements?: { text: string; matched: boolean }[];
    education?: { text: string; matched: boolean }[];
    avgTimeToNextRole?: string;
    keySkillsMatch?: { label: string; matched: boolean }[];
    dropdownRoles?: DropdownRoles[]; // Store dropdown roles from API
    providersCount?: number; // Length of API response providers array
  };
};

type CareerProgressionStep = {
  roleTitle: string;
  isCurrent?: boolean;
  isCompleted?: boolean;
  timeToNext?: string;
};

type RoleData = {
  roleTitle: string;
  salaryAmount: string;
  matchPercent: number;
  certificate: string;
  completedYears: number;
  totalYears: number;
  color: Color;
  providersCount?: number; // From API response providers array length
  certifications?: { text: string; matched: boolean }[];
  description?: string;
  requirements?: { text: string; matched: boolean }[];
  education?: { text: string; matched: boolean }[];
  avgTimeToNextRole?: string;
  careerProgression?: CareerProgressionStep[];
  keySkillsMatch?: { label: string; matched: boolean }[];
};

type LaneBucket = { color: Color; visible: Job[]; all?: Job[] };
type ZState = {
  id: string;
  z: number;
  youJobId: string;
  youTitle: string;
  lanes: Record<Color, LaneBucket>;
  activeColor: Color | null;
  activeLayer: Layer | null;
  exploredTitle?: string | null;
  parked: Job[];
};

/* ============================
   Constants
============================ */
const LAYER_IDX: Record<Layer, number> = { first: 1, second: 2, third: 3 };
const idxForLayer = (layer: Layer) =>
  layer === "first" ? 0 : layer === "second" ? 1 : 2;

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "";
const DESKTOP_BREAKPOINT = 1920; // desktop breakpoint (design tokens)
// Navbar width: collapsed 64 (laptop), 80 (desktop >= 1920)
const NAV_WIDTH_LAPTOP = 64;
const NAV_WIDTH_DESKTOP = 80;

async function api<T>(path: string) {
  const isAbsolute = /^https?:\/\//i.test(path);
  const useSameOrigin = path.startsWith("/api/");
  const url = isAbsolute ? path : useSameOrigin ? path : `${API_BASE}${path}`;

  // For authenticated requests, include credentials to send cookies
  const res = await fetch(url, {
    cache: "no-store",
    credentials: "include", // Important: sends cookies for authenticated requests
  });
  const raw = await res
    .clone()
    .text()
    .catch(() => "");
  if (!res.ok) {
    console.warn(`[API] Request failed: ${url}`, {
      status: res.status,
      statusText: res.statusText,
      response: raw,
    });
    throw new Error(`${res.status} ${res.statusText}: ${raw}`);
  }
  return JSON.parse(raw) as T;
}
// Career pathing API functions
const getCareerPath = (
  progressionType: string,
  simulationMode: string = "role_card",
  roleId?: string,
  zState?: number,
  internalMobility?: boolean,
  pathId?: string,
) => {
  const params = new URLSearchParams({
    progression_type: progressionType,
    simulation_mode: simulationMode,
  });

  if (roleId) params.append("role_id", roleId);
  if (zState !== undefined) params.append("z_state", zState.toString());
  if (internalMobility !== undefined)
    params.append("internal_mobility", internalMobility.toString());
  if (pathId) params.append("path_id", pathId);

  // For authenticated requests, cookies are automatically sent
  // Use /api/careerpathing so Next.js route handler (or rewrite) proxies to backend
  return api<CareerPathResponse>(
    `/api/careerpathing/paths?${params.toString()}`,
  );
};

const getRoleDetails = (
  sourcePostgresId: string,
  expandedRoleId: string,
  progressionType: string,
  expanded: boolean = false,
  simulatedRoleIds?: string[],
  zState?: number,
  dropdownBool: boolean = false,
  // New params for recommendation engine integration
  jobIds?: string[],
  targetRoleTitle?: string,
  matchPercent?: number,
  transferableSkills?: string | null,
) => {
  const params = new URLSearchParams({
    source_postgres_id: sourcePostgresId,
    expanded_role_id: expandedRoleId,
    progression_type: progressionType,
    expanded_bool: expanded.toString(),
    dropdown_bool: dropdownBool.toString(),
  });

  if (simulatedRoleIds && simulatedRoleIds.length > 0) {
    simulatedRoleIds.forEach((id) => params.append("simulated_role_ids", id));
  }

  if (zState !== undefined) {
    params.append("z_state", zState.toString());
  }

  // Append new params from /paths response for recommendation engine
  if (jobIds?.length) jobIds.forEach((id) => params.append("job_ids", id));
  if (targetRoleTitle) params.append("target_role_title", targetRoleTitle);
  if (matchPercent !== undefined)
    params.append("match_percent", matchPercent.toString());
  if (transferableSkills)
    params.append("transferable_skills", transferableSkills);

  // For authenticated requests, cookies are automatically sent
  return api<ExpandedRoleDataResponse>(
    `/api/careerpathing/paths/roles?${params.toString()}`,
  );
};

/* SVG coordinates */
const YOU = { x: 343, y: 300 };
const YOU_RADIUS = 60; // 120px diameter
const YOU_LEFT = YOU.x - YOU_RADIUS;

const BRAND: Record<
  Color,
  { stroke: string; btn: { normal: ButtonVariant; solid: ButtonVariant } }
> = {
  green: {
    stroke: "var(--color-pathway-green-primary)",
    btn: { normal: "pathway-green-white", solid: "pathway-green" },
  },
  blue: {
    stroke: "var(--color-pathway-blue-primary)",
    btn: { normal: "pathway-blue-white", solid: "pathway-blue" },
  },
  orange: {
    stroke: "var(--color-pathway-yellow-primary)",
    btn: { normal: "pathway-yellow-white", solid: "pathway-yellow" },
  },
};
const BOX: Record<Color, { bg: string; border: string; text: string }> = {
  green: {
    bg: "var(--color-pathway-green-subtle)",
    border: "var(--color-pathway-green-emphasis)",
    text: "var(--color-pathway-green-emphasis)",
  },
  blue: {
    bg: "var(--color-pathway-blue-subtle)",
    border: "var(--color-pathway-blue-emphasis)",
    text: "var(--color-pathway-blue-emphasis)",
  },
  orange: {
    bg: "var(--color-pathway-yellow-subtle)",
    border: "var(--color-pathway-yellow-emphasis)",
    text: "var(--color-pathway-yellow-emphasis)",
  },
};

// const CARD_POS = {
//   first: {
//     green: { x: 500, y: -30 },
//     blue: { x: 497, y: 130 },
//     orange: { x: 501, y: 297 },
//   },
//   second: {
//     green: { x: 696, y: 340 },
//     blue: { x: 696, y: -90 },
//     orange: { x: 700, y: 130 },
//   },
//   third: {
//     green: { x: 900, y: 130 },
//     blue: { x: 900, y: 130 },
//     orange: { x: 900, y: 130 },
//   },
// } as const;

const CARD_POS = {
  first: {
    green: { x: 590, y: -50 }, // Above green node
    blue: { x: 590, y: 230 }, // Above blue node
    orange: { x: 590, y: 475 }, // Above orange node
  },
  second: {
    green: { x: 830, y: 505 }, // Below green node
    blue: { x: 830, y: -80 }, // Above blue node
    orange: { x: 830, y: 230 }, // Above orange node
  },
  third: {
    green: { x: 1050, y: 230 },
    blue: { x: 1050, y: 230 },
    orange: { x: 1050, y: 230 },
  },
} as const;

const CENTERS = {
  first: {
    green: { x: 550, y: 136 },
    blue: { x: 547, y: 300 },
    orange: { x: 551, y: 464 },
  } as Record<Color, { x: number; y: number }>,
  second: {
    green: { x: 747, y: 506 },
    blue: { x: 747, y: 78 },
    orange: { x: 751, y: 300 },
  },
  third: { final: { x: 950, y: 300 } },
} as const;

const LEGS: Record<
  Color,
  { first: string; second: string; third: string; bridges: [string, string] }
> = {
  green: {
    first:
      "M401 300C423.833 296.333 456.557 269.735 468.5 214C479 165 498 140.5 526 136",
    second: "M574 136C633.5 136 768.5 143.5 747 505",
    third: "M771 506C850 506 950 400 950 324",
    bridges: ["M526 136 L574 136", "M747 505 L771 506"],
  },
  blue: {
    first: "M401 300L523 300",
    second: "M571 300C635.5 300 747.5 246.5 747 78",
    third: "M771 78C886 78 946 146 950 276",
    bridges: ["M523 300 L571 300", "M747 78 L771 78"],
  },
  orange: {
    first:
      "M401 300C423.833 303.667 456.557 330.265 468.5 385.5C479 434.5 504 464 527 464",
    second: "M575 464C639.5 464 751.5 410.5 751 300",
    third: "M775 300L926 300",
    bridges: ["M527 464 L575 464", "M751 300 L775 300"],
  },
};
function overlayPath(color: Color, upTo: Layer): string {
  const p = LEGS[color];
  const stripMoveTo = (d: string) =>
    d.replace(/^M-?\d+(\.\d+)?\s-?\d+(\.\d+)?\s*/, "");
  const keepToSecond = [p.first, p.bridges[0], p.second];
  if (upTo === "first") return [p.first, p.bridges[0]].join(" ");
  if (upTo === "second") return keepToSecond.join(" ");
  const bridge2_cont = stripMoveTo(p.bridges[1]);
  const third_cont = stripMoveTo(p.third);
  return [...keepToSecond, bridge2_cont, third_cont].join(" ");
}

const toId = (title: string, color: Color) =>
  `${color}:${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

function buildZ0(
  pathData?: { color: Color; steps: CareerPathStep[] }[],
  staticCurrentTitle?: string,
): ZState {
  const mkLane = (color: Color, steps?: CareerPathStep[]): LaneBucket => {
    // If we have path data (even if less than 4 steps), use it
    if (steps && steps.length > 1) {
      // steps[0] is the root role, steps[1+], steps[2+], steps[3+] are progressions
      const jobs: Job[] = [];

      // Create jobs for available progressions (up to 3)
      for (let i = 1; i < Math.min(steps.length, 4); i++) {
        const step = steps[i];
        if (step && step.roleId && step.title && step.title !== "—") {
          const layer: Layer = i === 1 ? "first" : i === 2 ? "second" : "third";
          jobs.push({
            jobId: step.roleId,
            title: step.title,
            color,
            layer,
          });
        }
      }

      // If we have at least one valid progression, return it
      if (jobs.length > 0) {
        return { color, visible: jobs };
      }
    }
    // No API data available - return empty lane
    return { color, visible: [] };
  };

  const firstPath = pathData?.find((p) => p.steps.length >= 1);
  const youTitle =
    staticCurrentTitle ?? firstPath?.steps[0]?.title ?? "Current Role";
  console.log(
    "[CareerMap] buildZ0 - youTitle:",
    youTitle,
    "firstPath:",
    firstPath,
  );

  return {
    id: "0:you:start",
    z: 0,
    youJobId: "you:start",
    youTitle,
    lanes: {
      green: mkLane("green", pathData?.find((p) => p.color === "green")?.steps),
      blue: mkLane("blue", pathData?.find((p) => p.color === "blue")?.steps),
      orange: mkLane(
        "orange",
        pathData?.find((p) => p.color === "orange")?.steps,
      ),
    },
    activeColor: null,
    activeLayer: null,
    exploredTitle: null,
    parked: [],
  };
}

function useZNavigator(initial: ZState) {
  const [history, setHistory] = useState<ZState[]>([initial]);
  const [i, setI] = useState(0);
  const current = history[i];

  function push(next: Omit<ZState, "z" | "id">) {
    setHistory((hh) => {
      const trimmed = hh.slice(0, i + 1);
      const z = trimmed.length;
      return [...trimmed, { ...next, z, id: `${z}:${next.youJobId}` }];
    });
    setI((prev) => prev + 1);
  }
  function toStart() {
    setI(0);
  }
  function getAt(index: number): ZState {
    const idx = Math.max(0, Math.min(index, history.length - 1));
    return history[idx] as ZState;
  }
  function jumpTo(index: number, { prune = false }: { prune?: boolean } = {}) {
    setHistory((hh) =>
      prune ? hh.slice(0, Math.max(0, Math.min(index, hh.length - 1)) + 1) : hh,
    );
    setI(
      Math.max(
        0,
        Math.min(
          index,
          prune ? Math.min(index, history.length - 1) : history.length - 1,
        ),
      ),
    );
  }
  function reset(newInitial: ZState) {
    setHistory([newInitial]);
    setI(0);
  }
  return {
    current,
    index: i,
    length: history.length,
    push,
    toStart,
    getAt,
    history,
    jumpTo,
    reset,
  };
}

/* History dock */
const DOCK = { firstSlot: { x: YOU_LEFT - 87, y: YOU.y }, dx: 24 };
const _CHIP_OVERLAP = 8; // colored overlaps gray a bit (kept for reference)
const _DOCK_DX_LIVE = DOCK.dx - _CHIP_OVERLAP; // kept for reference

// Dynamic dock spacing based on viewport width (returns screen pixels)
// Responsive: 768px -> 18px, 1440px -> 24px, 1920px -> 36px (linear interpolation)
function getDockDxPixels(viewportWidth: number): number {
  const minWidth = 768;
  const midWidth = 1440;
  const maxWidth = 1920;
  const minDx = 18;
  const midDx = 24;
  const maxDx = 36;

  if (viewportWidth <= minWidth) return minDx;
  if (viewportWidth >= maxWidth) return maxDx;
  if (viewportWidth <= midWidth) {
    const t = (viewportWidth - minWidth) / (midWidth - minWidth);
    return minDx + t * (midDx - minDx);
  }
  const t = (viewportWidth - midWidth) / (maxWidth - midWidth);
  return midDx + t * (maxDx - midDx);
}

// Gap between colored nodes and gray node / avatar (returns screen pixels)
// Responsive: 768px -> 24px, 1440px -> 36px, 1920px -> 64px (linear interpolation)
function getDockGapPixels(viewportWidth: number): number {
  const minWidth = 768;
  const midWidth = 1440;
  const maxWidth = 1920;
  const minGap = 24;
  const midGap = 36;
  const maxGap = 64;

  if (viewportWidth <= minWidth) return minGap;
  if (viewportWidth >= maxWidth) return maxGap;
  if (viewportWidth <= midWidth) {
    const t = (viewportWidth - minWidth) / (midWidth - minWidth);
    return minGap + t * (midGap - minGap);
  }
  const t = (viewportWidth - midWidth) / (maxWidth - midWidth);
  return midGap + t * (maxGap - midGap);
}

type DockToken = { index: number; kind: "gray" | "colored"; lane?: Color };
const MAX_COLORED_DOCK_NODES = 3; // Maximum colored nodes to show on left side

function getDockTokens(history: ZState[], currentIndex: number): DockToken[] {
  if (currentIndex === 0) return [];

  // Always include the current job (gray) at index 0
  const tokens: DockToken[] = [{ index: 0, kind: "gray" }];

  // Collect all colored tokens (explored nodes)
  const coloredTokens: DockToken[] = [];
  for (let idx = 1; idx <= currentIndex - 1; idx++) {
    const snap = history[idx];
    if (snap) {
      coloredTokens.push({
        index: idx,
        kind: "colored",
        lane: (snap.activeColor ?? "green") as Color,
      });
    }
  }

  // If 3 or fewer colored nodes, show all
  // If more than 3, show only the 3 most recent (highest index)
  if (coloredTokens.length <= MAX_COLORED_DOCK_NODES) {
    tokens.push(...coloredTokens);
  } else {
    // Take the 3 most recent colored nodes
    const recentColored = coloredTokens.slice(-MAX_COLORED_DOCK_NODES);
    tokens.push(...recentColored);
  }

  return tokens;
}

/* SVG→pixel mapper (for HTML overlays) */
function useSvgMapper(
  svgRef: RefObject<SVGSVGElement | null>,
  wrapperRef: RefObject<HTMLDivElement | null>,
) {
  const [, setTick] = useState(0);
  useEffect(() => {
    const ro = new ResizeObserver(() => setTick((t) => t + 1));
    if (wrapperRef.current) ro.observe(wrapperRef.current);
    const onResize = () => setTick((t) => t + 1);
    window.addEventListener("resize", onResize);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, [wrapperRef]);

  const toClient = (x: number, y: number) => {
    const svg = svgRef.current;
    const wrap = wrapperRef.current;
    if (!svg || !wrap) return { left: 0, top: 0 };
    const p = svg.createSVGPoint();
    p.x = x;
    p.y = y;
    const ctm = svg.getScreenCTM();
    if (!ctm) return { left: 0, top: 0 };
    const screen = p.matrixTransform(ctm);
    const rect = wrap.getBoundingClientRect();
    return { left: screen.x - rect.left, top: screen.y - rect.top };
  };

  const getScale = () => {
    const svg = svgRef.current;
    if (!svg) return 1;
    const ctm = svg.getScreenCTM();
    if (!ctm) return 1;
    return ctm.a; // 'a' is the x-scale factor
  };

  return { toClient, getScale };
}

/* Small helper components */
function Ghost({
  layer,
  color,
  animating,
  moving,
  activeColor,
  radius,
}: {
  layer: "second" | "third";
  color: Color;
  animating: boolean;
  moving: { color: Color; layer: Layer } | null;
  activeColor: Color | null;
  radius: number;
}) {
  if (layer === "second" && animating && moving?.color === color) {
    return null;
  }
  // Don't hide the ghost during animation - only hide if this exact node is moving
  const isThisNodeMoving =
    animating &&
    moving?.color === color &&
    (layer === "second" ? moving.layer === "second" : moving.layer === "third");

  if (isThisNodeMoving) return null;

  const center =
    layer === "second"
      ? CENTERS.second[color]
      : { x: CENTERS.third.final.x, y: CENTERS.third.final.y };

  const stroke =
    layer === "third" && activeColor !== null
      ? BRAND[activeColor].stroke // Third layer: use active pathway color
      : layer === "second"
        ? BRAND[color].stroke // Second layer: use its own color
        : "var(--color-border-default)";

  return (
    <circle
      cx={center.x}
      cy={center.y}
      r={radius}
      stroke={stroke}
      strokeOpacity="0.6"
      strokeWidth="3"
      fill="var(--color-background-default)"
      opacity={0.6}
      vectorEffect="non-scaling-stroke"
    />
  );
}

/** Format years for time-to-role display: < 1 year as "N mo", >= 1 rounded to 1 decimal (e.g. 1.34 → "1.3 yrs"). */
function formatTimeToRole(years: number, shortForm: boolean): string {
  if (years <= 0 || !Number.isFinite(years)) return "—";
  if (years < 1) {
    let months = Math.round(years * 12);
    if (months === 0) months = 1;
    return `${months} mo`;
  }
  const displayYears = Math.round(years * 10) / 10;
  return shortForm
    ? `${displayYears} ${displayYears === 1 ? "yr" : "yrs"}`
    : `${displayYears} ${displayYears === 1 ? "year" : "years"}`;
}

/* ============================
   roleProfileToMeta — pure converter
   Converts an ExpandedRoleDataResponse (from /paths roleProfile or /paths/roles)
   into the RoleMeta shape used throughout CareerMap.
   Module-level so it can be unit-tested without mounting the component.
============================ */
export function roleProfileToMeta(
  data: ExpandedRoleDataResponse,
  expanded: boolean,
): RoleMeta {
  const avgSalary = data.avgSalary && data.avgSalary > 0 ? data.avgSalary : 0;
  const salaryK = avgSalary > 0 ? Math.round(avgSalary / 1000).toString() : "—";

  const matchPercent =
    data.matchPercentage && data.matchPercentage > 0 ? data.matchPercentage : 0;

  const firstYtt = data.yearsToTransition?.[0];
  const avgYearsFromApi =
    firstYtt?.avgYears != null && firstYtt.avgYears >= 0
      ? firstYtt.avgYears
      : 0;
  const estimatedYearsFromApi =
    firstYtt?.estimatedYears != null && firstYtt.estimatedYears >= 0
      ? firstYtt.estimatedYears
      : null;
  const displayYears = estimatedYearsFromApi ?? avgYearsFromApi ?? 0;

  const sanitizeStringArray = (arr: string[] | null | undefined): string[] => {
    if (!Array.isArray(arr)) return [];
    return arr.filter((s) => s && s.trim() !== "" && s !== "0");
  };

  const sanitizeDetailsArray = (
    arr: DetailsItem[] | null | undefined,
  ): DetailsItem[] => {
    if (!Array.isArray(arr)) return [];
    return arr.filter(
      (item) => item.title && item.title.trim() !== "" && item.title !== "0",
    );
  };

  if (expanded) {
    const sanitizedCertifications = sanitizeDetailsArray(data.certifications);
    const sanitizedRequirements = sanitizeDetailsArray(data.requirements);
    const sanitizedEducation = sanitizeDetailsArray(data.education);
    const sanitizedKeySkills = sanitizeDetailsArray(data.keySkills);
    const sanitizedDescription = sanitizeStringArray(data.description);

    return {
      salaryAmount: salaryK,
      matchPercent,
      certificate: sanitizedCertifications.find((c) => c.value)?.title ?? "—",
      completedYears: 0,
      totalYears: displayYears,
      extras: {
        certifications: sanitizedCertifications.map((c) => ({
          text: c.title,
          matched: c.value,
        })),
        description: sanitizedDescription.join(" ") || "—",
        requirements: sanitizedRequirements.map((r) => ({
          text: r.title,
          matched: r.value,
        })),
        education: sanitizedEducation.map((e) => ({
          text: e.title,
          matched: e.value,
        })),
        avgTimeToNextRole:
          avgYearsFromApi > 0 ? formatTimeToRole(avgYearsFromApi, false) : "—",
        keySkillsMatch: sanitizedKeySkills.map((s) => ({
          label: s.title,
          matched: s.value,
        })),
        dropdownRoles:
          data.yearsToTransition?.flatMap((ytt) => ytt.dropdownRoles ?? []) ??
          [],
        providersCount: data.providers?.length ?? 0,
      },
    };
  } else {
    return {
      salaryAmount: salaryK,
      matchPercent,
      certificate: "—",
      completedYears: 0,
      totalYears: displayYears,
    };
  }
}

/* ============================
   Component
============================ */
export function CareerMap() {
  const router = useRouter();
  const { profile } = useUserProfile();
  const profileName = profile?.full_name?.trim() ?? "";
  const profilePictureUrl = profile?.profile_picture?.trim() ?? "";
  // First letters of first two words of profileName, or "U" (plan: profile only, no auth)
  const profileInitials = (() => {
    const parts = profileName.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "U";
    const a = parts[0]?.[0];
    const b = parts[1]?.[0];
    return (a && b ? a + b : a ? a : "U").toUpperCase();
  })();
  const [avatarError, setAvatarError] = useState(false);

  useEffect(() => {
    setAvatarError(false);
  }, [profilePictureUrl]);

  const hasProfileImage = Boolean(profilePictureUrl) && !avatarError;

  const profileAnalyticsData = useProfileAnalytics();
  // Current role label: from GET /profile/analytics/me → present_title only (plan)
  const currentTitle = profileAnalyticsData?.analytics?.present_title?.trim();
  const staticCurrentTitle = currentTitle ?? "Current Role";
  const nav = useZNavigator(buildZ0());
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const { toClient, getScale } = useSvgMapper(svgRef, wrapperRef);

  // Label size 120×45 (scaled with map). Font below nodes = 12/45 of height = 26.67%
  const scale = getScale();
  const labelWidthPx = 120 * scale;
  const labelHeightPx = 45 * scale;
  const labelFontSizePx = Math.max(8, 12 * scale); // explore box and other non-box text

  // Left rail label - always show user's current title (static)
  const currentJobTitle = staticCurrentTitle;

  // Load career paths from API
  const [pathsLoaded, setPathsLoaded] = useState(false);
  const [pathsError, setPathsError] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [rootRoleTitle, setRootRoleTitle] = useState<string>("Current Role");

  useEffect(() => {
    let cancelled = false;

    // Reset per-attempt state
    setPathsLoaded(false);
    setPathsError(false);

    // 5-minute hard timeout — if the API never responds, surface the error overlay
    const timeoutId = setTimeout(
      () => {
        if (!cancelled) {
          console.warn("[CareerMap] API timeout after 5 minutes");
          setPathsError(true);
          setPathsLoaded(true);
        }
      },
      5 * 60 * 1000,
    );

    async function loadPaths() {
      try {
        console.log("[CareerMap] Loading career paths from API...");

        // For authenticated users, backend will get role_id from session
        // We can optionally pass internal_mobility if we have it from the toggle
        // z_state starts at 0 for initial load
        // NOTE: Backend returns ALL progression types in a single response,
        // so we only need to make ONE API call instead of three
        // Pass "string" as role_id for initial load to get Z-state 0 data
        const careerPathData = await getCareerPath(
          "vertical",
          "role_card",
          "string",
          0,
          undefined,
        );

        // If the timeout already fired or the component unmounted, discard
        if (cancelled) return;
        clearTimeout(timeoutId);

        console.log("[CareerMap] API Response:", careerPathData);

        // Determine the root role title - use profile currentTitle first (static), then API
        let finalRootRoleTitle =
          currentTitle ?? careerPathData?.rootRoleTitle ?? "Current Role";

        // Only call getRoleDetails when we have a real role ID (backend rejects literal "string")
        const rootPostgresId = careerPathData?.rootPostgresId;
        const hasValidRootId =
          rootPostgresId &&
          rootPostgresId !== "string" &&
          rootPostgresId.trim() !== "";

        if (hasValidRootId) {
          try {
            console.log(
              "[CareerMap] Fetching root role details for initial load (z=0)",
            );
            const rootRoleDetails = await getRoleDetails(
              rootPostgresId,
              rootPostgresId,
              "vertical",
              false,
              [],
              0,
              false,
            );
            console.log(
              "[CareerMap] getRoleDetails response:",
              rootRoleDetails,
            );

            if (rootRoleDetails?.roleTitle) {
              finalRootRoleTitle = rootRoleDetails.roleTitle;
              console.log(
                "[CareerMap] ✅ Root role title fetched from getRoleDetails (z=0):",
                finalRootRoleTitle,
              );
            }
          } catch (err) {
            console.warn("[CareerMap] Failed to fetch root role details:", err);
            if (careerPathData?.rootRoleTitle) {
              finalRootRoleTitle = careerPathData.rootRoleTitle;
            }
          }
        }

        if (cancelled) return;

        console.log("[CareerMap] Final root role title:", finalRootRoleTitle);
        setRootRoleTitle(finalRootRoleTitle);

        // Use the same response for all three progression types since backend returns all of them
        const verticalPath = careerPathData;
        const lateralPath = careerPathData;
        const alternatePath = careerPathData;

        const pathData: { color: Color; steps: CareerPathStep[] }[] = [];

        // Helper function to validate and sanitize role data
        const isValidRoleId = (id: string | null | undefined): boolean => {
          return !!id && id !== "0" && id.trim() !== "";
        };

        const sanitizeTitle = (title: string | null | undefined): string => {
          if (!title || title.trim() === "" || title === "0") return "—";
          return title.trim();
        };

        // Extract progressions from new API structure
        // Each path should include the root role as step 0, then progressions as steps 1, 2, 3
        if (
          verticalPath?.vertical_progressions &&
          verticalPath.vertical_progressions.length > 0 &&
          isValidRoleId(verticalPath.rootPostgresId)
        ) {
          const rootRole: CareerPathStep = {
            roleId: verticalPath.rootPostgresId || "you:start",
            title: finalRootRoleTitle,
          };
          const validProgressions = verticalPath.vertical_progressions
            .filter(
              (p) => isValidRoleId(p.roleId) && sanitizeTitle(p.title) !== "—",
            )
            .map((p) => ({
              roleId: p.roleId || "",
              title: sanitizeTitle(p.title),
            }));

          if (validProgressions.length > 0) {
            pathData.push({
              color: "green",
              steps: [rootRole, ...validProgressions],
            });
          }
        }

        if (
          lateralPath?.lateral_progressions &&
          lateralPath.lateral_progressions.length > 0 &&
          isValidRoleId(lateralPath.rootPostgresId)
        ) {
          const rootRole: CareerPathStep = {
            roleId: lateralPath.rootPostgresId || "you:start",
            title: finalRootRoleTitle,
          };
          const validProgressions = lateralPath.lateral_progressions
            .filter(
              (p) => isValidRoleId(p.roleId) && sanitizeTitle(p.title) !== "—",
            )
            .map((p) => ({
              roleId: p.roleId || "",
              title: sanitizeTitle(p.title),
            }));

          if (validProgressions.length > 0) {
            pathData.push({
              color: "blue",
              steps: [rootRole, ...validProgressions],
            });
          }
        }

        if (
          alternatePath?.alternate_progressions &&
          alternatePath.alternate_progressions.length > 0 &&
          isValidRoleId(alternatePath.rootPostgresId)
        ) {
          const rootRole: CareerPathStep = {
            roleId: alternatePath.rootPostgresId || "you:start",
            title: finalRootRoleTitle,
          };
          const validProgressions = alternatePath.alternate_progressions
            .filter(
              (p) => isValidRoleId(p.roleId) && sanitizeTitle(p.title) !== "—",
            )
            .map((p) => ({
              roleId: p.roleId || "",
              title: sanitizeTitle(p.title),
            }));

          if (validProgressions.length > 0) {
            pathData.push({
              color: "orange",
              steps: [rootRole, ...validProgressions],
            });
          }
        }

        console.log("[CareerMap] Processed pathData:", pathData);

        if (pathData.length > 0) {
          console.log(
            "[CareerMap] First step of first path:",
            pathData[0]?.steps[0],
          );
          const newState = buildZ0(pathData, currentTitle ?? undefined);
          console.log("[CareerMap] New state built:", newState);
          // Reset navigation to new initial state with API data
          nav.reset(newState);
          console.log("[CareerMap] Navigation reset with API data");
          setPathsLoaded(true);

          // Pre-populate metaCache with PARTIAL data from /paths skeleton (match%, years only).
          // Full detail data (salary, description, requirements, etc.) comes from /paths/roles later.
          const initialProgressionMeta: Record<string, ProgressionMeta> = {};
          const initialCache: Record<string, RoleMeta> = {};

          const allProgressions = [
            ...(careerPathData.vertical_progressions ?? []).map((p) => ({
              ...p,
              _type: "vertical" as const,
            })),
            ...(careerPathData.lateral_progressions ?? []).map((p) => ({
              ...p,
              _type: "lateral" as const,
            })),
            ...(careerPathData.alternate_progressions ?? []).map((p) => ({
              ...p,
              _type: "alternate" as const,
            })),
          ];

          for (const p of allProgressions) {
            if (!p.roleId) continue;

            // Store progression metadata for later /paths/roles calls
            initialProgressionMeta[p.roleId] = {
              job_ids: p.job_ids ?? [],
              transferable_skills: p.transferable_skills ?? null,
              match_percent:
                p.match_percent ?? p.roleProfile?.matchPercentage ?? 0,
              title: p.title,
            };

            // Pre-populate metaCache with PARTIAL data (match%, years, avgTime — NO extras)
            const skeleton = p.roleProfile;
            if (skeleton) {
              const firstYtt = skeleton.yearsToTransition?.[0];
              const estimatedYears = firstYtt?.estimatedYears ?? null;
              const avgYears = firstYtt?.avgYears ?? 0;
              initialCache[p.roleId] = {
                salaryAmount: "—",
                matchPercent: skeleton.matchPercentage ?? 0,
                certificate: "—",
                completedYears: 0,
                totalYears: estimatedYears ?? avgYears,
                avgTimeToNextRole:
                  avgYears > 0 ? formatTimeToRole(avgYears, false) : undefined,
                // NO extras — signals detail data not yet loaded
              };
            }
          }

          progressionMetaRef.current = {
            ...progressionMetaRef.current,
            ...initialProgressionMeta,
          };
          if (Object.keys(initialCache).length > 0) {
            setMetaCache((prev) => ({ ...prev, ...initialCache }));
            console.log(
              "[CareerMap] Pre-populated metaCache (partial) from /paths skeleton:",
              Object.keys(initialCache),
            );
          }
        } else {
          console.warn("[CareerMap] No valid paths loaded from API");
          // If no paths loaded, keep existing state (don't reset to empty)
          setPathsLoaded(true);
        }
      } catch (error) {
        if (cancelled) return;
        clearTimeout(timeoutId);
        console.warn("[CareerMap] Failed to load career paths:", error);
        // Error overlay is reserved for the 5-minute timeout path only.
        // An immediate API failure (e.g. 500) just shows the empty map instead.
        // Uncomment the line below to re-enable the overlay on fast failures:
        // setPathsError(true);
        setPathsLoaded(true);
      }
    }

    loadPaths();

    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
    };
    // Only re-run on mount and when user presses "Try again". Do NOT depend on currentTitle:
    // re-running when profile loads caused 3x duplicate /careerpathing/paths calls (mount + Strict Mode + currentTitle update).
    // currentTitle is still read inside loadPaths() for the label; paths data does not need re-fetch when title arrives.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadAttempt]);

  // UI state
  const [activeColor, setActiveColor] = useState<Color | null>(null);
  const [activeCard, setActiveCard] = useState<{
    layer: Layer;
    color: Color;
  } | null>(null);
  const [expanded, setExpanded] = useState<{
    jobId: string;
    color: Color;
    layer: Layer;
  } | null>(null);

  const [moving, setMoving] = useState<null | {
    color: Color;
    layer: Layer;
    pos: { x: number; y: number };
  }>(null);
  type PrevMoving = { x: number; y: number; color: Color };
  const [prevMoving, setPrevMoving] = useState<PrevMoving | null>(null);
  const [showEducation, setShowEducation] = useState(true);
  const [showPrevRole, setShowPrevRole] = useState(true);
  const [_showEduPrevLine, setShowEduPrevLine] = useState(true);
  const [morphLabel, setMorphLabel] = useState<string>(() => "Current Role");

  const [animating, setAnimating] = useState(false);
  const [animT, setAnimT] = useState(0);
  // dockExpanded state removed - we now always show max 4 nodes (current job + 3 colored)

  const [youGlowColor, setYouGlowColor] = useState<Color | null>(null);

  const [_poppingPos, _setPoppingPos] = useState<{
    x: number;
    y: number;
  } | null>(null);

  const [popping, _setPopping] = useState<{
    fromX: number;
    fromY: number;
    color: Color;
  } | null>(null);

  const [poppingIndex, setPoppingIndex] = useState<number | null>(null);
  const [hoveredDockIndex, setHoveredDockIndex] = useState<
    number | "gray" | null
  >(null);
  const [isDesktop, setIsDesktop] = useState(false);
  const [viewportHeight, setViewportHeight] = useState(() =>
    typeof window !== "undefined" ? window.innerHeight : 0,
  );
  const [viewportWidth, setViewportWidth] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth : 1440,
  );
  const [isSmallHeight, setIsSmallHeight] = useState(false);

  // Compare popup state
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [compareCurrentRole, setCompareCurrentRole] =
    useState<CompareRole | null>(null);
  const [compareSelectedRoles, setCompareSelectedRoles] = useState<
    CompareRole[]
  >([]);
  const [compareAvailableRoles, setCompareAvailableRoles] = useState<
    CompareRole[]
  >([]);

  // Z+1 availability per node: jobIds for which we know there are no Z+1 roles (Explore button disable + hint)
  const [noZPlus1RoleIds, setNoZPlus1RoleIds] = useState<Set<string>>(
    () => new Set(),
  );
  const [zPlus1CheckLoading, setZPlus1CheckLoading] = useState<Set<string>>(
    () => new Set(),
  );

  // Clear no-Z+1 cache when user navigates so state is not stale for the new level
  useEffect(() => {
    setNoZPlus1RoleIds(new Set());
  }, [nav.index]);

  // Detect screen size and viewport height
  useEffect(() => {
    const checkScreenSize = () => {
      setIsDesktop(window.innerWidth >= DESKTOP_BREAKPOINT);
      setViewportHeight(window.innerHeight);
      setViewportWidth(window.innerWidth);
      setIsSmallHeight(window.innerHeight < 1024);
    };
    checkScreenSize();
    window.addEventListener("resize", checkScreenSize);
    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);

  // Calculate node size based on viewport width (responsive for all screen sizes)
  // Scales up on large screens and down on small (640→40 … 1920→60, 2560→70, 3840→84)
  const getNodeSize = () => {
    const w = viewportWidth;
    if (w <= 640) return 40;
    if (w <= 768) return 40 + ((w - 640) * 4) / (768 - 640);
    if (w <= 1440) return 44 + ((w - 768) * 8) / (1440 - 768);
    if (w <= 1920) return 52 + ((w - 1440) * 8) / (1920 - 1440);
    if (w <= 2560) return 60 + ((w - 1920) * 10) / (2560 - 1920); // 60 -> 70
    if (w <= 3840) return 70 + ((w - 2560) * 14) / (3840 - 2560); // 70 -> 84
    return 84;
  };

  // Navbar left offset (matches nav-bar: 64px laptop, 80px desktop)
  const navbarLeft = isDesktop ? NAV_WIDTH_DESKTOP : NAV_WIDTH_LAPTOP;

  // Calculate SVG radius for ghost nodes based on viewport width and SVG scale
  const getSvgNodeRadius = () => {
    const targetPixelSize = getNodeSize();
    const scale = getScale();
    // Convert pixel size to SVG coordinate radius
    // radius = (diameter / 2) / scale
    return targetPixelSize / 2 / scale;
  };

  // SVG text font size (responsive: scales with viewport for all breakpoints)
  const getSvgFontSize = () => {
    const w = viewportWidth;
    if (w <= 640) return 8;
    if (w <= 768) return 8 + ((w - 640) * 1) / (768 - 640);
    if (w <= 1024) return 9 + ((w - 768) * 1) / (1024 - 768);
    if (w <= 1440) return 10 + ((w - 1024) * 2) / (1440 - 1024);
    if (w <= 1920) return 12 + ((w - 1440) * 2) / (1920 - 1440);
    if (w <= 2560) return 14 + ((w - 1920) * 2) / (2560 - 1920); // 14 -> 16
    if (w <= 3840) return 16 + ((w - 2560) * 2) / (3840 - 2560); // 16 -> 18
    return 18;
  };

  // Role label font size (scales with viewport; used for HTML overlays below nodes)
  const getRoleLabelFontSizePx = () => {
    const w = viewportWidth;
    if (w <= 640) return 9;
    if (w <= 768) return 9 + ((w - 640) * 0.5) / (768 - 640);
    if (w <= 1024) return 9.5 + ((w - 768) * 0.5) / (1024 - 768);
    if (w <= 1440) return 10 + ((w - 1024) * 2) / (1440 - 1024);
    if (w <= 1920) return 12; // design baseline
    if (w <= 2560) return 12 + ((w - 1920) * 2) / (2560 - 1920); // 12 -> 14
    if (w <= 3840) return 14 + ((w - 2560) * 2) / (3840 - 2560); // 14 -> 16
    return 16;
  };

  // Map container translateX: reduce on small screens so content stays in view and doesn't overlap
  const getMapTranslateX = () => {
    const w = viewportWidth;
    if (w <= 640) return 0;
    if (w <= 768) return (w - 640) * (-50 / (768 - 640));
    if (w <= 1024) return -50 + (w - 768) * (-75 / (1024 - 768));
    if (w <= 1440) return -125 + (w - 1024) * (-85 / (1440 - 1024));
    return -210;
  };

  // YOU node (white circle): 8.333% of viewport width so it stays responsive when screen is shrunk (e.g. 120px diameter at 1440)
  const YOU_CIRCLE_PERCENT = 0.08333; // 8.333%
  const getYouPixelRadius = () => {
    const radius = (viewportWidth * YOU_CIRCLE_PERCENT) / 2;
    return Math.max(32, Math.min(72, radius));
  };
  // SVG radius: viewBox-based so the circle is always 8.333% of the SVG width and scales with the map on resize
  const VIEWBOX_WIDTH = 1000;
  const getYouSvgRadius = () => (VIEWBOX_WIDTH * YOU_CIRCLE_PERCENT) / 2;

  // Profile picture: 7.777% at 1440, centered on white circle, with fixed pixel gap from circle edge
  const PROFILE_GAP_PX = 4; // fixed space between white circle and profile picture
  const getProfileImagePixelRadius = () =>
    Math.max(24, getYouPixelRadius() - PROFILE_GAP_PX);

  const _atStart = nav.index === 0;
  const currentSnap = nav.current;
  const prevSnap = nav.index > 0 ? nav.history[nav.index - 1] : null;

  // const [showCurrentRoleText, setShowCurrentRoleText] = useState(true);

  const boxTitle = currentSnap?.exploredTitle ?? null;
  const boxColor = (currentSnap?.activeColor as Color | null) ?? null;
  const _prevTitleForLeftNode =
    nav.index > 0 && prevSnap
      ? (prevSnap.youTitle ?? staticCurrentTitle)
      : null;

  // Keep activeColor in sync with snapshot (for Back)
  useEffect(() => {
    setActiveColor(nav.current?.activeColor ?? null);
  }, [nav.index]); // eslint-disable-line react-hooks/exhaustive-deps

  // Easing & animations
  const ease = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * t);

  const animateAlongPath = (
    color: Color,
    layer: Layer,
    direction: "forward" | "back",
  ) => {
    return new Promise<void>((resolve) => {
      setActiveColor((prev) => prev ?? color);
      setShowEducation(false);
      setShowPrevRole(false);
      setShowEduPrevLine(false);
      setAnimating(true);
      setAnimT(0);

      const d = overlayPath(color, layer);
      const temp = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "path",
      );
      temp.setAttribute("d", d);
      const total = temp.getTotalLength();

      const startLen = direction === "forward" ? 0 : total;
      const endLen = direction === "forward" ? total : 0;

      const startPt = temp.getPointAtLength(startLen);
      setMoving({ color, layer, pos: { x: startPt.x, y: startPt.y } });

      // Calculate duration based on path length for consistent speed
      const pixelsPerSecond = 300;
      const calculatedDuration = (total / pixelsPerSecond) * 1000;

      // Set minimum duration to prevent first layer from being too fast
      const minDuration = 1500; // 1.5 seconds minimum
      const duration = Math.max(calculatedDuration, minDuration);

      const t0 = Date.now();

      const tick = () => {
        const raw = Math.min(1, (Date.now() - t0) / duration);
        setAnimT(raw);
        const len = startLen + (endLen - startLen) * raw;
        const pt = temp.getPointAtLength(len);
        setMoving((m) => (m ? { ...m, pos: { x: pt.x, y: pt.y } } : m));
        if (raw < 1) requestAnimationFrame(tick);
        else {
          setAnimating(false);
          setActiveCard(null);
          setTimeout(() => {
            setMoving(null);
            resolve();
          }, 120);
        }
      };
      requestAnimationFrame(tick);
    });
  };

  const goToJobMatches = (roleId: string) => {
    const qs = new URLSearchParams({ role_id: roleId }).toString();
    router.push(`${NAV_ROUTES.matches}?${qs}`);
  };

  // Map pathway (lane) color to compare card color: vertical=green, lateral=blue, alternate=yellow
  const pathwayToCompareColor: Record<Color, "green" | "yellow" | "blue"> = {
    green: "green",
    blue: "blue",
    orange: "yellow",
  };

  // Open compare popup with role data
  const openComparePopup = async (
    job: Job,
    roleData: RoleData,
    pathwayColor: Color,
  ) => {
    // Get skills data for the job
    const skillsData = metaCache[job.jobId]?.extras?.keySkillsMatch ?? [];

    // Prepare current role (the user's current position) - use static profile title
    const currentRoleTitle = staticCurrentTitle;
    const currentRoleId = nav.current?.youJobId;

    // Try to get current role data from cache or fetch it
    let currentRoleMeta: RoleMeta | undefined;
    if (currentRoleId && currentRoleId !== "you:start") {
      currentRoleMeta = metaCache[currentRoleId];
    }

    const currentRole: CompareRole = {
      roleTitle: currentRoleTitle,
      salary: currentRoleMeta?.salaryAmount
        ? `${currentRoleMeta.salaryAmount}K`
        : "—",
      color: "gray",
      requirements: currentRoleMeta?.extras?.requirements ?? [],
      education: currentRoleMeta?.extras?.education?.map((e) => e.text) ?? [],
      certifications:
        currentRoleMeta?.extras?.certifications?.map((c) => c.text) ?? [],
      keySkills:
        currentRoleMeta?.extras?.keySkillsMatch?.map((s) => s.label) ?? [],
    };

    // Requirements are already in { text, matched }[] format
    const requirementsWithMatch = roleData.requirements ?? [];

    // Convert keySkills from { label, matched }[] to string[]
    const keySkillsArray = skillsData.map((skill) => skill.label);

    // Convert education from { text, matched }[] to string[]
    const educationArray = roleData.education?.map((edu) => edu.text) ?? [];

    // Convert certifications from { text, matched }[] to string[]
    const certificationsArray =
      roleData.certifications?.map((cert) => cert.text) ?? [];

    // Prepare the clicked role as compare role (color from pathway: vertical/lateral/alternate)
    const clickedRole: CompareRole = {
      id: job.jobId,
      roleTitle: roleData.roleTitle,
      salary:
        roleData.salaryAmount === "—" ||
        !roleData.salaryAmount ||
        roleData.salaryAmount === "0"
          ? "—"
          : `${roleData.salaryAmount}K`,
      timeToRole:
        roleData.totalYears != null && roleData.totalYears > 0
          ? formatTimeToRole(roleData.totalYears, false)
          : "—",
      color: pathwayToCompareColor[pathwayColor],
      requirements: requirementsWithMatch,
      education: educationArray,
      certifications: certificationsArray,
      keySkills: keySkillsArray,
    };

    // Prepare available roles for comparison (from all lanes), each with pathway-based color
    const availableRoles: CompareRole[] = [];
    const allLanes: Color[] = ["green", "blue", "orange"];

    for (const laneColor of allLanes) {
      const lane = nav.current?.lanes[laneColor];
      if (lane) {
        for (const otherJob of lane.visible) {
          // Skip the currently selected job
          if (otherJob.jobId !== job.jobId) {
            const meta = metaCache[otherJob.jobId];
            availableRoles.push({
              id: otherJob.jobId,
              roleTitle: otherJob.title,
              salary:
                meta?.salaryAmount &&
                meta.salaryAmount !== "0" &&
                meta.salaryAmount !== "—"
                  ? `${meta.salaryAmount}K`
                  : "—",
              timeToRole:
                meta?.totalYears != null && meta.totalYears > 0
                  ? formatTimeToRole(meta.totalYears, false)
                  : "—",
              color: pathwayToCompareColor[laneColor],
            });
          }
          // Stop once we have 3 roles
          if (availableRoles.length >= 3) break;
        }
      }
      if (availableRoles.length >= 3) break;
    }

    setCompareCurrentRole(currentRole);
    // Set the clicked role as the initial selected role
    setCompareSelectedRoles([clickedRole]);
    setCompareAvailableRoles(availableRoles);
    setIsCompareOpen(true);
  };

  const animatePrevToDock = (
    laneColor: Color | null,
    exploreDuration: number,
  ) => {
    if (laneColor === null) return;
    const from = { x: YOU.x, y: YOU.y };
    const to = { x: DOCK.firstSlot.x, y: DOCK.firstSlot.y };
    const duration = exploreDuration;
    const t0 = Date.now();
    setPrevMoving({ ...from, color: laneColor });

    const tick = () => {
      const raw = Math.min(1, (Date.now() - t0) / duration);
      const t = 0.5 - 0.5 * Math.cos(Math.PI * raw);
      // Stop at 90% to avoid complete overlap
      const adjustedT = t * 0.9;
      const x = from.x + (to.x - from.x) * adjustedT;
      const y = from.y + (to.y - from.y) * adjustedT;
      setPrevMoving((p) => (p ? { ...p, x, y } : p));
      if (raw < 1) requestAnimationFrame(tick);
      else setTimeout(() => setPrevMoving(null), 60);
    };
    requestAnimationFrame(tick);
  };

  const animateDockChipBack = (
    fromX: number,
    fromY: number,
    chipColor: Color,
    duration: number,
  ) => {
    return new Promise<void>((resolve) => {
      setPrevMoving({ x: fromX, y: fromY, color: chipColor });

      const t0 = Date.now();
      const tick = () => {
        const raw = Math.min(1, (Date.now() - t0) / duration);
        const t = 0.5 - 0.5 * Math.cos(Math.PI * raw);

        // Move 90% of the way to avoid full overlap
        const adjustedT = t * 0.9;
        const x = fromX + (YOU.x - fromX) * adjustedT;
        const y = fromY + (YOU.y - fromY) * adjustedT;

        setPrevMoving({ x, y, color: chipColor });

        if (raw < 1) {
          requestAnimationFrame(tick);
        } else {
          setPrevMoving(null);
          resolve();
        }
      };

      requestAnimationFrame(tick);
    });
  };

  // Z+1 jobs are loaded from API in handleExplore (getCareerPath × 3, merged).
  // This fallback is used only when the API call fails; returning [] lets computeZPlus1
  // shift existing lane nodes so they stay visible instead of disappearing.
  function getJobs(
    _seed: string,
    _color: Color,
    _need: number,
    _exclude: Set<string>,
  ): Job[] {
    return [];
  }

  const _animatePopFromDock = (fromIndex: number, _targetIndex: number) => {
    return new Promise<void>((resolve) => {
      // Get the state we're popping from to know which path was taken
      const stateAtFrom = nav.history[fromIndex];
      const exploredColor = stateAtFrom?.activeColor;
      const exploredLayer = stateAtFrom?.activeLayer;

      if (!exploredColor || !exploredLayer) {
        resolve();
        return;
      }

      // Set up the reverse animation
      setAnimating(true);
      setActiveColor(exploredColor); // Keep the path glowing

      // Create the path
      const d = overlayPath(exploredColor, exploredLayer);
      const temp = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "path",
      );
      temp.setAttribute("d", d);
      const total = temp.getTotalLength();

      // Start from YOU position (end of path) and go backwards
      const duration = 1500;
      const t0 = Date.now();

      // Create reverse-moving token
      setMoving({
        color: exploredColor,
        layer: exploredLayer,
        pos: { x: YOU.x, y: YOU.y },
      });

      const tick = () => {
        const raw = Math.min(1, (Date.now() - t0) / duration);
        const t = 0.5 - 0.5 * Math.cos(Math.PI * raw); // Same easing

        // Animate from 0 (YOU) to total (end node) - REVERSE direction
        const len = total * t;
        const pt = temp.getPointAtLength(len);

        setMoving((prev) =>
          prev ? { ...prev, pos: { x: pt.x, y: pt.y } } : null,
        );

        if (raw < 1) {
          requestAnimationFrame(tick);
        } else {
          setMoving(null);
          setAnimating(false);
          resolve();
        }
      };

      requestAnimationFrame(tick);
    });
  };

  function computeZPlus1(clickedColor: Color, clickedLayer: Layer): ZState {
    const cur = nav.current!;
    const cIdx = idxForLayer(clickedLayer);
    const clickedJob = cur.lanes[clickedColor].visible[cIdx];

    if (!clickedJob) return { ...cur };

    // Keep youTitle as user's actual current job (static); path/destination use exploredTitle + lane titles from backend
    const next: ZState = {
      ...cur,
      id: "",
      z: 0,
      youJobId: clickedJob.jobId,
      youTitle: staticCurrentTitle,
      activeColor: clickedColor,
      activeLayer: clickedLayer,
      exploredTitle: clickedJob.title,
      parked: [clickedJob, ...cur.parked].slice(0, 3) as Job[],
      lanes: {
        green: { color: "green", visible: [...cur.lanes.green.visible] },
        blue: { color: "blue", visible: [...cur.lanes.blue.visible] },
        orange: { color: "orange", visible: [...cur.lanes.orange.visible] },
      },
    };

    const lane = next.lanes[clickedColor];
    const [first, second, third] = cur.lanes[clickedColor].visible;

    const exclude = new Set<string>(
      [next.youJobId, first?.jobId, second?.jobId, third?.jobId].filter(
        Boolean,
      ) as string[],
    );

    if (clickedLayer === "first") {
      const newThird = getJobs(next.youJobId, clickedColor, 1, exclude)[0];
      if (!newThird || !second || !third) return next;
      lane.visible = [
        { ...second, layer: "first" },
        { ...third, layer: "second" },
        { ...newThird, layer: "third" },
      ];
    } else if (clickedLayer === "second") {
      const [n2, n3] = getJobs(next.youJobId, clickedColor, 2, exclude);
      if (!n2 || !n3 || !third) return next;
      lane.visible = [
        { ...third, layer: "first" },
        { ...n2, layer: "second" },
        { ...n3, layer: "third" },
      ];
    } else {
      const [n1, n2, n3] = getJobs(next.youJobId, clickedColor, 3, exclude);
      if (!n1 || !n2 || !n3) return next;
      lane.visible = [
        { ...n1, layer: "first" },
        { ...n2, layer: "second" },
        { ...n3, layer: "third" },
      ];
    }
    return next;
  }

  const handleExplore = async (color: Color, layer: Layer) => {
    // TEMPORARILY DISABLED: Explore button and backend calls disabled. Uncomment the block below to re-enable.
    return;

    setExpanded(null);
    setActiveCard(null);

    const current = nav.current!;
    const cIdx = idxForLayer(layer);
    const clickedJob = current.lanes[color].visible[cIdx];

    if (!clickedJob) {
      console.error("[CareerMap] No job found for explore action");
      return;
    }

    const nextZState = current.z + 1;
    const careerPathData: CareerPathResponse | null = null;
    const hasAnyProgressions = false;

    try {
      // --- BACKEND CALLS (commented out): 3× GET /careerpathing/paths ---
      // Logic: Fetch Z+1 (next level) career path for vertical, lateral, and alternate progression types
      // in parallel. Backend returns one progression type per request; we merge the three responses
      // into a single careerPathData. If any progression has roles we run the explore animation and
      // push the new state; otherwise we return early.
      /*
      console.log(
        `[CareerMap] Fetching Z+${nextZState} data for role:`,
        clickedJob.jobId,
      );

      const [verticalRes, lateralRes, alternateRes] = await Promise.all([
        getCareerPath(
          "vertical",
          "role_card",
          clickedJob.jobId,
          nextZState,
          undefined,
        ),
        getCareerPath(
          "lateral",
          "role_card",
          clickedJob.jobId,
          nextZState,
          undefined,
        ),
        getCareerPath(
          "alternate",
          "role_card",
          clickedJob.jobId,
          nextZState,
          undefined,
        ),
      ]);

      careerPathData = {
        ...verticalRes,
        vertical_progressions: verticalRes.vertical_progressions ?? [],
        lateral_progressions: lateralRes.lateral_progressions ?? [],
        alternate_progressions: alternateRes.alternate_progressions ?? [],
      };

      console.log(
        `[CareerMap] Z+${nextZState} API Response (merged):`,
        careerPathData,
      );

      hasAnyProgressions =
        (careerPathData.vertical_progressions?.length ?? 0) > 0 ||
        (careerPathData.lateral_progressions?.length ?? 0) > 0 ||
        (careerPathData.alternate_progressions?.length ?? 0) > 0;

      if (!hasAnyProgressions) {
        return;
      }
      */
    } catch (error) {
      console.error("[CareerMap] Failed to fetch Z+1 data:", error);
      // Fallback: animate then push with computeZPlus1 so user is not stuck
      const titleToMorph =
        current.exploredTitle ?? current.youTitle ?? staticCurrentTitle;
      const [line1, line2] = twoLine(titleToMorph);
      setMorphLabel(line2 ? `${line1}\n${line2}` : line1 || "");
      const d = overlayPath(color, layer);
      const temp = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "path",
      );
      temp.setAttribute("d", d);
      const pathLength = temp.getTotalLength();
      const pixelsPerSecond = 300;
      const calculatedDuration = (pathLength / pixelsPerSecond) * 1000;
      const minDuration = 1500;
      const exploreDuration = Math.max(calculatedDuration, minDuration);
      const explorePromise = animateAlongPath(color, layer, "back");
      const activeColorSnapshot = current.activeColor;
      if (nav.index > 0 && activeColorSnapshot) {
        animatePrevToDock(activeColorSnapshot, exploreDuration);
      }
      await explorePromise;
      setYouGlowColor(color);
      const next = computeZPlus1(color, layer);
      nav.push(next);
      return;
    }

    // hasAnyProgressions is true; run animation then push
    const titleToMorph =
      current.exploredTitle ?? current.youTitle ?? staticCurrentTitle;
    const [line1, line2] = twoLine(titleToMorph);
    const morphText = line2 ? `${line1}\n${line2}` : line1;
    setMorphLabel(morphText || "");

    const d = overlayPath(color, layer);
    const temp = document.createElementNS("http://www.w3.org/2000/svg", "path");
    temp.setAttribute("d", d);
    const pathLength = temp.getTotalLength();
    const pixelsPerSecond = 300;
    const calculatedDuration = (pathLength / pixelsPerSecond) * 1000;
    const minDuration = 1500;
    const exploreDuration = Math.max(calculatedDuration, minDuration);

    const explorePromise = animateAlongPath(color, layer, "back");
    const activeColorSnapshot = current.activeColor;
    if (nav.index > 0 && activeColorSnapshot) {
      animatePrevToDock(activeColorSnapshot, exploreDuration);
    }
    await explorePromise;

    setYouGlowColor(color);

    const next = computeZPlus1FromAPI(
      careerPathData!,
      clickedJob as Job,
      color,
      layer,
      nextZState,
      current,
    );
    nav.push(next);
  };

  const checkZPlus1ForNode = useCallback(
    async (jobId: string) => {
      if (noZPlus1RoleIds.has(jobId)) return;
      if (zPlus1CheckLoading.has(jobId)) return;
      const nextZState = (nav.current?.z ?? 0) + 1;
      setZPlus1CheckLoading((prev) => new Set(prev).add(jobId));
      try {
        const [verticalRes, lateralRes, alternateRes] = await Promise.all([
          getCareerPath("vertical", "role_card", jobId, nextZState, undefined),
          getCareerPath("lateral", "role_card", jobId, nextZState, undefined),
          getCareerPath("alternate", "role_card", jobId, nextZState, undefined),
        ]);
        const merged = {
          vertical_progressions: verticalRes.vertical_progressions ?? [],
          lateral_progressions: lateralRes.lateral_progressions ?? [],
          alternate_progressions: alternateRes.alternate_progressions ?? [],
        };
        const hasAnyProgressions =
          (merged.vertical_progressions?.length ?? 0) > 0 ||
          (merged.lateral_progressions?.length ?? 0) > 0 ||
          (merged.alternate_progressions?.length ?? 0) > 0;
        if (!hasAnyProgressions) {
          setNoZPlus1RoleIds((prev) => new Set(prev).add(jobId));
        }
      } catch {
        // On API error leave button enabled and no hint; user can still try Explore and see modal on click
      } finally {
        setZPlus1CheckLoading((prev) => {
          const s = new Set(prev);
          s.delete(jobId);
          return s;
        });
      }
    },
    [noZPlus1RoleIds, zPlus1CheckLoading],
  );

  const handlePromptAction = async (action: PromptAction) => {
    if (!action) return;

    // Map prompt action to color
    const colorMap: Record<Exclude<PromptAction, null>, Color> = {
      vertical: "green",
      lateral: "blue",
      alternate: "orange",
    };

    const color = colorMap[action];

    // Check if the first node exists for this color
    const firstNode = nav.current?.lanes[color].visible[0];
    if (!firstNode) {
      // Node doesn't exist, do nothing (graceful handling)
      return;
    }

    // Highlight the path before exploration animation begins
    setActiveColor(color);
    setYouGlowColor(color);

    // Trigger exploration of the first node
    await handleExplore(color, "first");
  };

  const animateReverseExplore = (
    color: Color,
    layer: Layer,
    duration: number,
  ) => {
    return new Promise<void>((resolve) => {
      // Keep the path glowing
      setActiveColor(color);
      setAnimating(true);

      // Get the path
      const d = overlayPath(color, layer);
      const temp = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "path",
      );
      temp.setAttribute("d", d);
      const total = temp.getTotalLength();

      // Start at YOU (length 0), animate to end node (length total)
      // This is FORWARD along the path (reverse of explore which went backward)
      setMoving({
        color,
        layer,
        pos: { x: YOU.x, y: YOU.y },
      });

      const t0 = Date.now();

      const tick = () => {
        const raw = Math.min(1, (Date.now() - t0) / duration);
        const t = 0.5 - 0.5 * Math.cos(Math.PI * raw); // Same easing

        // Animate from 0 (YOU) to total (end node)
        const len = total * t;
        const pt = temp.getPointAtLength(len);

        setMoving((prev) =>
          prev ? { ...prev, pos: { x: pt.x, y: pt.y } } : null,
        );

        if (raw < 1) {
          requestAnimationFrame(tick);
        } else {
          setMoving(null);
          setAnimating(false);
          resolve();
        }
      };

      requestAnimationFrame(tick);
    });
  };

  const handleBackSteps = async (steps = 1) => {
    const targetIndex = Math.max(0, nav.index - steps);

    // SPECIAL CASE: Going back to Z0
    if (targetIndex === 0) {
      // Restore Z0 state without animation
      setShowEducation(true);
      setShowPrevRole(true);
      setShowEduPrevLine(true);
      setActiveColor(null);
      setYouGlowColor(null);
      setActiveCard(null);
      setExpanded(null);
      nav.jumpTo(0, { prune: true });
      return;
    }

    // Get the state we're going back to
    const targetState = nav.history[targetIndex];
    const exploredColor = targetState?.activeColor;
    const exploredLayer = targetState?.activeLayer;

    if (!exploredColor || !exploredLayer) {
      nav.jumpTo(targetIndex, { prune: true });
      return;
    }

    // SET THE GLOW COLOR IMMEDIATELY
    setYouGlowColor(exploredColor);
    setActiveColor(exploredColor);

    // PRUNE THE HISTORY IMMEDIATELY (before capturing positions)
    nav.jumpTo(targetIndex, { prune: true });

    // NOW capture the dock chip position AFTER pruning
    // Use same logic as dock rendering: current job + max 3 colored nodes with 36px gap when at max
    const all = getDockTokens(nav.history, targetIndex);
    const grayToken = all.find((t) => t.kind === "gray");
    const coloredTokens = all
      .filter((t) => t.kind === "colored")
      .sort((a, b) => a.index - b.index);

    const hasMaxColoredNodes = coloredTokens.length === MAX_COLORED_DOCK_NODES;
    // Convert screen pixels to SVG coordinates
    const scale = getScale();
    const dx = getDockDxPixels(viewportWidth) / scale;
    const nodeSize = getNodeSize();
    const nodeRadius = nodeSize / 2;

    // Calculate responsive first slot position (same as dock rendering)
    const gapPixels = getDockGapPixels(viewportWidth);
    const youAvatarRadius = getYouSvgRadius();
    const youAvatarLeftEdge = YOU.x - youAvatarRadius;
    const firstSlotX =
      youAvatarLeftEdge - gapPixels / scale - nodeRadius / scale;
    const firstPos = { x: firstSlotX, y: DOCK.firstSlot.y };

    let coloredStartX: number;

    if (hasMaxColoredNodes && grayToken) {
      coloredStartX = firstPos.x - (coloredTokens.length - 1) * dx;
    } else {
      const totalTokens = (grayToken ? 1 : 0) + coloredTokens.length;
      const leftmostX = firstPos.x - (totalTokens - 1) * dx;
      coloredStartX = grayToken ? leftmostX + dx : leftmostX;
    }

    // The clicked chip is the rightmost colored chip after pruning
    const chipVisualIndex = coloredTokens.length - 1;

    let chipX = firstPos.x;
    const chipY = firstPos.y;

    if (chipVisualIndex !== -1) {
      chipX = coloredStartX + chipVisualIndex * dx;
    }

    // Hide cards
    setActiveCard(null);
    setExpanded(null);
    setPoppingIndex(targetIndex);

    // Animate REVERSE
    const duration = 1500;

    await Promise.all([
      animateReverseExplore(exploredColor, exploredLayer, duration),
      animateDockChipBack(chipX, chipY, exploredColor, duration),
    ]);

    setPoppingIndex(null);

    // Update UI state
    const atStartSnap = targetIndex === 0;
    setShowEducation(atStartSnap);
    setShowPrevRole(atStartSnap);
    setShowEduPrevLine(atStartSnap);

    // Clear the glow override
    setYouGlowColor(null);
  };

  const PoppingOverlay = () => {
    if (!popping) return null;

    const { left, top } = toClient(popping.fromX, popping.fromY);
    const nodeSize = getNodeSize();
    const half = nodeSize / 2;

    return (
      <div
        style={{
          position: "absolute",
          left: left - half,
          top: top - half,
          width: nodeSize,
          height: nodeSize,
          zIndex: 60,
          pointerEvents: "none",
        }}
      >
        <div className="w-full h-full flex items-center justify-center">
          <Button
            variant={BRAND[popping.color].btn.normal}
            style={{
              width: `${nodeSize}px`,
              height: `${nodeSize}px`,
              minWidth: `${nodeSize}px`,
              minHeight: `${nodeSize}px`,
              maxWidth: `${nodeSize}px`,
              maxHeight: `${nodeSize}px`,
            }}
            className="rounded-full pointer-events-none !w-auto !h-auto"
          />
        </div>
      </div>
    );
  };

  // const resetMap = () => {
  //   // still available for internal use, not rendered as a button
  //   nav.toStart();
  //   setMoving(null);
  //   setActiveColor(null);
  //   setActiveCard(null);
  //   setExpanded(null);
  //   setShowEducation(true);
  //   setShowPrevRole(true);
  //   setShowEduPrevLine(true);
  //   setAnimating(false);
  //   setAnimT(0);
  //   setDockExpanded(true);
  // };

  // Hide nodes behind moving token on same lane
  const nodeOpacity = (layer: Layer, color: Color) => {
    if (!moving) return 1;
    if (color !== moving.color) return 1;
    const curIdx = LAYER_IDX[layer];
    const movingIdx = LAYER_IDX[moving.layer];
    return curIdx < movingIdx ? 0 : 1;
  };

  /* Meta fetching */
  function numericId(jobId: string): string | null {
    if (/^\d{4,}$/.test(jobId)) return jobId;
    const m = jobId.match(/\d{4,}/);
    return m ? m[0] : null;
  }
  const [metaCache, setMetaCache] = useState<Record<string, RoleMeta>>({});

  // Store per-role metadata from /paths that /paths/roles needs
  type ProgressionMeta = {
    job_ids: string[];
    transferable_skills: string | null;
    match_percent: number;
    title: string;
  };
  const progressionMetaRef = useRef<Record<string, ProgressionMeta>>({});

  // Request deduplication: prevents duplicate /paths/roles calls for the same role
  const pendingRequestsRef = useRef<Map<string, Promise<RoleMeta>>>(new Map());

  async function ensureSkills(
    job: Job,
    progressionType: string = "vertical",
    zState?: number,
  ): Promise<{ label: string; matched: boolean }[]> {
    // Validate jobId before making API call
    if (!job.jobId || job.jobId === "010" || job.jobId.trim() === "") {
      console.warn(
        "[CareerMap] Invalid jobId, skipping ensureSkills:",
        job.jobId,
      );
      return [];
    }

    const cached = metaCache[job.jobId]?.extras?.keySkillsMatch;
    if (cached) return cached;

    // Use fetchRoleMeta which handles dedup and populates metaCache with full data including keySkills
    const meta = await fetchRoleMeta(job, true, progressionType, zState);
    return meta?.extras?.keySkillsMatch ?? [];
  }

  async function fetchRoleMeta(
    job: Job,
    expanded: boolean = false,
    progressionType: string = "vertical",
    zState?: number,
  ): Promise<RoleMeta> {
    // Validate jobId before making API call
    if (!job.jobId || job.jobId === "010" || job.jobId.trim() === "") {
      console.warn(
        "[CareerMap] Invalid jobId, skipping getRoleDetails:",
        job.jobId,
      );
      return {
        salaryAmount: "0",
        matchPercent: 0,
        certificate: "—",
        completedYears: 0,
        totalYears: 0,
      };
    }

    // Deduplication: if there's already an in-flight request for this role, return it
    const pendingKey = job.jobId;
    const existing = pendingRequestsRef.current.get(pendingKey);
    if (existing) return existing;

    const promise = (async (): Promise<RoleMeta> => {
      try {
        // Backend expects 039 for this role; never send 003
        const roleIdForApi = job.jobId === "003" ? "039" : job.jobId;

        // Look up progression metadata for new /paths/roles params
        const pMeta = progressionMetaRef.current[job.jobId];

        const res = await getRoleDetails(
          roleIdForApi, // source_postgres_id
          roleIdForApi, // expanded_role_id (same as source)
          progressionType,
          expanded,
          undefined, // simulated_role_ids (can be added later if needed)
          zState, // z_state from current navigation state
          expanded, // dropdown_bool (set to expanded to get dropdown data when expanded)
          // New params from /paths response
          pMeta?.job_ids,
          pMeta?.title,
          pMeta?.match_percent,
          pMeta?.transferable_skills,
        );

        if (!res) {
          return {
            salaryAmount: "0",
            matchPercent: 0,
            certificate: "—",
            completedYears: 0,
            totalYears: 0,
          };
        }

        // Delegate all conversion/sanitization to the shared pure helper
        const fullMeta = roleProfileToMeta(
          res as ExpandedRoleDataResponse,
          expanded,
        );

        // Merge inside functional updater to avoid stale closure on metaCache.
        // Preserve existing extras if this fetch was non-expanded (don't erase full data).
        let merged: RoleMeta = fullMeta;
        setMetaCache((m) => {
          const existing = m[job.jobId];
          merged = {
            ...existing, // start from existing cache (preserves extras, etc.)
            ...fullMeta, // overlay new data
            // Preserve extras from a previous expanded fetch if this was a non-expanded fetch
            extras: fullMeta.extras || existing?.extras,
            // Preserve fields from skeleton if API returned 0/null
            matchPercent: fullMeta.matchPercent || existing?.matchPercent || 0,
            totalYears: fullMeta.totalYears || existing?.totalYears || 0,
            avgTimeToNextRole:
              fullMeta.extras?.avgTimeToNextRole &&
              fullMeta.extras.avgTimeToNextRole !== "—"
                ? fullMeta.extras.avgTimeToNextRole
                : existing?.avgTimeToNextRole,
          };
          return { ...m, [job.jobId]: merged };
        });
        return merged;
      } catch {
        return {
          salaryAmount: "0",
          matchPercent: 0,
          certificate: "—",
          completedYears: 0,
          totalYears: 0,
        };
      } finally {
        // Remove from pending on completion (success or error) — allows retry on next click
        pendingRequestsRef.current.delete(pendingKey);
      }
    })();

    pendingRequestsRef.current.set(pendingKey, promise);
    return promise;
  }

  async function ensureMeta(
    job: Job,
    expanded: boolean = false,
    progressionType: string = "vertical",
    zState?: number,
  ): Promise<RoleMeta> {
    const cached = metaCache[job.jobId];
    // Small card: any cached entry is sufficient (partial data from /paths is fine)
    if (cached && !expanded) return cached;
    // Expanded card: only trust cache if full data (extras) has been loaded
    if (cached && expanded && cached.extras) return cached;
    // Fallback: fetch from /paths/roles (dedup handled inside fetchRoleMeta)
    return await fetchRoleMeta(job, expanded, progressionType, zState);
  }

  // prefetch green/first
  useEffect(() => {
    const j = nav.current?.lanes.green.visible[0];
    if (j) {
      ensureMeta(j).catch(() => {});
      ensureSkills(j, "vertical", nav.current?.z).catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function currentJob(layer: Layer, color: Color): Job | null {
    return nav.current?.lanes[color]?.visible[idxForLayer(layer)] ?? null;
  }

  const openFirst = (color: Color) => {
    const j = currentJob("first", color);
    if (!j) return;
    setActiveColor(color);
    setActiveCard({ layer: "first", color });
    // Fetch full data (expanded=true) if not already cached
    if (!metaCache[j.jobId]?.extras) {
      const pt =
        color === "green"
          ? "vertical"
          : color === "blue"
            ? "lateral"
            : "alternate";
      fetchRoleMeta(j, true, pt).catch(() => {});
    }
  };

  const openSecond = (color: Color) => {
    const j = currentJob("second", color);
    if (!j) return;
    setActiveCard({ layer: "second", color });
    // Fetch full data (expanded=true) if not already cached
    if (!metaCache[j.jobId]?.extras) {
      const pt =
        color === "green"
          ? "vertical"
          : color === "blue"
            ? "lateral"
            : "alternate";
      fetchRoleMeta(j, true, pt).catch(() => {});
    }
  };

  const openThird = (color?: Color) => {
    const c = color ?? (activeColor || "green");
    const j = currentJob("third", c);
    if (!j) return;
    const pt =
      c === "green" ? "vertical" : c === "blue" ? "lateral" : "alternate";
    setActiveCard({ layer: "third", color: c });
    // Fetch full data (expanded=true) if not already cached
    if (!metaCache[j.jobId]?.extras) {
      fetchRoleMeta(j, true, pt, nav.current?.z).catch(() => {});
    }
  };

  // Derive expanded card display data reactively from metaCache
  const expandedData: RoleData | null = useMemo(() => {
    if (!expanded) return null;
    const m = metaCache[expanded.jobId];
    const j = currentJob(expanded.layer, expanded.color);
    if (!j) return null;

    // Build career progression from dropdownRoles + nav history
    const idx = nav.index ?? 0;
    const dr = m?.extras?.dropdownRoles;
    const buildPath = (): CareerProgressionStep[] => {
      const steps: CareerProgressionStep[] = [
        {
          roleTitle: staticCurrentTitle,
          isCurrent: true,
          timeToNext:
            dr?.[0]?.yearsOfExperience != null && dr[0].yearsOfExperience > 0
              ? formatTimeToRole(dr[0].yearsOfExperience, false)
              : undefined,
        },
      ];
      if (idx >= 1) {
        steps.push({
          roleTitle:
            dr?.[0]?.roleTitles?.[0] ??
            nav.history[1]?.exploredTitle ??
            nav.history[1]?.youTitle ??
            "—",
          isCompleted: false,
          timeToNext:
            idx >= 2 &&
            dr?.[1]?.yearsOfExperience != null &&
            dr[1].yearsOfExperience > 0
              ? formatTimeToRole(dr[1].yearsOfExperience, false)
              : undefined,
        });
      }
      if (idx >= 2) {
        steps.push({
          roleTitle:
            dr?.[1]?.roleTitles?.[0] ??
            nav.history[2]?.exploredTitle ??
            nav.history[2]?.youTitle ??
            "—",
          isCompleted: false,
          timeToNext: undefined,
        });
      }
      steps.push({ roleTitle: j.title, isCompleted: false });
      return steps;
    };
    const careerProgression: CareerProgressionStep[] | undefined =
      idx >= 1
        ? buildPath()
        : dr && dr.length > 0
          ? [
              {
                roleTitle: staticCurrentTitle,
                isCurrent: true,
                timeToNext:
                  dr[0]?.yearsOfExperience != null &&
                  dr[0].yearsOfExperience > 0
                    ? formatTimeToRole(dr[0].yearsOfExperience, false)
                    : undefined,
              },
              ...dr.map((d, index) => {
                const nextRole = dr[index + 1];
                return {
                  roleTitle: d.roleTitles[0] ?? "Next Role",
                  isCompleted: false,
                  timeToNext:
                    nextRole?.yearsOfExperience != null &&
                    nextRole.yearsOfExperience > 0
                      ? formatTimeToRole(nextRole.yearsOfExperience, false)
                      : undefined,
                };
              }),
              { roleTitle: j.title, isCompleted: false },
            ]
          : undefined;

    return {
      roleTitle: j.title || "—",
      salaryAmount: m?.salaryAmount ?? "—",
      matchPercent: m?.matchPercent ?? 0,
      certificate: m?.certificate ?? "—",
      completedYears: m?.completedYears ?? 0,
      totalYears: m?.totalYears ?? 0,
      color: expanded.color,
      providersCount: m?.extras?.providersCount ?? 0,
      certifications: m?.extras?.certifications ?? [],
      description: m?.extras?.description ?? undefined,
      requirements: m?.extras?.requirements ?? [],
      education: m?.extras?.education ?? [],
      avgTimeToNextRole:
        m?.avgTimeToNextRole ?? m?.extras?.avgTimeToNextRole ?? undefined,
      keySkillsMatch: m?.extras?.keySkillsMatch ?? [],
      careerProgression,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expanded, metaCache]);

  const isExpandedLoading = expanded
    ? !metaCache[expanded.jobId]?.extras
    : false;

  // morph label path
  const rawT = animT;
  const t = ease(rawT);
  const P0 = { x: YOU.x, y: YOU.y + 106 };
  const P1 = { x: YOU.x - 80, y: YOU.y + 24 };
  const P2 = { x: 215, y: 340 };
  const qx = (1 - t) * (1 - t) * P0.x + 2 * (1 - t) * t * P1.x + t * t * P2.x;
  const qy = (1 - t) * (1 - t) * P0.y + 2 * (1 - t) * t * P1.y + t * t * P2.y;
  const morphOpacity = 1 - t;

  const NODE_TITLE_PLACEHOLDER = "Roles";
  const nodeTitleOrPlaceholder = (
    title: string | null | undefined,
    afterFirstExplore: boolean,
  ) => {
    const empty =
      !title || (typeof title === "string" && (!title.trim() || title === "—"));
    return empty && afterFirstExplore ? NODE_TITLE_PLACEHOLDER : (title ?? "");
  };
  const firstTitle = (c: Color) =>
    nodeTitleOrPlaceholder(
      nav.current?.lanes[c].visible[0]?.title,
      nav.index > 0,
    );
  const secondTitle = (c: Color) =>
    nodeTitleOrPlaceholder(
      nav.current?.lanes[c].visible[1]?.title,
      nav.index > 0,
    );
  const thirdTitle = (c: Color) =>
    nodeTitleOrPlaceholder(
      nav.current?.lanes[c].visible[2]?.title,
      nav.index > 0,
    );
  const twoLine = (txt: string) => {
    const parts = txt.split(" ");
    if (parts.length < 3) return [txt, ""];
    const mid = Math.ceil(parts.length / 2);
    return [parts.slice(0, mid).join(" "), parts.slice(mid).join(" ")];
  };

  /* ---------- Overlays (HTML, no foreignObject) ---------- */
  const styleCenter = (x: number, y: number, size?: number) => {
    const nodeSize = size ?? Math.max(56, getNodeSize());
    const { left, top } = toClient(x, y);
    return {
      position: "absolute" as const,
      left: left - nodeSize / 2,
      top: top - nodeSize / 2,
      width: nodeSize,
      height: nodeSize,
      pointerEvents: "auto" as const,
      zIndex: 20,
    };
  };
  const styleCard = (x: number, y: number) => {
    const { left, top } = toClient(x, y);
    // Position only - let RoleCard render at its natural size from role-cards.tsx
    // Desktop: 400px x 161px, Laptop: 340px x 148px (handled by RoleCard component)
    return {
      position: "absolute" as const,
      left,
      top,
      pointerEvents: "auto" as const,
      zIndex: 50,
    };
  };

  function NodeButtonOverlay({ layer, color }: { layer: Layer; color: Color }) {
    const center =
      layer === "first"
        ? CENTERS.first[color]
        : layer === "second"
          ? CENTERS.second[color]
          : { x: CENTERS.third.final.x, y: CENTERS.third.final.y };

    const isMovingThis =
      !!moving && moving.color === color && moving.layer === layer;

    if (moving && moving.color === color && !isMovingThis) return null;

    // Don't render a button for a lane slot that has no job
    const hasJob = !!nav.current?.lanes[color]?.visible[idxForLayer(layer)];
    if (!hasJob && !isMovingThis) return null;

    const pos = isMovingThis ? moving.pos : center;
    const chosen = activeCard?.layer === layer && activeCard.color === color;
    const variant = chosen ? BRAND[color].btn.solid : BRAND[color].btn.normal;

    const nodeSize = getNodeSize();

    // Selected path is drawn in an overlay at z-index 15. Unselected nodes sit below it (10), selected nodes above (30).
    const getNodeZIndex = () => {
      return activeColor === color ? 30 : 10;
    };

    const baseStyle = styleCenter(pos.x, pos.y);

    return (
      <div style={{ ...baseStyle, zIndex: getNodeZIndex() }}>
        <div
          className="flex items-center justify-center"
          style={{
            width: "100%",
            height: "100%",
            opacity: nodeOpacity(layer, color),
            transition: "opacity 200ms ease",
          }}
        >
          <Button
            variant={isMovingThis ? BRAND[color].btn.solid : variant}
            style={{
              width: `${nodeSize}px`,
              height: `${nodeSize}px`,
              minWidth: `${nodeSize}px`,
              minHeight: `${nodeSize}px`,
              maxWidth: `${nodeSize}px`,
              maxHeight: `${nodeSize}px`,
            }}
            className="rounded-full !w-auto !h-auto"
            onClick={(e: React.MouseEvent) => {
              e.stopPropagation();
              if (isMovingThis) return;
              if (layer === "first") openFirst(color);
              if (layer === "second") openSecond(color);
              if (layer === "third") openThird(color);
            }}
          />
        </div>
      </div>
    );
  }

  const RoleCardOverlay = ({
    layer,
    color,
  }: {
    layer: Layer;
    color: Color;
  }) => {
    if (moving) return null; // hide cards during motion
    const j = currentJob(layer, color);
    if (!j) return null; // no job in this lane slot — nothing to render
    const m = metaCache[j.jobId]; // numbers + details

    // Career progression: currentTitle (static) -> zstate1 role -> zstate2 role -> final destination
    // At z-state 2, backend returns dropdownRoles: [{ zState:0, roleTitles, years }, { zState:1, roleTitles, years }]
    const navIndex = nav.index ?? 0;
    const dr = m?.extras?.dropdownRoles;
    const buildPathFromNav = (): CareerProgressionStep[] => {
      const steps: CareerProgressionStep[] = [
        {
          roleTitle: staticCurrentTitle,
          isCurrent: true,
          timeToNext:
            dr?.[0]?.yearsOfExperience != null && dr[0].yearsOfExperience > 0
              ? formatTimeToRole(dr[0].yearsOfExperience, false)
              : undefined,
        },
      ];
      if (navIndex >= 1) {
        steps.push({
          roleTitle:
            dr?.[0]?.roleTitles?.[0] ??
            nav.history[1]?.exploredTitle ??
            nav.history[1]?.youTitle ??
            "—",
          isCompleted: false,
          timeToNext:
            navIndex >= 2 &&
            dr?.[1]?.yearsOfExperience != null &&
            dr[1].yearsOfExperience > 0
              ? formatTimeToRole(dr[1].yearsOfExperience, false)
              : undefined,
        });
      }
      if (navIndex >= 2) {
        steps.push({
          roleTitle:
            dr?.[1]?.roleTitles?.[0] ??
            nav.history[2]?.exploredTitle ??
            nav.history[2]?.youTitle ??
            "—",
          isCompleted: false,
          timeToNext: undefined, // destination has no timeToNext
        });
      }
      steps.push({ roleTitle: j.title, isCompleted: false });
      return steps;
    };
    const careerProgression: CareerProgressionStep[] | undefined =
      navIndex >= 1
        ? buildPathFromNav()
        : m?.extras?.dropdownRoles && m.extras.dropdownRoles.length > 0
          ? [
              {
                roleTitle: staticCurrentTitle,
                isCurrent: true,
                timeToNext:
                  m.extras.dropdownRoles[0]?.yearsOfExperience != null &&
                  m.extras.dropdownRoles[0].yearsOfExperience > 0
                    ? formatTimeToRole(
                        m.extras.dropdownRoles[0].yearsOfExperience,
                        false,
                      )
                    : undefined,
              },
              ...m.extras.dropdownRoles.map((dr, index) => {
                const nextRole = m.extras?.dropdownRoles?.[index + 1];
                return {
                  roleTitle: dr.roleTitles[0] ?? "Next Role",
                  isCompleted: false,
                  timeToNext:
                    nextRole?.yearsOfExperience != null &&
                    nextRole.yearsOfExperience > 0
                      ? formatTimeToRole(nextRole.yearsOfExperience, false)
                      : undefined,
                };
              }),
              { roleTitle: j.title, isCompleted: false },
            ]
          : undefined;

    // Use API data only - no mock data fallbacks
    const data: RoleData = {
      roleTitle: j.title || "—",
      salaryAmount: m?.salaryAmount ?? "0",
      matchPercent: m?.matchPercent ?? 0,
      certificate: m?.certificate ?? "—",
      completedYears: m?.completedYears ?? 0,
      totalYears: m?.totalYears ?? 0,
      color,
      providersCount: m?.extras?.providersCount ?? 0,
      certifications: m?.extras?.certifications ?? [],
      description: m?.extras?.description ?? undefined,
      requirements: m?.extras?.requirements ?? [],
      education: m?.extras?.education ?? [],
      avgTimeToNextRole:
        m?.avgTimeToNextRole ?? m?.extras?.avgTimeToNextRole ?? undefined,
      careerProgression,
    };

    // Map color to colorBar
    const colorBarMap: Record<Color, "green" | "blue" | "yellow"> = {
      green: "green",
      blue: "blue",
      orange: "yellow",
    };

    const variant = isDesktop ? "desktop-small" : "laptop-small";

    // Calculate card position dynamically
    const getCardStyle = () => {
      const nodeSize = getNodeSize();
      const nodeRadius = nodeSize / 2;
      const cardWidth = isDesktop ? 400 : 340;
      const cardHeight = isDesktop ? 195 : 182;

      // First layer all nodes and second layer green node:
      // Card left edge = node right edge + 8px
      // Card bottom edge = node bottom edge
      if (layer === "first" || (layer === "second" && color === "green")) {
        const nodeCenter =
          layer === "first" ? CENTERS.first[color] : CENTERS.second[color];
        const { left: nodeCenterLeft, top: nodeCenterTop } = toClient(
          nodeCenter.x,
          nodeCenter.y,
        );

        // Position card: left edge 8px from node right edge
        const cardLeft = nodeCenterLeft + nodeRadius + 8;
        // Position card: bottom edge aligned with node bottom edge
        const cardTop = nodeCenterTop + nodeRadius - cardHeight;

        return {
          position: "absolute" as const,
          left: cardLeft,
          top: cardTop,
          width: cardWidth,
          pointerEvents: "auto" as const,
          zIndex: 50,
        };
      }

      // Second layer blue and orange nodes:
      // Card left edge = node left edge (aligned)
      // Card top edge = node bottom edge + 8px
      if (layer === "second" && (color === "blue" || color === "orange")) {
        const nodeCenter = CENTERS.second[color];
        const { left: nodeCenterLeft, top: nodeCenterTop } = toClient(
          nodeCenter.x,
          nodeCenter.y,
        );

        // Position card: left edge aligned with node left edge
        const cardLeft = nodeCenterLeft - nodeRadius;
        // Position card: top edge 8px below node bottom edge
        const cardTop = nodeCenterTop + nodeRadius + 8;

        return {
          position: "absolute" as const,
          left: cardLeft,
          top: cardTop,
          width: cardWidth,
          pointerEvents: "auto" as const,
          zIndex: 50,
        };
      }

      // Third layer node:
      // Card left edge = node left edge (aligned)
      // Card bottom edge = node top edge - 8px
      if (layer === "third") {
        const nodeCenter = CENTERS.third.final;
        const { left: nodeCenterLeft, top: nodeCenterTop } = toClient(
          nodeCenter.x,
          nodeCenter.y,
        );

        // Position card: left edge aligned with node left edge
        const cardLeft = nodeCenterLeft - nodeRadius;
        // Position card: bottom edge 8px above node top edge
        const cardTop = nodeCenterTop - nodeRadius - 8 - cardHeight;

        return {
          position: "absolute" as const,
          left: cardLeft,
          top: cardTop,
          width: cardWidth,
          pointerEvents: "auto" as const,
          zIndex: 50,
        };
      }

      // Fallback to CARD_POS (should not reach here)
      const pos = CARD_POS[layer][color];
      return styleCard(pos.x, pos.y);
    };

    return (
      <div
        key={`${layer}-${color}`}
        style={getCardStyle()}
        onClick={(e) => e.stopPropagation()}
      >
        <RoleCard
          variant={variant}
          roleTitle={data.roleTitle}
          salary={
            data.salaryAmount === "—" ||
            !data.salaryAmount ||
            data.salaryAmount === "0"
              ? "—"
              : `${data.salaryAmount}K`
          }
          matchPercent={data.matchPercent}
          timeToRole={
            data.totalYears != null && data.totalYears > 0
              ? formatTimeToRole(data.totalYears, true)
              : "—"
          }
          certificate={data.certificate}
          colorBar={colorBarMap[color]}
          withFaster={true}
          fasterText="2x faster to role"
          onCompare={async () => {
            await openComparePopup(j, data, color);
          }}
          onSeeDetails={() => {
            // Just open the expanded view — data already fetched by openFirst/openSecond/openThird
            setExpanded({ jobId: j.jobId, color, layer });
          }}
          exploreDisabled={true}
          onExplore={() => handleExplore(color, layer)}
        />
      </div>
    );
  };

  // Helper to get back button variant for a color
  const getBackButtonVariant = (color: Color): ButtonVariant => {
    switch (color) {
      case "green":
        return "back-green-circle" as ButtonVariant;
      case "blue":
        return "back-blue-circle" as ButtonVariant;
      case "orange":
        return "back-yellow-circle" as ButtonVariant;
      default:
        return "back-gray-circle" as ButtonVariant;
    }
  };

  // Helper to get glow variant for hover state
  const getBackButtonGlowVariant = (color: Color): ButtonVariant => {
    switch (color) {
      case "green":
        return "back-green-circle-glow" as ButtonVariant;
      case "blue":
        return "back-blue-circle-glow" as ButtonVariant;
      case "orange":
        return "back-yellow-circle-glow" as ButtonVariant;
      default:
        return "back-gray-circle-glow" as ButtonVariant;
    }
  };

  const PrevMovingOverlay = () => {
    if (!prevMoving) return null;

    const distanceFromYou = Math.sqrt(
      Math.pow(prevMoving.x - YOU.x, 2) + Math.pow(prevMoving.y - YOU.y, 2),
    );

    const youRadius = getYouSvgRadius();
    const opacity = Math.min(
      1,
      Math.max(0, (distanceFromYou - youRadius) / 20),
    );

    const { left, top } = toClient(prevMoving.x, prevMoving.y);
    const nodeSize = getNodeSize();
    const half = nodeSize / 2;

    return (
      <div
        style={{
          position: "absolute",
          left: left - half,
          top: top - half,
          width: nodeSize,
          height: nodeSize,
          zIndex: 50,
          pointerEvents: "none",
          opacity,
          transition: "opacity 100ms ease",
        }}
      >
        <div className="w-full h-full flex items-center justify-center">
          <Button
            variant={getBackButtonVariant(prevMoving.color)}
            style={{
              width: `${nodeSize}px`,
              height: `${nodeSize}px`,
              minWidth: `${nodeSize}px`,
              minHeight: `${nodeSize}px`,
              maxWidth: `${nodeSize}px`,
              maxHeight: `${nodeSize}px`,
            }}
            className="rounded-full pointer-events-none !w-auto !h-auto"
          />
        </div>
      </div>
    );
  };

  // DockPillOverlay removed - we no longer need expand/collapse toggle
  // since we always show max 4 nodes (current job + 3 colored)

  const exploreBox = useMemo(() => {
    if (!(nav.index > 0 && boxTitle && boxColor && !animating)) return null;

    // Align to profile grid: below profile image, centered (same as Current Role label)
    const { left: centerX, top: profileCenterY } = toClient(YOU.x, YOU.y);
    const profileRadiusPx = getProfileImagePixelRadius();
    const profileBottomPx = profileCenterY + profileRadiusPx;
    const gapPx = 16;
    const boxW = viewportWidth <= 768 ? 120 : 150;
    const boxTop = profileBottomPx + gapPx;
    const boxLeft = centerX - boxW / 2;

    return (
      <div
        style={{
          position: "absolute",
          left: boxLeft,
          top: boxTop,
          width: boxW,
          padding: 8,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          background: BOX[boxColor].bg,
          border: `1px solid ${BOX[boxColor].border}`,
          borderRadius: 6,
          zIndex: 60,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            color: BOX[boxColor].text,
            textAlign: "center",
            fontFamily: "var(--font-be-vietnam-pro)",
            fontSize: labelFontSizePx,
            fontStyle: "normal",
            fontWeight: 700,
            lineHeight: "normal",
            flex: "1 0 0",
          }}
        >
          <div>Exploring:</div>
          <div>{boxTitle}</div>
        </div>
      </div>
    );
  }, [
    nav.index,
    boxTitle,
    boxColor,
    animating,
    toClient,
    viewportWidth,
    labelFontSizePx,
  ]);

  /* ===== RENDER — transparent, no page chrome ===== */
  const mapHeightPx =
    viewportHeight > 0
      ? Math.max(
          300,
          Math.min(70 * 0.01 * viewportHeight, viewportHeight - 260),
        )
      : null;

  const getCompactViewBox = () => {
    const w = viewportWidth;

    // Define how much to show (smaller = more zoomed in)
    if (w < 768) {
      // Mobile: Show only center area
      return "150 100 500 400"; // Much smaller canvas
    }
    if (w < 1024) {
      // Tablet: Moderate area
      return "100 50 700 550";
    }
    if (w < 1440) {
      // Laptop: Slightly smaller
      return "50 0 850 650";
    }
    // Desktop: Still smaller than original
    return "0 -50 900 700"; // vs original "1000 750"
  };

  return (
    <div className="career-map-root">
      {/* Loading overlay — shown while the /paths API call is in-flight */}
      {!pathsLoaded && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-background-subtle/90 backdrop-blur-sm">
          <div className="w-10 h-10 rounded-full border-4 border-border-subtle border-t-green-700 animate-spin mb-4" />
          <p className="text-text-primary text-sm font-medium">
            Personalizing your career paths…
          </p>
          <p className="text-text-tertiary text-xs mt-1">
            This may take a moment
          </p>
        </div>
      )}

      {/* Error overlay — shown on API failure or 5-minute timeout */}
      {pathsLoaded && pathsError && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-background-subtle/90 backdrop-blur-sm">
          <p className="text-text-primary text-sm font-medium mb-1">
            Could not load your career paths
          </p>
          <p className="text-text-tertiary text-xs mb-4">
            Something went wrong. Please try again.
          </p>
          <button
            className="px-4 py-2 rounded-lg bg-primary text-action-primary-label text-sm font-medium hover:bg-navy-700 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            onClick={() => setLoadAttempt((n) => n + 1)}
          >
            Try again
          </button>
        </div>
      )}

      {/* Career Map Section - responsive; content in place, no overlap when screen shrinks */}
      <div className="career-map-section">
        <div
          className="career-map-wrapper relative select-none"
          style={{
            height: mapHeightPx ? `${mapHeightPx}px` : "60vh",
          }}
          ref={wrapperRef}
        >
          {/* SVG base — transparent (no bg/border/rounded), fills wrapper so it scales with viewport */}
          <svg
            ref={svgRef}
            width="100%"
            height="100%"
            //viewBox="-10 -75 1000 750"
            //viewBox="350 30 800 580"
            viewBox="250 -30 900 650"
            //viewBox={getCompactViewBox()}
            preserveAspectRatio="xMidYMid meet"
            className="max-w-none w-full block"
            // style={{
            //   minHeight: 300,
            // }}
            onClick={() => {
              setExpanded(null);
              setActiveCard(null);
              setYouGlowColor(null);
            }}
          >
            <defs>
              <mask id="hide-inside-nodes" maskUnits="userSpaceOnUse">
                <rect
                  x="-5000"
                  y="-5000"
                  width="10000"
                  height="10000"
                  fill="var(--color-background-default)"
                />
                {(["green", "blue", "orange"] as Color[]).map((c) => (
                  <circle
                    key={`m1-${c}`}
                    cx={CENTERS.first[c].x}
                    cy={CENTERS.first[c].y}
                    r={getSvgNodeRadius()}
                    fill="black"
                  />
                ))}
                {(["green", "blue", "orange"] as Color[]).map((c) => (
                  <circle
                    key={`m2-${c}`}
                    cx={CENTERS.second[c].x}
                    cy={CENTERS.second[c].y}
                    r={getSvgNodeRadius()}
                    fill="black"
                  />
                ))}
                <circle
                  cx={CENTERS.third.final.x}
                  cy={CENTERS.third.final.y}
                  r={getSvgNodeRadius()}
                  fill="black"
                />
              </mask>

              {/* Cross-browser glow filter (Safari + Chrome) */}
              <filter
                id="path-glow"
                x="-200%"
                y="-200%"
                width="500%"
                height="500%"
                filterUnits="userSpaceOnUse"
              >
                <feGaussianBlur stdDeviation="6" result="blur" />
              </filter>
              {/* Single-path glow + stroke so one path renders (avoids double path on laptop) */}
              <filter
                id="path-glow-overlay"
                x="-200%"
                y="-200%"
                width="500%"
                height="500%"
                filterUnits="userSpaceOnUse"
              >
                <feGaussianBlur
                  in="SourceGraphic"
                  stdDeviation="6"
                  result="blur"
                />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Left timeline */}
            {showEducation && (
              <g style={{ opacity: 1, transition: "opacity 350ms ease" }}>
                {/* Education circle - hidden but kept for animation positioning */}
                <circle
                  cx="80"
                  cy="300"
                  r={getSvgNodeRadius()}
                  stroke="var(--color-border-default)"
                  strokeOpacity="0"
                  strokeWidth="3"
                  fill="none"
                  style={{ visibility: "hidden" }}
                />
                {/* Current job title text - hidden but kept for animation positioning */}
                {!moving && (
                  <text
                    x="80"
                    y="340"
                    textAnchor="middle"
                    className="text-text-primary font-bold"
                    style={{
                      fontFamily: "var(--typography-font-family-body)",
                      fontSize: `${getSvgFontSize()}px`,
                      visibility: "hidden",
                    }}
                  >
                    {currentJobTitle}
                  </text>
                )}
              </g>
            )}

            {/* Education -> Previous Role connector - hidden but kept for animation positioning */}
            <path
              d="M104 300H191"
              stroke="var(--color-border-default)"
              strokeOpacity="0"
              strokeWidth="3"
              fill="none"
              style={{
                visibility: "hidden",
              }}
            />

            {/* Previous Role circle - hidden but kept for animation positioning */}
            {showPrevRole && (
              <circle
                cx="215"
                cy="300"
                r={getSvgNodeRadius()}
                stroke="var(--color-border-default)"
                strokeOpacity="0"
                strokeWidth="3"
                fill="none"
                style={{ visibility: "hidden" }}
              />
            )}

            {/* Prev Role -> YOU connector - hidden but kept for animation positioning */}
            <path
              d="M239 300H319"
              stroke="var(--color-border-default)"
              strokeOpacity="0"
              strokeWidth="3"
              fill="none"
              style={{
                visibility: "hidden",
              }}
            />

            {/* Morphing label during animation */}
            {animating && (
              <text
                x={qx}
                y={qy}
                textAnchor="middle"
                className="text-text-primary font-bold"
                style={{
                  fontFamily: "var(--font-be-vietnam-pro)",
                  fontSize: `${getSvgFontSize()}px`,
                  opacity: morphOpacity,
                  transition: "opacity 120ms linear",
                  pointerEvents: "none",
                }}
              >
                {morphLabel.split("\n").map((line, i) => (
                  <tspan
                    key={i}
                    x={qx}
                    dy={i === 0 ? 0 : getSvgFontSize() * 1.2}
                  >
                    {line}
                  </tspan>
                ))}
              </text>
            )}

            {/* Masked network (dashed). When no first node clicked: only first segment. When path selected: full path for non-active; active path drawn in overlay. */}
            <g mask="url(#hide-inside-nodes)">
              {(["green", "blue", "orange"] as Color[]).map((c) => {
                if (activeColor === c) return null;
                const showSecondThird = activeColor !== null;
                return (
                  <g key={`net-${c}`} pointerEvents="none">
                    <path
                      d={LEGS[c].first}
                      stroke="var(--color-border-default)"
                      strokeOpacity="0.43"
                      strokeWidth="1.5"
                      strokeDasharray="3 3"
                      fill="none"
                      vectorEffect="non-scaling-stroke"
                    />
                    {showSecondThird && (
                      <>
                        <path
                          d={LEGS[c].second}
                          stroke="var(--color-border-default)"
                          strokeOpacity="0.43"
                          strokeWidth="1.5"
                          strokeDasharray="3 3"
                          fill="none"
                          vectorEffect="non-scaling-stroke"
                        />
                        <path
                          d={LEGS[c].third}
                          stroke="var(--color-border-default)"
                          strokeOpacity="0.43"
                          strokeWidth="1.5"
                          strokeDasharray="3 3"
                          fill="none"
                          vectorEffect="non-scaling-stroke"
                        />
                      </>
                    )}
                  </g>
                );
              })}
            </g>

            {/* Active path is drawn in HTML overlay below so it appears above unselected nodes (z 15) and below selected nodes (z 30) */}

            {/* YOU — white circle only; glow is on profile image overlay, not here */}
            {/* Hidden when activeColor is set (rendered as HTML overlay instead for proper z-index) */}
            {!activeColor && (
              <g>
                {(() => {
                  const youRadius = getYouSvgRadius();
                  return (
                    <circle
                      cx={YOU.x}
                      cy={YOU.y}
                      r={youRadius}
                      fill="var(--color-neutral-50)"
                      stroke="var(--color-border-subtle)"
                      strokeWidth={1.5}
                      style={{
                        filter:
                          "drop-shadow(0 4px 8px color-mix(in srgb, var(--color-text-primary) 15%, transparent))",
                      }}
                    />
                  );
                })()}
              </g>
            )}
            {/* SECOND-LAYER ghosts — only after a first node is clicked */}
            {activeColor !== null &&
              (["green", "blue", "orange"] as Color[]).map((c) => (
                <Ghost
                  key={`second-${c}`}
                  layer="second"
                  color={c}
                  animating={animating}
                  moving={moving}
                  activeColor={activeColor}
                  radius={getSvgNodeRadius()}
                />
              ))}

            {/* THIRD-LAYER ghosts — only after a first node is clicked */}
            {activeColor !== null && (
              <g>
                {(["green", "blue", "orange"] as Color[]).map((c) => {
                  const shouldShowGhost =
                    activeColor !== c ||
                    (animating &&
                      moving?.layer === "third" &&
                      moving?.color === c);

                  if (!shouldShowGhost) return null;

                  return (
                    <Ghost
                      key={`third-ghost-${c}`}
                      layer="third"
                      color={c}
                      animating={animating}
                      moving={moving}
                      activeColor={activeColor}
                      radius={getSvgNodeRadius()}
                    />
                  );
                })}
              </g>
            )}
          </svg>

          {/* Active path overlay — same viewBox as main SVG so glow aligns with dashed paths */}
          {activeColor && (
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: "100%",
                height: "100%",
                pointerEvents: "none",
                zIndex: 15,
              }}
            >
              <svg
                width="100%"
                height="100%"
                viewBox="250 -30 900 650"
                preserveAspectRatio="xMidYMid meet"
                className="career-map-overlay-svg max-w-none w-full block"
              >
                <defs>
                  {/* Drop shadow + glow — userSpaceOnUse; region matches viewBox 250 -30 900 650 */}
                  {(["green", "blue", "orange"] as Color[]).map((c) => (
                    <filter
                      key={c}
                      id={`path-drop-shadow-${c}`}
                      x="130"
                      y="-150"
                      width="1140"
                      height="890"
                      filterUnits="userSpaceOnUse"
                    >
                      {/* Drop shadow: offset + blur + color (units in viewBox space) */}
                      <feOffset
                        in="SourceGraphic"
                        dx="2"
                        dy="2"
                        result="offset"
                      />
                      <feGaussianBlur
                        in="offset"
                        stdDeviation="5"
                        result="shadowBlur"
                      />
                      <feFlood
                        floodColor={BRAND[c].stroke}
                        floodOpacity="0.5"
                        result="shadowFlood"
                      />
                      <feComposite
                        in="shadowFlood"
                        in2="shadowBlur"
                        operator="in"
                        result="shadow"
                      />
                      {/* Selected path glow: expand stroke + blur, same coordinate system as path */}
                      <feMorphology
                        in="SourceGraphic"
                        operator="dilate"
                        radius="6"
                        result="dilated"
                      />
                      <feGaussianBlur
                        in="dilated"
                        stdDeviation="8"
                        result="glowBlur"
                      />
                      <feFlood
                        floodColor={BRAND[c].stroke}
                        floodOpacity="0.85"
                        result="glowFlood"
                      />
                      <feComposite
                        in="glowFlood"
                        in2="glowBlur"
                        operator="in"
                        result="glow"
                      />
                      {/* Stack: shadow (back), glow, sharp path (front) */}
                      <feMerge>
                        <feMergeNode in="shadow" />
                        <feMergeNode in="glow" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  ))}
                </defs>
                <path
                  d={overlayPath(activeColor, "third")}
                  stroke={BRAND[activeColor].stroke}
                  strokeWidth={3.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                  strokeOpacity="0.95"
                  vectorEffect="non-scaling-stroke"
                  filter={`url(#path-drop-shadow-${activeColor})`}
                />
              </svg>
            </div>
          )}

          {/* ---------- HTML overlays (pixel-accurate) ---------- */}
          {/* YOU avatar overlay — 7.777% (white circle − fixed gap), centered on white circle */}
          {(() => {
            const { left, top } = toClient(YOU.x, YOU.y);
            const size = 2 * getProfileImagePixelRadius();
            const glowColor = youGlowColor || boxColor || activeColor;
            const hasProfileGlow = nav.index > 0 && !!glowColor;

            return (
              <div
                style={{
                  position: "absolute",
                  left: left - size / 2,
                  top: top - size / 2,
                  width: size,
                  height: size,
                  pointerEvents: "none",
                  zIndex: 26,
                  overflow: "visible",
                  userSelect: "none",
                  WebkitUserSelect: "none",
                }}
              >
                {hasProfileGlow && glowColor && (
                  <div
                    className="rounded-full absolute"
                    style={{
                      zIndex: 0,
                      left: "50%",
                      top: "50%",
                      width: size + 64,
                      height: size + 64,
                      marginLeft: -(size + 64) / 2,
                      marginTop: -(size + 64) / 2,
                      background: BRAND[glowColor].stroke,
                      opacity: 0.32,
                      filter: "blur(20px)",
                    }}
                  />
                )}
                <div
                  className="w-full h-full rounded-full overflow-hidden bg-gray-200 relative select-none"
                  style={{
                    zIndex: 1,
                    userSelect: "none",
                    WebkitUserSelect: "none",
                    ...(hasProfileGlow && glowColor
                      ? {
                          boxShadow: `0 0 28px ${BRAND[glowColor].stroke}99, 0 0 48px ${BRAND[glowColor].stroke}66`,
                        }
                      : {}),
                  }}
                >
                  {hasProfileImage ? (
                    <img
                      src={profilePictureUrl}
                      alt={profileName || "User"}
                      className="w-full h-full object-cover select-none"
                      style={{ userSelect: "none", pointerEvents: "none" }}
                      draggable={false}
                      onError={() => setAvatarError(true)}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-base font-bold text-text-secondary px-1 text-center leading-tight">
                      {profileInitials}
                    </div>
                  )}
                </div>
              </div>
            );
          })()}

          {/* Node Labels - HTML overlays */}
          {/* Name label: always above profile picture with 16px gap */}
          {(() => {
            const { left: centerX, top: profileCenterY } = toClient(
              YOU.x,
              YOU.y,
            );
            const profileRadiusPx = getProfileImagePixelRadius();
            const profileTopPx = profileCenterY - profileRadiusPx;
            const gapPx = 16;
            const labelTop = profileTopPx - gapPx - labelHeightPx;
            const labelLeft = centerX - labelWidthPx / 2;
            return (
              <div
                style={{
                  position: "absolute",
                  left: labelLeft,
                  top: labelTop,
                  width: labelWidthPx,
                  height: labelHeightPx,
                  fontSize: labelHeightPx,
                  zIndex: 27,
                }}
              >
                <div
                  className="flex flex-col justify-end w-full h-full"
                  style={{
                    color: "var(--color-text-primary)",
                    textAlign: "center",
                    fontFamily: "var(--typography-font-family-body)",
                    fontSize: getRoleLabelFontSizePx(),
                    fontStyle: "normal",
                    fontWeight: 700,
                    lineHeight: "normal",
                  }}
                >
                  {profileName || "Name"}
                </div>
              </div>
            );
          })()}

          {/* Current Role label: always below profile image, 16px gap, aligned with profile grid (centered) */}
          {nav.index === 0 &&
            !animating &&
            (() => {
              const { left: centerX, top: profileCenterY } = toClient(
                YOU.x,
                YOU.y,
              );
              const profileRadiusPx = getProfileImagePixelRadius();
              const profileBottomPx = profileCenterY + profileRadiusPx;
              const gapPx = 16;
              const labelTop = profileBottomPx + gapPx;
              const labelLeft = centerX - labelWidthPx / 2;
              return (
                <div
                  style={{
                    position: "absolute",
                    left: labelLeft,
                    top: labelTop,
                    width: labelWidthPx,
                    height: labelHeightPx,
                    fontSize: labelHeightPx,
                  }}
                >
                  <div
                    className="flex flex-col justify-start w-full h-full"
                    style={{
                      color: "var(--color-text-primary)",
                      textAlign: "center",
                      fontFamily: "var(--typography-font-family-body)",
                      fontSize: getRoleLabelFontSizePx(),
                      fontStyle: "normal",
                      fontWeight: 700,
                      lineHeight: "normal",
                    }}
                  >
                    {staticCurrentTitle}
                  </div>
                </div>
              );
            })()}

          {/* First layer labels — 120×45, below node, scale with map */}
          {(["green", "blue", "orange"] as Color[]).map((c) => {
            const isActive = activeColor === c;
            const nodeRadius = getSvgNodeRadius();
            const center = CENTERS.first[c];
            const { left, top } = toClient(center.x, center.y + nodeRadius + 8);
            return (
              <div
                key={`label-first-${c}`}
                style={{
                  position: "absolute",
                  left: left - labelWidthPx / 2,
                  top: top,
                  width: labelWidthPx,
                  height: labelHeightPx,
                  fontSize: labelHeightPx,
                }}
              >
                <div
                  className="w-full h-full flex items-start justify-center"
                  style={{
                    color: "var(--color-text-primary)",
                    textAlign: "center",
                    fontFamily: "var(--typography-font-family-body)",
                    fontSize: getRoleLabelFontSizePx(),
                    fontStyle: "normal",
                    fontWeight: isActive ? 700 : 500,
                    lineHeight: "normal",
                    wordWrap: "break-word",
                  }}
                >
                  {firstTitle(c)}
                </div>
              </div>
            );
          })}

          {/* Second layer labels — 120×45; green: below node, blue & orange: above node */}
          {(["green", "blue", "orange"] as Color[]).map((c) => {
            if (activeColor !== c || animating) return null;
            const nodeRadius = getSvgNodeRadius();
            const center = CENTERS.second[c];
            const isAbove = c === "blue" || c === "orange";
            const { left, top } = toClient(
              center.x,
              isAbove ? center.y - nodeRadius - 8 : center.y + nodeRadius + 8,
            );
            return (
              <div
                key={`label-second-${c}`}
                style={{
                  position: "absolute",
                  left: left - labelWidthPx / 2,
                  top: isAbove ? top - labelHeightPx : top,
                  width: labelWidthPx,
                  height: labelHeightPx,
                  fontSize: labelHeightPx,
                }}
              >
                <div
                  className={`w-full h-full flex justify-center ${isAbove ? "items-end" : "items-start"}`}
                  style={{
                    color: "var(--color-text-primary)",
                    textAlign: "center",
                    fontFamily: "var(--typography-font-family-body)",
                    fontSize: getRoleLabelFontSizePx(),
                    fontStyle: "normal",
                    fontWeight: 700,
                    lineHeight: "normal",
                    wordWrap: "break-word",
                  }}
                >
                  {secondTitle(c)}
                </div>
              </div>
            );
          })}

          {/* Third layer label — 120×45, to the right of node, scale with map */}
          {activeColor &&
            !animating &&
            (() => {
              const nodeRadius = getSvgNodeRadius();
              const center = CENTERS.third.final;
              const { left, top } = toClient(
                center.x + nodeRadius + 8,
                center.y,
              );
              return (
                <div
                  style={{
                    position: "absolute",
                    left: left,
                    top: top - labelHeightPx / 2,
                    width: labelWidthPx,
                    height: labelHeightPx,
                    fontSize: labelHeightPx,
                  }}
                >
                  <div
                    className="flex items-center w-full h-full"
                    style={{
                      color: "var(--color-text-primary)",
                      textAlign: "left",
                      fontFamily: "var(--typography-font-family-body)",
                      fontSize: getRoleLabelFontSizePx(),
                      fontStyle: "normal",
                      fontWeight: 700,
                      lineHeight: "normal",
                      wordWrap: "break-word",
                    }}
                  >
                    {thirdTitle(activeColor)}
                  </div>
                </div>
              );
            })()}

          {/* YOU white circle overlay - only when path is active; glow is on profile image, not here */}
          {activeColor &&
            (() => {
              const { left, top } = toClient(YOU.x, YOU.y);
              const youRadiusPx = getYouPixelRadius();
              const blurMargin = 80;
              const containerSize = youRadiusPx * 2 + blurMargin * 2;
              const offset = youRadiusPx + blurMargin;

              return (
                <div
                  style={{
                    position: "absolute",
                    left: left - offset,
                    top: top - offset,
                    width: containerSize,
                    height: containerSize,
                    pointerEvents: "none",
                    zIndex: 25,
                    overflow: "visible",
                  }}
                >
                  <svg
                    width="100%"
                    height="100%"
                    viewBox={`0 0 ${containerSize} ${containerSize}`}
                    style={{ display: "block", overflow: "visible" }}
                  >
                    <circle
                      cx={containerSize / 2}
                      cy={containerSize / 2}
                      r={youRadiusPx}
                      fill="var(--color-neutral-50)"
                      stroke="var(--color-border-subtle)"
                      strokeWidth={1.5}
                      style={{
                        filter: "drop-shadow(0 4px 8px rgba(0, 0, 0, 0.15))",
                      }}
                    />
                  </svg>
                </div>
              );
            })()}

          {/* Buttons */}
          {(["green", "blue", "orange"] as Color[]).map((c) => (
            <NodeButtonOverlay key={`btn-first-${c}`} layer="first" color={c} />
          ))}
          {(["green", "blue", "orange"] as Color[]).map((c) =>
            activeColor === c ? (
              <NodeButtonOverlay
                key={`btn-second-${c}`}
                layer="second"
                color={c}
              />
            ) : null,
          )}
          {activeColor && (
            <NodeButtonOverlay layer="third" color={activeColor} />
          )}

          {/* Floating previous token */}
          {/* <PrevMovingOverlay /> */}

          {/* ===== History dock: only after first explore ===== */}
          {/* Shows current job (gray) + max 3 most recent colored nodes */}
          {(() => {
            if (nav.index === 0) return null; // no dock at Z0

            const all = getDockTokens(nav.history, nav.index);
            if (!all.length) return null;

            // Separate gray (current job) and colored tokens
            const grayToken = all.find((t) => t.kind === "gray");
            const coloredTokens = all
              .filter((t) => t.kind === "colored")
              .sort((a, b) => a.index - b.index);

            // Check if we have 3 colored nodes (max)
            const hasMaxColoredNodes =
              coloredTokens.length === MAX_COLORED_DOCK_NODES;

            // Use consistent spacing for colored nodes (responsive)
            // Convert screen pixels to SVG coordinates
            const scale = getScale();
            const dx = getDockDxPixels(viewportWidth) / scale;
            const nodeSize = getNodeSize();
            const nodeRadius = nodeSize / 2;

            // Gap between colored nodes and gray/avatar (responsive: 1440->36px, 1920->64px)
            const gapPixels = getDockGapPixels(viewportWidth);
            const grayToColoredGap = gapPixels; // screen pixels for edge-to-edge gap

            // Calculate first slot position based on responsive gap from avatar
            // The rightmost colored node edge should be gapPixels away from avatar left edge
            const youAvatarRadius = getYouSvgRadius();
            const youAvatarLeftEdge = YOU.x - youAvatarRadius;
            // firstSlotX is the center of rightmost colored node
            // rightmost node right edge = firstSlotX + nodeRadius/scale
            // gap = youAvatarLeftEdge - (firstSlotX + nodeRadius/scale) = gapPixels/scale
            // so: firstSlotX = youAvatarLeftEdge - gapPixels/scale - nodeRadius/scale
            const firstSlotX =
              youAvatarLeftEdge - gapPixels / scale - nodeRadius / scale;
            const firstPos = { x: firstSlotX, y: DOCK.firstSlot.y };

            // Calculate positions based on whether we have max colored nodes
            let grayNodeX: number;
            let coloredStartX: number;

            if (hasMaxColoredNodes && grayToken) {
              // When 3 colored nodes: gray is separated by 36px dashed line
              // Colored nodes start from firstPos.x and go left
              coloredStartX = firstPos.x - (coloredTokens.length - 1) * dx;
              // Gray node is 36px to the left of the leftmost colored node (edge to edge)
              grayNodeX = coloredStartX - grayToColoredGap - nodeSize;
            } else {
              // Normal layout: all nodes together
              const totalTokens = (grayToken ? 1 : 0) + coloredTokens.length;
              const leftmostX = firstPos.x - (totalTokens - 1) * dx;
              grayNodeX = grayToken ? leftmostX : firstPos.x;
              coloredStartX = grayToken ? leftmostX + dx : leftmostX;
            }

            // baseline to leftmost chip (colored node when max, otherwise gray or colored)
            const youRadius = getYouSvgRadius();
            // When at max colored nodes with gray, baseline only goes to leftmost colored node
            // The gap between colored and gray will be dashed line
            const leftmostX =
              hasMaxColoredNodes && grayToken
                ? coloredStartX
                : grayToken
                  ? grayNodeX
                  : coloredStartX;
            const { left: x1, top: y } = toClient(
              YOU.x - youRadius,
              firstPos.y,
            );
            const { left: x2 } = toClient(leftmostX, firstPos.y);

            // For the dashed line between gray and colored nodes
            const { left: grayRightEdgeX } = toClient(
              grayNodeX + nodeRadius,
              firstPos.y,
            );
            const { left: coloredLeftEdgeX } = toClient(
              coloredStartX - nodeRadius,
              firstPos.y,
            );

            return (
              <>
                {/* Baseline from YOU to leftmost chip */}
                <svg
                  style={{
                    position: "absolute",
                    left: 0,
                    top: 0,
                    width: "100%",
                    height: "100%",
                    pointerEvents: "none",
                    zIndex: 23,
                  }}
                >
                  {/* Main baseline */}
                  <line
                    x1={x1}
                    y1={y}
                    x2={x2}
                    y2={y}
                    stroke="var(--color-neutral-300)"
                    strokeWidth="2"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                  />

                  {/* Dashed line between gray and colored nodes when at max */}
                  {hasMaxColoredNodes && grayToken && (
                    <line
                      x1={grayRightEdgeX}
                      y1={y}
                      x2={coloredLeftEdgeX}
                      y2={y}
                      stroke="var(--color-neutral-300)"
                      strokeWidth="2"
                      strokeDasharray="4 4"
                      vectorEffect="non-scaling-stroke"
                    />
                  )}
                </svg>

                {/* Gray node (current job) */}
                {grayToken &&
                  (() => {
                    const isPopping = poppingIndex === grayToken.index;
                    if (isPopping) return null;

                    const onClick = () => {
                      const steps = nav.index - grayToken.index;
                      if (steps > 0) handleBackSteps(steps);
                    };

                    const { left, top } = toClient(grayNodeX, firstPos.y);
                    const isGrayHovered = hoveredDockIndex === "gray";
                    // Gray text visibility logic:
                    // - Gray alone (no colored nodes): always show
                    // - Gray separated by dashed line (3 colored nodes): always show
                    // - Gray next to 1 or 2 colored nodes: only show on hover
                    const grayIsAlone = coloredTokens.length === 0;
                    const grayIsSeparated = hasMaxColoredNodes; // 3 colored nodes = dashed line
                    const showGrayText =
                      grayIsAlone || grayIsSeparated || isGrayHovered;
                    const grayVariant = isGrayHovered
                      ? "back-gray-circle-glow"
                      : "back-gray-circle";
                    const half = nodeSize / 2;

                    return (
                      <div
                        key={`dock-gray-${grayToken.index}`}
                        style={{
                          position: "absolute",
                          left: left - half,
                          top: top - half,
                          width: nodeSize,
                          height: nodeSize,
                          zIndex: 24,
                        }}
                      >
                        {/* Gray node title label — 120×45 below node, font 26.67% of height */}
                        <div
                          style={{
                            position: "absolute",
                            left: "50%",
                            top: "100%",
                            transform: "translateX(-50%)",
                            marginTop: 8,
                            opacity: showGrayText ? 1 : 0,
                            transition: "opacity 150ms ease",
                            pointerEvents: "none",
                            width: labelWidthPx,
                            height: labelHeightPx,
                            fontSize: labelHeightPx,
                            display: "flex",
                            alignItems: "flex-start",
                            justifyContent: "center",
                          }}
                        >
                          <span
                            style={{
                              color: "var(--color-text-primary)",
                              textAlign: "center",
                              fontFamily: "var(--typography-font-family-body)",
                              fontSize: getRoleLabelFontSizePx(),
                              fontStyle: "normal",
                              fontWeight: 500,
                              lineHeight: "normal",
                            }}
                          >
                            {staticCurrentTitle}
                          </span>
                        </div>
                        <div
                          className="w-full h-full flex items-center justify-center"
                          style={{
                            transform: isGrayHovered
                              ? "translateY(-12px)"
                              : "translateY(0)",
                            transition: "transform 150ms ease",
                          }}
                        >
                          <Button
                            variant={grayVariant as ButtonVariant}
                            style={{
                              width: `${nodeSize}px`,
                              height: `${nodeSize}px`,
                              minWidth: `${nodeSize}px`,
                              minHeight: `${nodeSize}px`,
                              maxWidth: `${nodeSize}px`,
                              maxHeight: `${nodeSize}px`,
                              boxShadow: isGrayHovered
                                ? "0px 0px 12px 2px var(--color-neutral-300)"
                                : "none",
                            }}
                            className="rounded-full !w-auto !h-auto"
                            onClick={(e: React.MouseEvent) => {
                              e.stopPropagation();
                              onClick();
                            }}
                            onMouseEnter={() => setHoveredDockIndex("gray")}
                            onMouseLeave={() => setHoveredDockIndex(null)}
                          />
                        </div>
                      </div>
                    );
                  })()}

                {/* Colored chips (left→right, closer to YOU) */}
                {coloredTokens.map((t, i) => {
                  const chipX = coloredStartX + i * dx;
                  const chipY = firstPos.y;

                  const isPopping = poppingIndex === t.index;
                  if (isPopping) return null;

                  const onClick = () => {
                    const steps = nav.index - t.index;
                    if (steps > 0) handleBackSteps(steps);
                  };

                  const { left, top } = toClient(chipX, chipY);
                  const isHovered = hoveredDockIndex === t.index;
                  // Use glow variant when hovered
                  const variant = isHovered
                    ? getBackButtonGlowVariant(t.lane ?? "green")
                    : getBackButtonVariant(t.lane ?? "green");
                  const half = nodeSize / 2;

                  return (
                    <div
                      key={`dock-colored-${t.index}`}
                      style={{
                        position: "absolute",
                        left: left - half,
                        top: top - half,
                        width: nodeSize,
                        height: nodeSize,
                        zIndex: 25 + i,
                      }}
                    >
                      {/* Job title label — 120×45 below node, font 26.67% of height */}
                      <div
                        style={{
                          position: "absolute",
                          left: "50%",
                          top: "100%",
                          transform: "translateX(-50%)",
                          marginTop: 8,
                          opacity: isHovered ? 1 : 0,
                          transition: "opacity 150ms ease",
                          pointerEvents: "none",
                          width: labelWidthPx,
                          height: labelHeightPx,
                          fontSize: labelHeightPx,
                          display: "flex",
                          alignItems: "flex-start",
                          justifyContent: "center",
                        }}
                      >
                        <span
                          style={{
                            color: "var(--color-text-primary)",
                            textAlign: "center",
                            fontFamily: "var(--typography-font-family-body)",
                            fontSize: getRoleLabelFontSizePx(),
                            fontStyle: "normal",
                            fontWeight: 500,
                            lineHeight: "normal",
                          }}
                        >
                          {nav.history[t.index]?.exploredTitle ??
                            nav.history[t.index]?.youTitle ??
                            ""}
                        </span>
                      </div>
                      <div
                        className="w-full h-full flex items-center justify-center"
                        style={{
                          transform: isHovered
                            ? "translateY(-12px)"
                            : "translateY(0)",
                          transition: "transform 150ms ease",
                        }}
                        onMouseEnter={() => setHoveredDockIndex(t.index)}
                        onMouseLeave={() => setHoveredDockIndex(null)}
                      >
                        <Button
                          variant={variant}
                          style={{
                            width: `${nodeSize}px`,
                            height: `${nodeSize}px`,
                            minWidth: `${nodeSize}px`,
                            minHeight: `${nodeSize}px`,
                            maxWidth: `${nodeSize}px`,
                            maxHeight: `${nodeSize}px`,
                            boxShadow: isHovered
                              ? `0px 0px 12px 2px ${BRAND[t.lane ?? "green"].stroke}`
                              : "none",
                          }}
                          className="rounded-full !w-auto !h-auto"
                          onClick={(e: React.MouseEvent) => {
                            e.stopPropagation();
                            onClick();
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </>
            );
          })()}

          {/* Floating previous token - MOVE THIS HERE (after dock chips) */}
          <PrevMovingOverlay />

          {/* Popping token animation */}
          <PoppingOverlay />

          {/* Explore box (only after explore) */}
          {exploreBox}

          {/* Active role card */}
          {activeCard && !moving && (
            <RoleCardOverlay
              layer={activeCard.layer}
              color={activeCard.color}
            />
          )}
        </div>
      </div>

      {/* Expanded overlay - rendered outside transformed wrapper so z-index wins over prompt (stacking context fix) */}
      {expanded && !moving && (
        <div
          className="fixed z-[1300]"
          style={{ top: 0, bottom: 0, left: `${navbarLeft}px`, right: 0 }}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => {
              setExpanded(null);
              setYouGlowColor(null);
            }}
            aria-hidden
          />

          <div
            className="pointer-events-none absolute inset-x-0 flex justify-center"
            style={{
              top: (() => {
                const useSmallVariant = isSmallHeight;
                const cardHeight = useSmallVariant
                  ? 650
                  : isDesktop
                    ? 792
                    : 650;
                const reservedBottomForPrompt = 220;
                const spaceAboveTextArea =
                  viewportHeight - reservedBottomForPrompt;
                // Center card between top of screen and top of text area (so on resize it stays centered)
                const centeredTop = (spaceAboveTextArea - cardHeight) / 2;
                return Math.max(0, centeredTop);
              })(),
            }}
          >
            <div
              className="pointer-events-auto outline-none"
              onClick={(e) => e.stopPropagation()}
            >
              {(() => {
                const _j = currentJob(expanded!.layer, expanded!.color);
                const expandedJobId = _j?.jobId ?? null;
                const colorBarMap: Record<Color, "green" | "blue" | "yellow"> =
                  {
                    green: "green",
                    blue: "blue",
                    orange: "yellow",
                  };
                const expandedVariant = isSmallHeight
                  ? "laptop-expanded"
                  : isDesktop
                    ? "desktop-expanded"
                    : "laptop-expanded";

                if (!expandedData) return null;

                // Compare with other roles: current role (grey) + other lane roles
                const currentRoleId = nav.current?.youJobId;
                const currentRoleMeta =
                  currentRoleId && currentRoleId !== "you:start"
                    ? metaCache[currentRoleId]
                    : undefined;
                const currentRole = {
                  title: staticCurrentTitle,
                  salary:
                    currentRoleMeta?.salaryAmount &&
                    currentRoleMeta.salaryAmount !== "0" &&
                    currentRoleMeta.salaryAmount !== "—"
                      ? `${currentRoleMeta.salaryAmount}K`
                      : "—",
                };
                const compareLayerIdx = idxForLayer(expanded!.layer);
                const compareRoles: Array<{
                  title: string;
                  salary: string;
                  timeToRole: string;
                  color: "green" | "yellow" | "blue";
                  jobId: string;
                }> = [];
                const allLanes: Color[] = ["green", "blue", "orange"];
                for (const laneColor of allLanes) {
                  if (laneColor === expanded!.color) continue;
                  const lane = nav.current?.lanes[laneColor];
                  const otherJob = lane?.visible?.[compareLayerIdx];
                  if (otherJob) {
                    const meta = metaCache[otherJob.jobId];
                    compareRoles.push({
                      title: otherJob.title,
                      salary:
                        meta?.salaryAmount &&
                        meta.salaryAmount !== "0" &&
                        meta.salaryAmount !== "—"
                          ? `${meta.salaryAmount}K`
                          : "—",
                      timeToRole:
                        meta?.totalYears != null && meta.totalYears > 0
                          ? formatTimeToRole(meta.totalYears, false)
                          : "—",
                      color: colorBarMap[laneColor],
                      jobId: otherJob.jobId,
                    });
                  }
                }

                return (
                  <RoleCard
                    variant={expandedVariant}
                    roleTitle={expandedData.roleTitle}
                    salary={
                      expandedData.salaryAmount === "—" ||
                      !expandedData.salaryAmount ||
                      expandedData.salaryAmount === "0"
                        ? "—"
                        : `${expandedData.salaryAmount}K`
                    }
                    matchPercent={expandedData.matchPercent}
                    timeToRole={
                      expandedData.totalYears != null &&
                      expandedData.totalYears > 0
                        ? formatTimeToRole(expandedData.totalYears, false)
                        : "—"
                    }
                    certificate={expandedData.certificate}
                    colorBar={colorBarMap[expanded!.color]}
                    providers={expandedData.providersCount ?? 0}
                    isLoading={isExpandedLoading}
                    currentRole={currentRole}
                    compareRoles={
                      compareRoles.length > 0 ? compareRoles : undefined
                    }
                    description={
                      expandedData.description ?? "No description available"
                    }
                    requirements={expandedData.requirements ?? []}
                    education={expandedData.education ?? []}
                    certifications={expandedData.certifications ?? []}
                    keySkills={expandedData.keySkillsMatch ?? []}
                    avgTimeToRole={expandedData.avgTimeToNextRole ?? "—"}
                    careerProgression={
                      expandedData.careerProgression ?? [
                        {
                          roleTitle: staticCurrentTitle,
                          isCurrent: true,
                        },
                        {
                          roleTitle: expandedData.roleTitle,
                          isCompleted: false,
                        },
                      ]
                    }
                    jobMatchesDisabled={true}
                    onJobMatches={() => {
                      const roleId = currentJob(
                        expanded!.layer,
                        expanded!.color,
                      )?.jobId;
                      if (roleId) goToJobMatches(roleId);
                    }}
                    onCompare={async () => {
                      const j = currentJob(expanded!.layer, expanded!.color);
                      if (!j || !expandedData) return;
                      await openComparePopup(j, expandedData, expanded!.color);
                    }}
                    onCompareRole={async (clickedSidebarRole) => {
                      if (!clickedSidebarRole.jobId || !expandedData) return;
                      const currentRoleId = nav.current?.youJobId;
                      let currentRoleMeta: RoleMeta | undefined;
                      if (currentRoleId && currentRoleId !== "you:start") {
                        currentRoleMeta = metaCache[currentRoleId];
                      }
                      const currentRole: CompareRole = {
                        roleTitle: staticCurrentTitle,
                        salary:
                          currentRoleMeta?.salaryAmount &&
                          currentRoleMeta.salaryAmount !== "0" &&
                          currentRoleMeta.salaryAmount !== "—"
                            ? `${currentRoleMeta.salaryAmount}K`
                            : "—",
                        color: "gray",
                        requirements:
                          currentRoleMeta?.extras?.requirements ?? [],
                        education:
                          currentRoleMeta?.extras?.education?.map(
                            (e) => e.text,
                          ) ?? [],
                        certifications:
                          currentRoleMeta?.extras?.certifications?.map(
                            (c) => c.text,
                          ) ?? [],
                        keySkills:
                          currentRoleMeta?.extras?.keySkillsMatch?.map(
                            (s) => s.label,
                          ) ?? [],
                      };
                      const meta = metaCache[clickedSidebarRole.jobId];
                      const clickedRole: CompareRole = {
                        id: clickedSidebarRole.jobId,
                        roleTitle: clickedSidebarRole.title,
                        salary: clickedSidebarRole.salary,
                        timeToRole: clickedSidebarRole.timeToRole,
                        color: clickedSidebarRole.color,
                        requirements: meta?.extras?.requirements ?? [],
                        education:
                          meta?.extras?.education?.map((e) => e.text) ?? [],
                        certifications:
                          meta?.extras?.certifications?.map((c) => c.text) ??
                          [],
                        keySkills:
                          meta?.extras?.keySkillsMatch?.map((s) => s.label) ??
                          [],
                      };
                      const expandedAsCompareRole: CompareRole = {
                        id: currentJob(expanded!.layer, expanded!.color)?.jobId,
                        roleTitle: expandedData.roleTitle,
                        salary:
                          expandedData.salaryAmount === "—" ||
                          !expandedData.salaryAmount ||
                          expandedData.salaryAmount === "0"
                            ? "—"
                            : `${expandedData.salaryAmount}K`,
                        timeToRole:
                          expandedData.totalYears != null &&
                          expandedData.totalYears > 0
                            ? formatTimeToRole(expandedData.totalYears, false)
                            : "—",
                        color: colorBarMap[expanded!.color],
                        requirements: expandedData.requirements ?? [],
                        education:
                          expandedData.education?.map((e) => e.text) ?? [],
                        certifications:
                          expandedData.certifications?.map((c) => c.text) ?? [],
                        keySkills:
                          expandedData.keySkillsMatch?.map((s) => s.label) ??
                          [],
                      };
                      const otherSidebarRoles = compareRoles.filter(
                        (r) => r.jobId !== clickedSidebarRole.jobId,
                      );
                      const availableRoles: CompareRole[] = [
                        ...otherSidebarRoles.map((r) => {
                          const m = metaCache[r.jobId];
                          return {
                            id: r.jobId,
                            roleTitle: r.title,
                            salary: r.salary,
                            timeToRole: r.timeToRole,
                            color: r.color,
                            requirements: m?.extras?.requirements ?? [],
                            education:
                              m?.extras?.education?.map((e) => e.text) ?? [],
                            certifications:
                              m?.extras?.certifications?.map((c) => c.text) ??
                              [],
                            keySkills:
                              m?.extras?.keySkillsMatch?.map((s) => s.label) ??
                              [],
                          };
                        }),
                        expandedAsCompareRole,
                      ];
                      setCompareCurrentRole(currentRole);
                      setCompareSelectedRoles([clickedRole]);
                      setCompareAvailableRoles(availableRoles);
                      setExpanded(null);
                      setIsCompareOpen(true);
                    }}
                    onSeeDetails={() => {}}
                    exploreDisabled={true}
                    exploreNoMoreHint={
                      !!expandedJobId && noZPlus1RoleIds.has(expandedJobId)
                    }
                    onExploreButtonHover={() => {
                      if (expandedJobId) checkZPlus1ForNode(expandedJobId);
                    }}
                    onExplore={() =>
                      handleExplore(expanded!.color, expanded!.layer)
                    }
                  />
                );
              })()}
            </div>
          </div>
        </div>
      )}

      {/* Prompt Flow Section - Below career map; when card is expanded, keep above overlay so textarea stays enabled */}
      <div
        style={{
          position: "fixed",
          bottom: "36px",
          left: `${navbarLeft}px`,
          right: 0,
          display: "flex",
          justifyContent: "center",
          zIndex: expanded || isCompareOpen ? 1400 : 30,
          pointerEvents: "none",
        }}
      >
        <div style={{ pointerEvents: "auto" }}>
          <PromptFlow
            size="compact"
            enableAutoText={true}
            onPromptAction={handlePromptAction}
          />
        </div>
      </div>

      {/* Compare Popup */}
      {compareCurrentRole && (
        <ComparePopup
          isOpen={isCompareOpen}
          onClose={() => {
            setIsCompareOpen(false);
            setCompareSelectedRoles([]);
          }}
          variant={isDesktop ? "desktop" : "laptop"}
          currentRole={compareCurrentRole}
          selectedRoles={compareSelectedRoles}
          availableRoles={compareAvailableRoles}
          onSelectRole={(role) => {
            // Add the new role to selectedRoles array
            setCompareSelectedRoles((prev) => [...prev, role]);
          }}
          onRemoveRole={(index) => {
            // Remove the role at the specified index
            setCompareSelectedRoles((prev) =>
              prev.filter((_, i) => i !== index),
            );
          }}
          onMapJourney={() => {
            setIsCompareOpen(false);
            // Navigate or trigger journey mapping
          }}
        />
      )}
    </div>
  );
}

export default CareerMap;
