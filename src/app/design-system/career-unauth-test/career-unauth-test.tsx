// features/webapp/components/career-unauth.tsx
"use client";

import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type RefObject,
} from "react";
import Button from "../../../components/ui/Button";
import { RoleCard } from "../../../components/ui/role-cards";
import { useSignup } from "../../features/webapp/components/signupModal";
import { PromptFlow } from "../../features/webapp/components/prompt-unauth";

/* ============================
   Types
============================ */
type ButtonVariant = NonNullable<ComponentProps<typeof Button>["variant"]>;
type Color = "green" | "blue" | "orange";
type Layer = "first" | "second" | "third";

type Job = { jobId: string; title: string; color: Color; layer: Layer };

// Progression types matching backend structure
type VerticalProgression = {
  roleId: string;
  title: string;
};

type LateralProgression = {
  roleId: string;
  title: string;
};

type AlternateProgression = {
  roleId: string;
  title: string;
};

// Legacy type for backward compatibility during migration
type CareerPathStep = {
  roleId: string;
  title: string;
};

type CareerPathResponse = {
  rootPostgresId: string;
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

type RoleDataResponse = {
  postgresId: string;
  roleTitle: string;
  avgSalary: number;
  matchPercentage: number;
  yearsToTransition: number;
  progressionType: string;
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
};

type RoleMeta = {
  salaryAmount: string;
  matchPercent?: number;
  certificate?: string;
  completedYears?: number;
  totalYears?: number;
  extras?: {
    certifications?: { text: string; matched: boolean }[];
    description?: string;
    requirements?: { text: string; matched: boolean }[];
    education?: string[];
    avgTimeToNextRole?: string;
    keySkillsMatch?: { label: string; matched: boolean }[];
  };
};

type RoleData = {
  roleTitle: string;
  salaryAmount: string;
  matchPercent: number;
  certificate: string;
  completedYears: number;
  totalYears: number;
  color: Color;
  certifications?: { text: string; matched: boolean }[];
  description?: string;
  requirements?: { text: string; matched: boolean }[];
  education?: string[];
  avgTimeToNextRole?: string;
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

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "/api";
const DESKTOP_BREAKPOINT = 1920; // desktop breakpoint (design tokens)

async function api<T>(path: string): Promise<T | null> {
  const isAbsolute = /^https?:\/\//i.test(path);
  const useSameOrigin = path.startsWith("/api/");
  const url = isAbsolute ? path : useSameOrigin ? path : `${API_BASE}${path}`;
  try {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) {
      console.error(`[API Error] ${res.status} ${res.statusText}: ${path}`);
      return null;
    }
    return (await res.json()) as T;
  } catch (error) {
    console.error(`[API Error] Failed to fetch ${path}:`, error);
    return null;
  }
}

const getCareerPath = (
  pathId: string,
  progressionType: string,
  simulationMode: string = "role_card",
) =>
  api<CareerPathResponse>(
    `/api/careerpathing/paths?path_id=${encodeURIComponent(pathId)}&progression_type=${encodeURIComponent(progressionType)}&simulation_mode=${encodeURIComponent(simulationMode)}`,
  );

const getRoleDetails = (
  sourcePostgresId: string,
  expandedRoleId: string,
  progressionType: string,
  expanded: boolean = false,
  simulatedRoleIds?: string[],
  zState?: number,
  dropdownBool: boolean = false,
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

  return api<ExpandedRoleDataResponse>(
    `/api/careerpathing/paths/roles?${params.toString()}`,
  );
};

// Helper functions for data validation
const isValidRoleId = (roleId: string | null | undefined): boolean => {
  return Boolean(roleId && roleId.trim().length > 0 && roleId !== "null");
};

const sanitizeTitle = (title: string | null | undefined): string => {
  if (!title || title.trim().length === 0 || title === "null") {
    return "—";
  }
  return title.trim();
};

const YOU = { x: 343, y: 300 };
const YOU_RADIUS = 60; // 120px diameter (matching auth career-map)

const BRAND: Record<
  Color,
  { stroke: string; btn: { normal: ButtonVariant; solid: ButtonVariant } }
> = {
  green: {
    stroke: "#9CBB8F",
    btn: { normal: "pathway-green-white", solid: "pathway-green" },
  },
  blue: {
    stroke: "#8CB5E1",
    btn: { normal: "pathway-blue-white", solid: "pathway-blue" },
  },
  orange: {
    stroke: "#FFDD73",
    btn: { normal: "pathway-yellow-white", solid: "pathway-yellow" },
  },
};

const CARD_POS = {
  first: {
    green: { x: 500, y: -30 },
    blue: { x: 497, y: 130 },
    orange: { x: 501, y: 297 },
  },
  second: {
    green: { x: 696, y: 340 },
    blue: { x: 696, y: -90 },
    orange: { x: 700, y: 130 },
  },
  third: {
    green: { x: 900, y: 130 },
    blue: { x: 900, y: 130 },
    orange: { x: 900, y: 130 },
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

const MOCK_JOBS: Record<Color, string[]> = {
  green: [
    "Pediatric Charge Nurse",
    "Pediatric Nurse Manager",
    "Pediatric Unit Director",
  ],
  blue: ["Emergency Room Nurse", "ICU Nurse", "Neonatal Nurse"],
  orange: ["Nurse Educator", "Nurse Researcher", "Nurse Administrator"],
};

// Role-specific career path data based on roleId from campaign page
type RoleCareerPathData = {
  currentRole: string;
  greenNodes: [string, string, string]; // first, second, third layer
  blueNodes: [string, string, string];
  orangeNodes: [string, string, string];
};

const ROLE_CAREER_PATHS: Record<string, RoleCareerPathData> = {
  "physician-assistant": {
    currentRole: "Physician Assistant",
    greenNodes: [
      "Manager of Advanced Practices",
      "Executive Director of Advanced Practices",
      "Chief Advanced Practices Officer",
    ],
    blueNodes: [
      "CME Content Reviewer",
      "Lead Physician Assistant",
      "Director of PA Services",
    ],
    orangeNodes: [
      "Epic Analyst",
      "Clinical Research PA",
      "Healthcare Administrator",
    ],
  },
  "aesthetic-nurse": {
    currentRole: "Aesthetic Nurse",
    greenNodes: [
      "Aesthetic Nurse Practitioner",
      "Aesthetic Injector",
      "Medical Spa Director",
    ],
    blueNodes: ["Plastic SurgeryNurse", "Lateral Role #2", "Lateral Role #3"],
    orangeNodes: [
      "Brand Clinical Advisor",
      "Alternate Role #2",
      "Alternate Role #3",
    ],
  },
  "travel-rn": {
    currentRole: "Travel RN",
    greenNodes: [
      "Senior Travel Nurse",
      "Travel Nurse Manager",
      "Director of Travel Nursing",
    ],
    blueNodes: [
      "Specialty Travel Nurse",
      "Travel Nurse Coordinator",
      "Regional Travel Director",
    ],
    orangeNodes: [
      "Travel Nurse Educator",
      "Recruitment Specialist",
      "Healthcare Staffing Director",
    ],
  },
  "nurse-practitioner": {
    currentRole: "Nurse Practitioner",
    greenNodes: [
      "Advanced Nurse Practitioner",
      "NP Program Director",
      "Chief Nursing Officer",
    ],
    blueNodes: [
      "Child & Adolescent Psychiatric NP",
      "Telehealth Nurse Practitioner",
      "Behavioral Nurse Practitioner",
    ],
    orangeNodes: [
      "Clinical Informatics Specialist",
      "Clinical Researcher",
      "Healthcare Executive",
    ],
  },
  "icu-nurse": {
    currentRole: "ICU Nurse",
    greenNodes: [
      "ICU Charge Nurse",
      "ICU Nurse Manager",
      "Critical Care Director",
    ],
    blueNodes: ["PCU RN", "Emergency Department RN", "Oncology RN"],
    orangeNodes: [
      "Clinical Research Coordinator",
      "Critical Care Researcher",
      "Healthcare Administrator",
    ],
  },
  "registered-nurse": {
    currentRole: "Registered Nurse",
    greenNodes: [
      "Pediatric Charge Nurse",
      "Nurse Manager",
      "Director of Nursing",
    ],
    blueNodes: ["Pediatric RN", "Nursing Supervisor", "Chief Nursing Officer"],
    orangeNodes: [
      "Clinical Research Associate",
      "Drug Safety Associate",
      "Clinical/Drug Safety Scientist",
    ],
  },
  "staff-rn": {
    currentRole: "Staff RN",
    greenNodes: ["Charge Nurse", "Unit Manager", "Nursing Director"],
    blueNodes: ["NICU RN", "Department Supervisor", "Director of Patient Care"],
    orangeNodes: [
      "Clinical Systems Analyst",
      "Clinical Informatics Specialist",
      "Senior Clinical Analyst",
    ],
  },
};

const toId = (title: string, color: Color) =>
  `${color}:${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

function buildZ0(
  pathData?: { color: Color; steps: CareerPathStep[] }[],
): ZState {
  const mkLane = (color: Color, steps?: CareerPathStep[]): LaneBucket => {
    // Use API data - create jobs for available progressions (up to 3)
    if (steps && steps.length > 1) {
      const jobs: Job[] = [];

      // steps[0] is the root role, steps[1+], steps[2+], steps[3+] are progressions
      for (let i = 1; i < Math.min(steps.length, 4); i++) {
        const step = steps[i];
        if (
          step &&
          isValidRoleId(step.roleId) &&
          step.title &&
          step.title !== "—"
        ) {
          const layer: Layer = i === 1 ? "first" : i === 2 ? "second" : "third";
          jobs.push({
            jobId: step.roleId,
            title: sanitizeTitle(step.title),
            color,
            layer,
          });
        }
      }

      // Return jobs if we have at least one valid progression
      if (jobs.length > 0) {
        return { color, visible: jobs };
      }
    }

    // No API data available - return empty lane
    return { color, visible: [] };
  };

  const firstPath = pathData?.find((p) => p.steps.length >= 1);
  const currentRoleTitle = firstPath?.steps[0]?.title ?? "Current Role";

  const lanes: Record<Color, LaneBucket> = {
    green: mkLane("green", pathData?.find((p) => p.color === "green")?.steps),
    blue: mkLane("blue", pathData?.find((p) => p.color === "blue")?.steps),
    orange: mkLane(
      "orange",
      pathData?.find((p) => p.color === "orange")?.steps,
    ),
  };

  return {
    id: "0:you:start",
    z: 0,
    youJobId: "you:start",
    youTitle: currentRoleTitle,
    lanes,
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

function useViewportScale() {
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const updateScale = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;

      const widthScale = width / 1440;

      // Reserve space for prompt bar (it's fixed at bottom now)
      // Prompt bar ~150px (scaled compact), bottom padding 36px, top padding ~50px
      const reservedHeight = 250;
      const availableHeight = height - reservedHeight;

      // SVG viewBox height is 540 (from viewBox="260 30 880 540")
      // Target a max height of about 70% of available space
      const targetSvgHeight = availableHeight * 0.7;
      const heightScale = targetSvgHeight / 540;

      const combinedScale = Math.min(widthScale, heightScale);
      setScale(Math.max(0.5, Math.min(1, combinedScale)));
    };

    updateScale();
    window.addEventListener("resize", updateScale);
    return () => window.removeEventListener("resize", updateScale);
  }, []);

  return scale;
}

function useSvgMapper(
  svgRef: RefObject<SVGSVGElement | null>,
  wrapperRef: RefObject<HTMLDivElement | null>,
): {
  toClient: (x: number, y: number) => { left: number; top: number };
  getScale: () => number;
} {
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

function usePreSignupGate(maxAllowedClicks = 4, onOpenSignup?: () => void) {
  const [signUpPromptShown, setSignUpPromptShown] = useState(false);
  const [allowedClickCount, setAllowedClickCount] = useState(0);

  const openPrompt = () => {
    if (onOpenSignup) onOpenSignup();
    setSignUpPromptShown(true);
  };
  const closePrompt = () => setSignUpPromptShown(false);

  function guarded(kind: "allowed" | "gated", onPass: () => void): boolean {
    if (kind === "gated") {
      openPrompt();
      return false;
    }
    if (signUpPromptShown) {
      openPrompt();
      return false;
    }
    const next = allowedClickCount + 1;
    if (next >= maxAllowedClicks) {
      setAllowedClickCount(maxAllowedClicks);
      openPrompt();
      return false;
    }
    setAllowedClickCount(next);
    onPass();
    return true;
  }

  return {
    signUpPromptShown,
    openPrompt,
    closePrompt,
    allowedClickCount,
    guarded,
  };
}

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
        : "#8D8D8D";

  return (
    <circle
      cx={center.x}
      cy={center.y}
      r={radius}
      stroke={stroke}
      strokeOpacity="0.6"
      strokeWidth="3"
      fill="white"
      fillOpacity={1}
      opacity={1}
      vectorEffect="non-scaling-stroke"
    />
  );
}

// Split text into lines of 2 words each
function splitByTwoWords(txt: string): string[] {
  const parts = txt.split(" ");
  const lines: string[] = [];
  for (let i = 0; i < parts.length; i += 2) {
    lines.push(parts.slice(i, i + 2).join(" "));
  }
  return lines;
}

export default function CareerMapPreSignup({
  maxFreeInteractions = 4,
  onOpenSignup,
  visiblePathway = "green",
  startingPathId = "c188f7bf-82d4-430d-9a53-0728f59d1136",
  roleId = "registered-nurse",
}: {
  maxFreeInteractions?: number;
  onOpenSignup?: () => void;
  visiblePathway?: Color;
  startingPathId?: string;
  roleId?: string;
}) {
  // Get role-specific career path data (with guaranteed fallback)
  const defaultRoleData = ROLE_CAREER_PATHS["registered-nurse"]!;
  const roleCareerPath: RoleCareerPathData =
    ROLE_CAREER_PATHS[roleId] ?? defaultRoleData;
  const { open } = useSignup();
  const { guarded } = usePreSignupGate(
    maxFreeInteractions,
    onOpenSignup ?? (() => open({ source: "career-map" })),
  );
  const nav = useZNavigator(buildZ0());
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const { toClient, getScale } = useSvgMapper(svgRef, wrapperRef);

  // Calculate SVG radius for ghost nodes based on viewport width and SVG scale
  const getSvgNodeRadius = () => {
    const targetPixelSize = getNodeSize();
    const scale = getScale();
    // Convert pixel size to SVG coordinate radius
    // radius = (diameter / 2) / scale
    return targetPixelSize / 2 / scale;
  };

  // Calculate SVG radius for YOU node (user avatar) - fixed 120px diameter
  const getYouSvgRadius = () => {
    const targetPixelRadius = 60; // 120px diameter / 2
    const scale = getScale();
    return targetPixelRadius / scale;
  };

  const [activeColor, setActiveColor] = useState<Color | null>(visiblePathway);
  const [activeCard, setActiveCard] = useState<{
    layer: Layer;
    color: Color;
  } | null>(null);
  const [expanded, setExpanded] = useState<{
    data: RoleData;
    layer: Layer;
  } | null>(null);

  const [moving] = useState<null | {
    color: Color;
    layer: Layer;
    pos: { x: number; y: number };
  }>(null);

  const [animating] = useState(false);
  const [progressionType] = useState<string>("vertical");
  const [pathsLoaded, setPathsLoaded] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const [viewportHeight, setViewportHeight] = useState(0);
  const [viewportWidth, setViewportWidth] = useState(1440);
  const [isSmallHeight, setIsSmallHeight] = useState(false);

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

  // Calculate node size based on viewport width (matching auth career-map)
  // 1440px -> 52px, 1920px -> 60px (linear interpolation)
  const getNodeSize = () => {
    const minWidth = 1440;
    const maxWidth = 1920;
    const minSize = 52;
    const maxSize = 60;

    if (viewportWidth <= minWidth) return minSize;
    if (viewportWidth >= maxWidth) return maxSize;

    return (
      minSize +
      ((viewportWidth - minWidth) * (maxSize - minSize)) / (maxWidth - minWidth)
    );
  };

  const closeOverlays = () => {
    setActiveCard(null);
    setExpanded(null);
  };

  useEffect(() => {
    setActiveColor(visiblePathway);
  }, [visiblePathway]);

  useEffect(() => {
    if (!activeColor) setActiveColor(visiblePathway);
  }, [activeColor, visiblePathway]);

  // TEMPORARILY COMMENTED OUT - Using hardcoded data instead of API
  // useEffect(() => {
  //   async function loadPaths() {
  //     try {
  //       console.log("[CareerUnauth] Loading career paths from API...");
  //       const [verticalPath, lateralPath, alternatePath] = await Promise.all([
  //         getCareerPath(startingPathId, "vertical"),
  //         getCareerPath(startingPathId, "lateral"),
  //         getCareerPath(startingPathId, "alternate"),
  //       ]);
  //       // ... API processing logic ...
  //     } catch (error) {
  //       console.error("[CareerUnauth] Error loading paths:", error);
  //       setPathsLoaded(true);
  //     }
  //   }
  //   loadPaths();
  // }, [startingPathId]);

  // HARDCODED DATA - Replace with API data when backend is ready
  // Updated to use roleId and visiblePathway for role-specific data
  useEffect(() => {
    console.log("[CareerUnauth] Using hardcoded path data...");
    console.log(
      "[CareerUnauth] roleId:",
      roleId,
      "visiblePathway:",
      visiblePathway,
    );

    // Get role-specific data
    const roleData =
      ROLE_CAREER_PATHS[roleId] ?? ROLE_CAREER_PATHS["registered-nurse"]!;

    // Map visiblePathway color to the correct nodes
    const nodesForPathway =
      visiblePathway === "green"
        ? roleData.greenNodes
        : visiblePathway === "blue"
          ? roleData.blueNodes
          : roleData.orangeNodes;

    // Build path data structure using role-specific data and selected pathway
    const hardcodedPathData: { color: Color; steps: CareerPathStep[] }[] = [
      {
        color: visiblePathway,
        steps: [
          { roleId: "you:start", title: roleData.currentRole },
          { roleId: `${visiblePathway}-1`, title: nodesForPathway[0] },
          { roleId: `${visiblePathway}-2`, title: nodesForPathway[1] },
          { roleId: `${visiblePathway}-3`, title: nodesForPathway[2] },
        ],
      },
    ];

    const newState = buildZ0(hardcodedPathData);
    nav.reset(newState);

    // Pre-populate metaCache with hardcoded role details
    // Note: In a real implementation, this would be role-specific
    setMetaCache({
      [`${visiblePathway}-1`]: {
        salaryAmount: "200",
        matchPercent: 60,
        certificate: "—",
        completedYears: 0,
        totalYears: 3,
      },
      [`${visiblePathway}-2`]: {
        salaryAmount: "230",
        matchPercent: 52,
        certificate: "—",
        completedYears: 0,
        totalYears: 5,
      },
      [`${visiblePathway}-3`]: {
        salaryAmount: "270",
        matchPercent: 48,
        certificate: "—",
        completedYears: 0,
        totalYears: 7,
      },
    });

    setPathsLoaded(true);
  }, [roleId, visiblePathway, startingPathId]);

  const nodeOpacity = (layer: Layer, color: Color) => {
    if (!moving) return 1;
    if (color !== moving.color) return 1;
    const curIdx = LAYER_IDX[layer];
    const movingIdx = LAYER_IDX[moving.layer];
    return curIdx < movingIdx ? 0 : 1;
  };

  const [metaCache, setMetaCache] = useState<Record<string, RoleMeta>>({});

  async function fetchRoleMeta(job: Job, expanded: boolean): Promise<RoleMeta> {
    try {
      const res = await getRoleDetails(
        job.jobId, // source_postgres_id
        job.jobId, // expanded_role_id (same as source)
        progressionType,
        expanded,
        undefined, // simulated_role_ids
        undefined, // z_state
        expanded, // dropdown_bool (set to expanded to get dropdown data when expanded)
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

      // New API always returns ExpandedRoleData structure
      const data = res as ExpandedRoleDataResponse;

      // Handle empty/zero values from API
      const avgSalary =
        data.avgSalary && data.avgSalary > 0 ? data.avgSalary : 0;
      const salaryK =
        avgSalary > 0 ? Math.round(avgSalary / 1000).toString() : "0";

      const matchPercent =
        data.matchPercentage && data.matchPercentage > 0
          ? data.matchPercentage
          : 0;

      const avgYears =
        data.yearsToTransition?.[0]?.avgYears &&
        data.yearsToTransition[0].avgYears > 0
          ? data.yearsToTransition[0].avgYears
          : 0;

      // Sanitize string arrays - filter out empty strings and "0"
      const sanitizeStringArray = (
        arr: string[] | null | undefined,
      ): string[] => {
        if (!Array.isArray(arr)) return [];
        return arr.filter((s) => s && s.trim().length > 0 && s !== "0");
      };

      // Sanitize DetailsItem arrays
      const sanitizeDetailsArray = (
        arr: DetailsItem[] | null | undefined,
      ): DetailsItem[] => {
        if (!Array.isArray(arr)) return [];
        return arr.filter(
          (item) => item && item.title && item.title.trim().length > 0,
        );
      };

      const sanitizedDescription = sanitizeStringArray(data.description);
      const sanitizedCertifications = sanitizeDetailsArray(data.certifications);
      const sanitizedEducation = sanitizeDetailsArray(data.education);
      const sanitizedRequirements = sanitizeDetailsArray(data.requirements);
      const sanitizedKeySkills = sanitizeDetailsArray(data.keySkills);

      if (expanded) {
        return {
          salaryAmount: salaryK,
          matchPercent: matchPercent,
          certificate:
            sanitizedCertifications.find((c) => c.value)?.title ?? "—",
          completedYears: 0,
          totalYears: Math.round(avgYears),
          extras: {
            // Preserve ALL items with their matched status (don't filter)
            certifications: sanitizedCertifications.map((c) => ({
              text: c.title,
              matched: c.value,
            })),
            description: sanitizedDescription.join(" ") || undefined,
            requirements: sanitizedRequirements.map((r) => ({
              text: r.title,
              matched: r.value,
            })),
            education: sanitizedEducation
              .filter((e) => e.value)
              .map((e) => e.title),
            avgTimeToNextRole:
              avgYears > 0 ? `${Math.round(avgYears)} years` : undefined,
            keySkillsMatch: sanitizedKeySkills.map((s) => ({
              label: s.title,
              matched: s.value,
            })),
          },
        };
      } else {
        // Non-expanded view - return basic info
        return {
          salaryAmount: salaryK,
          matchPercent: matchPercent,
          certificate: "—",
          completedYears: 0,
          totalYears: Math.round(avgYears),
        };
      }
    } catch (error) {
      console.error("[CareerUnauth] Error fetching role meta:", error);
      return {
        salaryAmount: "0",
        matchPercent: 0,
        certificate: "—",
        completedYears: 0,
        totalYears: 0,
      };
    }
  }

  async function ensureMeta(job: Job, expanded = false): Promise<RoleMeta> {
    const cached = metaCache[job.jobId];
    if (cached && (!expanded || cached.extras)) return cached;

    const meta = await fetchRoleMeta(job, expanded);
    setMetaCache((m) => ({ ...m, [job.jobId]: meta }));
    return meta;
  }

  useEffect(() => {
    const j = nav.current?.lanes[visiblePathway].visible[0];
    if (j && pathsLoaded) {
      ensureMeta(j, false).catch(() => {});
    }
  }, [visiblePathway, nav.current, pathsLoaded]);

  function currentJob(layer: Layer, color: Color): Job | null {
    const lane = nav.current?.lanes[color];
    if (!lane) return null;
    const job = lane.visible[idxForLayer(layer)];
    return job ?? null;
  }

  const openFirst = async (color: Color) => {
    const j = currentJob("first", color);
    if (!j) return; // No job data available
    await ensureMeta(j, false);
    setActiveColor(color);
    const ok = guarded("allowed", () =>
      setActiveCard({ layer: "first", color }),
    );
    if (!ok) closeOverlays();
  };

  const openSecond = async (color: Color) => {
    const j = currentJob("second", color);
    if (!j) return; // No job data available
    await ensureMeta(j, false);
    setActiveCard({ layer: "second", color });
  };

  const openThird = async (color?: Color) => {
    const c = color ?? activeColor ?? visiblePathway;
    const j = currentJob("third", c);
    if (!j) return; // No job data available
    await ensureMeta(j, false);
    setActiveCard({ layer: "third", color: c });
  };

  const firstTitle = (c: Color) =>
    nav.current?.lanes[c].visible[0]?.title ?? "";
  const secondTitle = (c: Color) =>
    nav.current?.lanes[c].visible[1]?.title ?? "";
  const thirdTitle = (c: Color) =>
    nav.current?.lanes[c].visible[2]?.title ?? "";

  // Get the actual pixel size of a ghost node (radius 24 in SVG units)
  const getNodePixelSize = () => {
    const svg = svgRef.current;
    if (!svg) return 48;
    const ctm = svg.getScreenCTM();
    if (!ctm) return 48;
    const scale = ctm.a;
    return 48 * scale;
  };

  const styleCenter = (x: number, y: number, size = 56) => {
    const { left, top } = toClient(x, y);
    // Don't scale the position - SVG transform already handles that
    return {
      position: "absolute" as const,
      left: left - size / 2,
      top: top - size / 2,
      width: size,
      height: size,
      pointerEvents: "auto" as const,
      zIndex: 20,
    };
  };

  // Card positioning - matching auth career-map logic
  const getCardStyle = (layer: Layer, color: Color) => {
    const nodeSize = getNodeSize();
    const nodeRadius = nodeSize / 2;
    const cardWidth = isDesktop ? 400 : 340;
    // Card heights: desktop-small = 195px (always), laptop-small without withFaster = 148px
    const cardHeight = isDesktop ? 195 : 148;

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

    // Fallback
    return {
      position: "absolute" as const,
      left: 0,
      top: 0,
      width: cardWidth,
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

    const pos = isMovingThis ? moving.pos : center;
    const chosen = activeCard?.layer === layer && activeCard.color === color;
    const variant = chosen ? BRAND[color].btn.solid : BRAND[color].btn.normal;

    const nodeSize = getNodeSize();

    const baseStyle = styleCenter(pos.x, pos.y, nodeSize);

    return (
      <div style={baseStyle}>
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
            className="rounded-full"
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
    if (moving) return null;
    const j = currentJob(layer, color);
    if (!j) return null; // No job data available
    const m = metaCache[j.jobId];
    const data: RoleData = {
      roleTitle: j.title || "Unknown Role",
      salaryAmount: m?.salaryAmount ?? "0",
      matchPercent: m?.matchPercent ?? 0,
      certificate: m?.certificate ?? "—",
      completedYears: m?.completedYears ?? 0,
      totalYears: m?.totalYears ?? 0,
      color,
      certifications: m?.extras?.certifications,
      description: m?.extras?.description,
      requirements: m?.extras?.requirements,
      education: m?.extras?.education,
      avgTimeToNextRole: m?.extras?.avgTimeToNextRole,
    };

    // Map color to colorBar
    const colorBarMap: Record<Color, "green" | "blue" | "yellow"> = {
      green: "green",
      blue: "blue",
      orange: "yellow",
    };

    const variant = isDesktop ? "desktop-small" : "laptop-small";

    return (
      <div
        key={`${layer}-${color}`}
        style={getCardStyle(layer, color)}
        onClick={(e) => e.stopPropagation()}
      >
        <RoleCard
          variant={variant}
          roleTitle={data.roleTitle}
          salary={data.salaryAmount}
          matchPercent={data.matchPercent}
          timeToRole={`${data.totalYears} years`}
          certificate={data.certificate}
          colorBar={colorBarMap[color]}
          blurSensitiveData={true}
          onCompare={() => {
            const ok = guarded("gated", () => {});
            if (!ok) closeOverlays();
          }}
          onSeeDetails={async () => {
            await ensureMeta(j, true);
            const updatedMeta = metaCache[j.jobId];
            const updatedData: RoleData = {
              roleTitle: j.title || "Unknown Role",
              salaryAmount: updatedMeta?.salaryAmount ?? "0",
              matchPercent: updatedMeta?.matchPercent ?? 0,
              certificate: updatedMeta?.certificate ?? "—",
              completedYears: updatedMeta?.completedYears ?? 0,
              totalYears: updatedMeta?.totalYears ?? 0,
              color,
              certifications: updatedMeta?.extras?.certifications,
              description: updatedMeta?.extras?.description,
              requirements: updatedMeta?.extras?.requirements,
              education: updatedMeta?.extras?.education,
              avgTimeToNextRole: updatedMeta?.extras?.avgTimeToNextRole,
            };
            const ok = guarded("allowed", () =>
              setExpanded({ data: updatedData, layer }),
            );
            if (!ok) closeOverlays();
          }}
          onExplore={() => {
            const ok = guarded("gated", () => {});
            if (!ok) closeOverlays();
          }}
        />
      </div>
    );
  };

  const expandedRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!expandedRef.current) return;
    const el = expandedRef.current;

    const sidebarMiniCards = el.querySelectorAll(
      "aside .bg-white.rounded-lg.shadow-sm.border.border-gray-200.p-3",
    );
    sidebarMiniCards.forEach((node, idx) => {
      const card = node as HTMLElement;
      card.setAttribute("data-pivot-card", "");
      card.style.cursor = "pointer";
      if (idx === 0) card.setAttribute("data-compare-current-role-card", "");
    });

    function handleClick(e: MouseEvent) {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      const selectors = [
        "[data-pivot-card]",
        "[data-compare-current-role-card]",
        "[data-compare-card]",
        ".compare-card",
        "[data-compare]",
        ".btn-compare",
        "[data-job-match]",
        ".job-match",
      ];

      const hit = target.closest<HTMLElement>(selectors.join(","));
      if (hit) {
        e.stopPropagation();
        const ok = guarded("gated", () => {});
        if (!ok) closeOverlays();
      }
    }

    el.addEventListener("click", handleClick);
    return () => el.removeEventListener("click", handleClick);
  }, [expanded, guarded]);

  const isExpandedOpen = Boolean(expanded && !moving);

  React.useEffect(() => {
    if (!isExpandedOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isExpandedOpen]);

  React.useEffect(() => {
    if (!isExpandedOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setExpanded(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isExpandedOpen, setExpanded]);

  React.useEffect(() => {
    if (!isExpandedOpen || !expandedRef.current) return;

    const container = expandedRef.current;
    const sel = [
      "a[href]",
      "button:not([disabled])",
      "textarea:not([disabled])",
      "input:not([disabled])",
      "select:not([disabled])",
      '[tabindex]:not([tabindex="-1"])',
    ].join(",");
    const nodes = Array.from(container.querySelectorAll<HTMLElement>(sel));
    const first = nodes[0];
    const last = nodes[nodes.length - 1];

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Tab" || nodes.length === 0) return;
      const active = document.activeElement as HTMLElement | null;
      if (e.shiftKey && active === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first?.focus();
      }
    };

    container.addEventListener("keydown", onKeyDown as EventListener);
    first?.focus();
    return () =>
      container.removeEventListener("keydown", onKeyDown as EventListener);
  }, [isExpandedOpen]);

  const exploreBox = useMemo(() => {
    const currentSnap = nav.current;
    const boxTitle = currentSnap?.exploredTitle ?? null;
    const boxColor = (currentSnap?.activeColor as Color | null) ?? null;
    if (!(nav.index > 0 && boxTitle && boxColor && !animating)) return null;
    const { left, top } = toClient(YOU.x - 72, YOU.y + 70);
    return (
      <div
        className="pointer-events-none absolute z-[60]"
        style={{
          left,
          top,
          width: 150,
          height: 84,
        }}
      >
        <div
          className="flex h-full w-full items-center justify-center rounded-2xl border-[3px] text-center"
          style={{
            borderColor: BRAND[boxColor].stroke,
            background: "#fff",
            color: "#0B233D",
            fontFamily: "var(--font-be-vietnam-pro)",
            boxShadow: "0 8px 24px rgba(0,0,0,0.06)",
          }}
        >
          <div className="px-6 leading-tight">
            <div className="mb-1 text-[10px] font-semibold">Explore role:</div>
            <div className="text-[12px] font-extrabold">{boxTitle}</div>
          </div>
        </div>
      </div>
    );
  }, [nav, animating, toClient]);

  return (
    <div className="relative w-full h-full">
      {/* Career Map Section */}
      <div className="w-full h-full flex items-center justify-center overflow-hidden">
        <div className="relative w-full" ref={wrapperRef}>
          {/* SVG base — matching auth career-map styling */}
          <svg
            ref={svgRef}
            width="100%"
            height="100%"
            viewBox="50 -75 1000 750"
            className="max-w-none min-h-[700px] h-[70vh]"
            style={{ transform: "translateX(-6%)" }}
            onClick={() => {
              setExpanded(null);
              setActiveCard(null);
            }}
          >
            <defs>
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
            </defs>

            {(["green", "blue", "orange"] as Color[]).map((c) => (
              <g key={`net-${c}`} pointerEvents="none">
                <path
                  d={LEGS[c].first}
                  stroke="#8D8D8D"
                  strokeOpacity="0.43"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                  fill="none"
                  vectorEffect="non-scaling-stroke"
                />
                <path
                  d={LEGS[c].second}
                  stroke="#8D8D8D"
                  strokeOpacity="0.43"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                  fill="none"
                  vectorEffect="non-scaling-stroke"
                />
                <path
                  d={LEGS[c].third}
                  stroke="#8D8D8D"
                  strokeOpacity="0.43"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                  fill="none"
                  vectorEffect="non-scaling-stroke"
                />
              </g>
            ))}

            {/* Non-active pathway nodes (rendered first, below the active line) */}
            {(["green", "blue", "orange"] as Color[])
              .filter((c) => c !== visiblePathway)
              .map((c) => (
                <g key={`first-${c}`}>
                  <circle
                    cx={CENTERS.first[c].x}
                    cy={CENTERS.first[c].y}
                    r={getSvgNodeRadius()}
                    stroke={BRAND[c].stroke}
                    strokeOpacity="0.6"
                    strokeWidth="3"
                    fill="white"
                    fillOpacity={1}
                    opacity={1}
                    vectorEffect="non-scaling-stroke"
                  />
                </g>
              ))}

            {(["green", "blue", "orange"] as Color[])
              .filter((c) => c !== visiblePathway)
              .map((c) => (
                <g key={`second-${c}`}>
                  <Ghost
                    layer="second"
                    color={c}
                    animating={animating}
                    moving={moving}
                    activeColor={activeColor}
                    radius={getSvgNodeRadius()}
                  />
                </g>
              ))}

            {(["green", "blue", "orange"] as Color[])
              .filter((c) => c !== visiblePathway)
              .map((c) => (
                <g key={`third-${c}`}>
                  <Ghost
                    layer="third"
                    color={c}
                    animating={animating}
                    moving={moving}
                    activeColor={activeColor}
                    radius={getSvgNodeRadius()}
                  />
                </g>
              ))}

            {/* Active pathway line (rendered above non-active nodes) */}
            <g pointerEvents="none">
              <path
                d={overlayPath(visiblePathway, "third")}
                stroke={BRAND[visiblePathway].stroke}
                strokeWidth={10}
                strokeLinecap="round"
                fill="none"
                filter="url(#path-glow)"
                opacity="0.45"
                vectorEffect="non-scaling-stroke"
              />
              <path
                d={overlayPath(visiblePathway, "third")}
                stroke={BRAND[visiblePathway].stroke}
                strokeWidth={3.2}
                strokeLinecap="round"
                fill="none"
                opacity="0.9"
                vectorEffect="non-scaling-stroke"
              />
            </g>

            {/* Active pathway nodes (rendered above the active line) */}
            <g key={`first-${visiblePathway}`}>
              <circle
                cx={CENTERS.first[visiblePathway].x}
                cy={CENTERS.first[visiblePathway].y}
                r={getSvgNodeRadius()}
                stroke={BRAND[visiblePathway].stroke}
                strokeOpacity="0.6"
                strokeWidth="3"
                fill="white"
                fillOpacity={1}
                opacity={1}
                vectorEffect="non-scaling-stroke"
              />
            </g>

            <g key={`second-${visiblePathway}`}>
              <Ghost
                layer="second"
                color={visiblePathway}
                animating={animating}
                moving={moving}
                activeColor={activeColor}
                radius={getSvgNodeRadius()}
              />
            </g>

            <g key={`third-${visiblePathway}`}>
              <Ghost
                layer="third"
                color={visiblePathway}
                animating={animating}
                moving={moving}
                activeColor={activeColor}
                radius={getSvgNodeRadius()}
              />
            </g>

            {/* You avatar with profile image */}
            <g>
              <defs>
                <filter
                  id="you-avatar-shadow"
                  x="-50%"
                  y="-50%"
                  width="200%"
                  height="200%"
                >
                  <feDropShadow
                    dx="0"
                    dy="4"
                    stdDeviation="8"
                    floodColor="#000000"
                    floodOpacity="0.15"
                  />
                </filter>
              </defs>
              <image
                href="/Profile_Green.svg"
                x={YOU.x - YOU_RADIUS}
                y={YOU.y - YOU_RADIUS}
                width={YOU_RADIUS * 2}
                height={YOU_RADIUS * 2}
                filter="url(#you-avatar-shadow)"
                preserveAspectRatio="xMidYMid meet"
              />
            </g>

            {/* Third layer text moved to HTML overlays */}
          </svg>

          {/* ---------- HTML text overlays (pixel-accurate, matching auth) ---------- */}

          {/* Name label above YOU */}
          {(() => {
            const youRadius = getYouSvgRadius();
            const { left, top } = toClient(YOU.x, YOU.y - youRadius - 12);
            return (
              <div
                style={{
                  position: "absolute",
                  left: left - 60,
                  top: top - 45,
                  width: 120,
                  height: 45,
                }}
              >
                <div
                  className="flex flex-col justify-end w-full h-full text-[#001A32] text-center text-[12px] leading-normal"
                  style={{
                    fontFamily: "var(--font-be-vietnam-pro)",
                    fontWeight: 800,
                  }}
                >
                  You
                </div>
              </div>
            );
          })()}

          {/* Current Role label below YOU */}
          {(() => {
            const youRadius = getYouSvgRadius();
            const { left, top } = toClient(YOU.x, YOU.y + youRadius + 12);
            return (
              <div
                style={{
                  position: "absolute",
                  left: left - 60,
                  top: top,
                  width: 120,
                  height: 45,
                }}
              >
                <div
                  className="flex flex-col justify-start w-full h-full text-[#001A32] text-center text-[12px] leading-normal"
                  style={{
                    fontFamily: "var(--font-be-vietnam-pro)",
                    fontWeight: 800,
                  }}
                >
                  {roleCareerPath.currentRole}
                </div>
              </div>
            );
          })()}

          {/* First layer labels for all colors */}
          {(["green", "blue", "orange"] as Color[]).map((color) => {
            const nodeRadius = getSvgNodeRadius();
            const center = CENTERS.first[color];
            const { left, top } = toClient(center.x, center.y + nodeRadius + 8);
            // Get label from roleCareerPath based on color
            const nodeLabels =
              color === "green"
                ? roleCareerPath.greenNodes
                : color === "blue"
                  ? roleCareerPath.blueNodes
                  : roleCareerPath.orangeNodes;
            return (
              <div
                key={`first-label-${color}`}
                style={{
                  position: "absolute",
                  left: left - 60,
                  top: top,
                  width: 120,
                  height: 45,
                }}
              >
                <div
                  className="w-full h-full text-[#001A32] text-center text-[12px] leading-normal flex items-start justify-center"
                  style={{
                    fontFamily: "var(--font-be-vietnam-pro)",
                    fontWeight: 800,
                    wordWrap: "break-word",
                  }}
                >
                  {nodeLabels[0]}
                </div>
              </div>
            );
          })}

          {/* Second layer label */}
          {(() => {
            const nodeRadius = getSvgNodeRadius();
            const center = CENTERS.second[visiblePathway];
            const isTextAbove =
              visiblePathway === "blue" || visiblePathway === "orange";
            const { left, top } = toClient(
              center.x,
              isTextAbove
                ? center.y - nodeRadius - 8
                : center.y + nodeRadius + 8,
            );
            // Get label from roleCareerPath based on visible pathway color
            const nodeLabels =
              visiblePathway === "green"
                ? roleCareerPath.greenNodes
                : visiblePathway === "blue"
                  ? roleCareerPath.blueNodes
                  : roleCareerPath.orangeNodes;
            return (
              <div
                style={{
                  position: "absolute",
                  left: left - 60,
                  top: isTextAbove ? top - 45 : top,
                  width: 120,
                  height: 45,
                }}
              >
                <div
                  className={`w-full h-full text-[#001A32] text-center text-[12px] leading-normal flex ${isTextAbove ? "items-end" : "items-start"} justify-center`}
                  style={{
                    fontFamily: "var(--font-be-vietnam-pro)",
                    fontWeight: 800,
                    wordWrap: "break-word",
                  }}
                >
                  {nodeLabels[1]}
                </div>
              </div>
            );
          })()}

          {/* Third layer label */}
          {(() => {
            const nodeRadius = getSvgNodeRadius();
            const center = CENTERS.third.final;
            const { left, top } = toClient(center.x + nodeRadius + 8, center.y);
            // Get label from roleCareerPath based on visible pathway color
            const nodeLabels =
              visiblePathway === "green"
                ? roleCareerPath.greenNodes
                : visiblePathway === "blue"
                  ? roleCareerPath.blueNodes
                  : roleCareerPath.orangeNodes;
            return (
              <div
                style={{
                  position: "absolute",
                  left: left,
                  top: top - 22.5,
                  width: 120,
                  height: 45,
                }}
              >
                <div
                  className="flex items-center w-full h-full text-[#001A32] text-left text-[12px] leading-normal"
                  style={{
                    fontFamily: "var(--font-be-vietnam-pro)",
                    fontWeight: 800,
                    wordWrap: "break-word",
                  }}
                >
                  {nodeLabels[2]}
                </div>
              </div>
            );
          })()}

          {/* All button overlays - first layer for all colors */}
          {(["green", "blue", "orange"] as Color[]).map((color) => (
            <NodeButtonOverlay
              key={`btn-first-${color}`}
              layer="first"
              color={color}
            />
          ))}
          {/* Second and third layer only for visible pathway */}
          <NodeButtonOverlay
            key={`btn-second-${visiblePathway}`}
            layer="second"
            color={visiblePathway}
          />
          <NodeButtonOverlay layer="third" color={visiblePathway} />

          {exploreBox}

          {activeCard && !moving && (
            <RoleCardOverlay
              layer={activeCard.layer}
              color={activeCard.color}
            />
          )}
        </div>
      </div>

      {/* Prompt Flow Section - Normal placement at bottom */}
      <div
        style={{
          position: "fixed",
          bottom: "36px",
          left: "0",
          right: "0",
          display: "flex",
          justifyContent: "center",
          zIndex: expanded ? 1200 : 30,
          pointerEvents: "none",
        }}
      >
        <div style={{ pointerEvents: "auto" }}>
          <PromptFlow size="compact" />
        </div>
      </div>

      {/* Expanded modal with prompt bar */}
      {expanded && !moving && (
        <div className="fixed inset-0 z-[1100]" role="dialog" aria-modal="true">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setExpanded(null)}
            aria-hidden
          />

          <div
            className="pointer-events-none absolute inset-x-0 flex justify-center"
            style={{
              top: (() => {
                // Use smaller variant if height < 1024px, regardless of width
                const useSmallVariant = isSmallHeight;
                const cardHeight = useSmallVariant
                  ? 650
                  : isDesktop
                    ? 792
                    : 650;
                // Prompt bar heights - use smaller if height < 1024px
                const promptBarHeight = useSmallVariant
                  ? 144
                  : window.innerWidth >= 1475
                    ? 172
                    : 144;
                const promptBarBottom = 36; // bottom spacing
                const cardTopSpacing = 36; // top-9 = 36px
                const gap = 24; // gap between card and prompt bar

                const totalRequiredHeight =
                  cardTopSpacing +
                  cardHeight +
                  gap +
                  promptBarHeight +
                  promptBarBottom;

                // If viewport is too small, center the card vertically
                if (
                  viewportHeight > 0 &&
                  totalRequiredHeight > viewportHeight
                ) {
                  return Math.max(
                    cardTopSpacing,
                    (viewportHeight -
                      cardHeight -
                      promptBarHeight -
                      gap -
                      promptBarBottom) /
                      2,
                  );
                }

                return cardTopSpacing;
              })(),
            }}
          >
            <div
              ref={expandedRef}
              className="pointer-events-auto outline-none"
              onClick={(e) => e.stopPropagation()}
            >
              {(() => {
                // Map color to colorBar
                const colorBarMap: Record<Color, "green" | "blue" | "yellow"> =
                  {
                    green: "green",
                    blue: "blue",
                    orange: "yellow",
                  };

                // Map requirements/certifications - they're already in {text, matched}[] format
                // For education (string[]), convert to {text, matched}[]
                const mapToMatchedArray = (
                  arr:
                    | string[]
                    | { text: string; matched: boolean }[]
                    | undefined,
                ): { text: string; matched: boolean }[] => {
                  if (!arr) return [];
                  if (arr.length === 0) return [];
                  // Check if it's already in the correct format
                  if (typeof arr[0] === "object" && "text" in arr[0]) {
                    return arr as { text: string; matched: boolean }[];
                  }
                  // Convert string[] to {text, matched}[]
                  return (arr as string[]).map((item) => ({
                    text: item,
                    matched: true,
                  }));
                };

                // Use smaller variant if height < 1024px, regardless of width
                const expandedVariant = isSmallHeight
                  ? "laptop-expanded"
                  : isDesktop
                    ? "desktop-expanded"
                    : "laptop-expanded";

                return (
                  <RoleCard
                    variant={expandedVariant}
                    roleTitle={expanded.data.roleTitle}
                    salary={expanded.data.salaryAmount}
                    matchPercent={expanded.data.matchPercent}
                    timeToRole={`${expanded.data.totalYears} years`}
                    certificate={expanded.data.certificate}
                    colorBar={colorBarMap[expanded.data.color]}
                    blurSensitiveData={true}
                    description={expanded.data.description}
                    requirements={expanded.data.requirements ?? []}
                    education={mapToMatchedArray(expanded.data.education)}
                    certifications={expanded.data.certifications ?? []}
                    keySkills={
                      metaCache[
                        currentJob(expanded.layer, expanded.data.color)
                          ?.jobId ?? ""
                      ]?.extras?.keySkillsMatch ?? []
                    }
                    avgTimeToRole={expanded.data.avgTimeToNextRole}
                    careerProgression={[
                      {
                        roleTitle: nav.current?.youTitle ?? "Current Role",
                        isCurrent: true,
                        timeToNext: `${expanded.data.totalYears} yr`,
                      },
                      {
                        roleTitle: expanded.data.roleTitle,
                        isCompleted: false,
                      },
                    ]}
                    onCompare={() => {
                      const ok = guarded("gated", () => {});
                      if (!ok) setExpanded(null);
                    }}
                    onExplore={() => {
                      const ok = guarded("gated", () => {});
                      if (!ok) setExpanded(null);
                    }}
                    onSeeDetails={() => {
                      const ok = guarded("gated", () => {});
                      if (!ok) setExpanded(null);
                    }}
                  />
                );
              })()}
            </div>
          </div>

          {/* Prompt bar below expanded card */}
          <div
            style={{
              position: "fixed",
              bottom: "36px",
              left: "0",
              right: "0",
              display: "flex",
              justifyContent: "center",
              zIndex: expanded ? 1200 : 30,
              pointerEvents: "none",
            }}
          >
            <div style={{ pointerEvents: "auto" }}>
              <PromptFlow size="compact" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
