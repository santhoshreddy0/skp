"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type RefObject,
} from "react";
import Button from "../../../components/ui/Button";
import { Card } from "../../../components/ui/Card";

/* ============================
   Types
============================ */
type ButtonVariant = NonNullable<ComponentProps<typeof Button>["variant"]>;
type Color = "green" | "blue" | "orange";
type Layer = "first" | "second" | "third";

type Job = { jobId: string; title: string; color: Color; layer: Layer };

type RoleMeta = {
  salaryAmount: string;
  matchPercent?: number;
  certificate?: string;
  completedYears?: number;
  totalYears?: number;
  extras?: {
    certifications?: string[];
    description?: string;
    requirements?: string[];
    education?: string[];
    avgTimeToNextRole?: string;
    keySkillsMatch?: { label: string; matched: boolean }[];
  };
};

type SkillsApiResponse = {
  graph_skills_api?: {
    vertical_progressions?: Array<{
      job_id: string | number;
      key_skills_match?: {
        True?: string[];
        true?: string[];
        matched?: string[];
        has?: string[];
        False?: string[];
        false?: string[];
        gaps?: string[];
        missing?: string[];
      };
      skills?: {
        key_skills_match?: {
          True?: string[];
          true?: string[];
          matched?: string[];
          has?: string[];
          False?: string[];
          false?: string[];
          gaps?: string[];
          missing?: string[];
        };
        key_skills?: {
          True?: string[];
          true?: string[];
          matched?: string[];
          has?: string[];
          False?: string[];
          false?: string[];
          gaps?: string[];
          missing?: string[];
        };
      };
    }>;
  };
  vertical_progressions?: Array<{
    job_id: string | number;
    key_skills_match?: {
      True?: string[];
      true?: string[];
      matched?: string[];
      has?: string[];
      False?: string[];
      false?: string[];
      gaps?: string[];
      missing?: string[];
    };
    skills?: {
      key_skills_match?: {
        True?: string[];
        true?: string[];
        matched?: string[];
        has?: string[];
        False?: string[];
        false?: string[];
        gaps?: string[];
        missing?: string[];
      };
      key_skills?: {
        True?: string[];
        true?: string[];
        matched?: string[];
        has?: string[];
        False?: string[];
        false?: string[];
        gaps?: string[];
        missing?: string[];
      };
    };
  }>;
  key_skills_match?: {
    True?: string[];
    true?: string[];
    matched?: string[];
    has?: string[];
    False?: string[];
    false?: string[];
    gaps?: string[];
    missing?: string[];
  };
  skills?: {
    key_skills_match?: {
      True?: string[];
      true?: string[];
      matched?: string[];
      has?: string[];
      False?: string[];
      false?: string[];
      gaps?: string[];
      missing?: string[];
    };
    key_skills?: {
      True?: string[];
      true?: string[];
      matched?: string[];
      has?: string[];
      False?: string[];
      false?: string[];
      gaps?: string[];
      missing?: string[];
    };
  };
};

type SkillItem = {
  name?: string;
  label?: string;
  matched?: boolean;
  has?: boolean;
  score?: number;
};

type VerticalProgressionRow = {
  job_id: string | number;
  key_skills_match?: {
    True?: string[];
    true?: string[];
    matched?: string[];
    has?: string[];
    False?: string[];
    false?: string[];
    gaps?: string[];
    missing?: string[];
  };
  skills?: {
    key_skills_match?: {
      True?: string[];
      true?: string[];
      matched?: string[];
      has?: string[];
      False?: string[];
      false?: string[];
      gaps?: string[];
      missing?: string[];
    };
    key_skills?: {
      True?: string[];
      true?: string[];
      matched?: string[];
      has?: string[];
      False?: string[];
      false?: string[];
      gaps?: string[];
      missing?: string[];
    };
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
  certifications?: string[];
  description?: string;
  requirements?: string[];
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

const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? "";

async function api<T>(path: string) {
  const isAbsolute = /^https?:\/\//i.test(path);
  const useSameOrigin = path.startsWith("/api/");
  const url = isAbsolute ? path : useSameOrigin ? path : `${API_BASE}${path}`;
  const res = await fetch(url, { cache: "no-store" }).catch(() => null);
  if (!res) return {} as T;
  const raw = await res
    .clone()
    .text()
    .catch(() => "");
  if (!res.ok) return {} as T;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return {} as T;
  }
}
const getDetails = (jobId: string) =>
  api<{ job_id: string; details: Record<string, unknown> }>(
    `/api/career-pathing/career-path/vertical_progressions/job/${encodeURIComponent(jobId)}/details`,
  );
const getMetrics = (jobId: string) =>
  api<{ job_id: string; metrics: Record<string, unknown> }>(
    `/api/career-pathing/career-path/vertical_progressions/job/${encodeURIComponent(jobId)}/metrics`,
  );
const getSkills = (jobId: string) =>
  api<{ job_id: string; skills: Record<string, unknown> }>(
    `/api/career-pathing/career-path/vertical_progressions/job/${encodeURIComponent(jobId)}/skills`,
  );
// removed unused getCompare API helper

/* SVG coordinates */
const YOU = { x: 343, y: 300 };
const YOU_RADIUS = 57.57;

const BRAND: Record<
  Color,
  { stroke: string; btn: { normal: ButtonVariant; solid: ButtonVariant } }
> = {
  green: {
    stroke: "#9CBB8F",
    btn: { normal: "pathway-green-white", solid: "pathway-green" },
  },
  blue: {
    stroke: "#9BB7C5",
    btn: { normal: "pathway-blue-white", solid: "pathway-blue" },
  },
  orange: {
    stroke: "#F5CE56",
    btn: { normal: "pathway-yellow-white", solid: "pathway-yellow" },
  },
};
const BOX: Record<Color, { bg: string; border: string; text: string }> = {
  green: { bg: "#EEF6EA", border: "#9CBB8F", text: "#2E4A2E" },
  blue: { bg: "#EEF4F7", border: "#9BB7C5", text: "#0F2A36" },
  orange: { bg: "#FDF7DF", border: "#F5CE56", text: "#4A3B12" },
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

/* Titles & Z0 */
const MOCK_JOBS: Record<Color, string[]> = {
  green: [
    "Pediatric Charge Nurse",
    "Pediatric Nurse Manager",
    "Pediatric Unit Director",
    "Clinical Nurse Leader",
    "Nurse Supervisor",
    "Director of Nursing",
    "Care Coordination Lead",
    "Patient Safety Manager",
    "Nurse Quality Specialist",
    "Infection Control Nurse",
    "Nurse Operations Manager",
    "Clinical Program Manager",
    "Ambulatory Care Manager",
    "Population Health Nurse",
    "Care Management Director",
  ],
  blue: [
    "Emergency Room Nurse",
    "ICU Nurse",
    "Neonatal Nurse",
    "Trauma Nurse",
    "Flight Nurse",
    "Telemetry Nurse",
    "Critical Care Nurse",
    "Rapid Response Nurse",
    "Burn Unit Nurse",
    "Cardiac Cath Nurse",
    "PACU Nurse",
    "OR Circulating Nurse",
    "Recovery Room Nurse",
    "Step-Down Unit Nurse",
    "CVICU Nurse",
  ],
  orange: [
    "Nurse Educator",
    "Nurse Researcher",
    "Nurse Administrator",
    "Clinical Instructor",
    "Simulation Lab Coordinator",
    "Staff Development Specialist",
    "Academic Nurse Faculty",
    "Nursing Curriculum Designer",
    "Outcomes Research Nurse",
    "Clinical Trials Nurse",
    "Nursing Policy Analyst",
    "Professional Practice Leader",
    "Magnet Program Coordinator",
    "Nursing Informatics Educator",
    "Quality Improvement Educator",
  ],
};
const toId = (title: string, color: Color) =>
  `${color}:${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

function buildZ0(): ZState {
  const mkLane = (color: Color): LaneBucket => {
    const [t1 = "—", t2 = "—", t3 = "—"] = MOCK_JOBS[color];
    const first: Job = {
      jobId: color === "green" ? "12345" : toId(t1, color),
      title: t1,
      color,
      layer: "first",
    };
    const second: Job = {
      jobId: color === "green" ? "12346" : toId(t2, color),
      title: t2,
      color,
      layer: "second",
    };
    const third: Job = {
      jobId: color === "green" ? "12347" : toId(t3, color),
      title: t3,
      color,
      layer: "third",
    };
    return { color, visible: [first, second, third] };
  };
  return {
    id: "0:you:start",
    z: 0,
    youJobId: "you:start",
    youTitle: "Current Role",
    lanes: {
      green: mkLane("green"),
      blue: mkLane("blue"),
      orange: mkLane("orange"),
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
  return {
    current,
    index: i,
    length: history.length,
    push,
    toStart,
    getAt,
    history,
    jumpTo,
  };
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

  return { toClient };
}

/* ===== Pre-Sign-Up Gate (returns boolean pass) ===== */
function usePreSignupGate(maxAllowedClicks = 4) {
  const [signedIn] = useState(false);
  const [signUpPromptShown, setSignUpPromptShown] = useState(false);
  const [allowedClickCount, setAllowedClickCount] = useState(0);

  const openPrompt = () => setSignUpPromptShown(true);
  const closePrompt = () => setSignUpPromptShown(false);

  /** returns true if onPass executed; false if gated/prompt opened */
  function guarded(kind: "allowed" | "gated", onPass: () => void): boolean {
    if (signedIn) {
      onPass();
      return true;
    }
    if (kind === "gated") {
      openPrompt();
      return false;
    }
    // allowed exploration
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
    signedIn,
    signUpPromptShown,
    openPrompt,
    closePrompt,
    allowedClickCount,
    guarded,
  };
}

/* ===== Minimal Sign-Up Modal (popup shell) ===== */
function SignUpPrompt({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/40"
        onClick={onClose}
        aria-hidden
      />
      <div className="relative z-[1000] w-[560px] rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between">
          <h3 className="text-lg font-semibold">Create your account</h3>
          <button
            className="text-gray-500 hover:text-gray-700"
            onClick={onClose}
            aria-label="Close sign up"
          >
            ✕
          </button>
        </div>
        <p className="mt-2 text-sm text-gray-600">
          Sign up to compare roles, explore transitions, and use the prompt bar.
        </p>
        <div className="mt-4 flex gap-2">
          <Button variant="primary" onClick={onClose}>
            Create account
          </Button>
          <Button variant="secondary" onClick={onClose}>
            Log in
          </Button>
        </div>
      </div>
    </div>
  );
}

/* Small helper components */
function Ghost({
  layer,
  color,
  animating,
  moving,
}: {
  layer: "second" | "third";
  color: Color;
  animating: boolean;
  moving: { color: Color } | null;
}) {
  if (animating && moving?.color === color) return null;

  const center =
    layer === "second"
      ? CENTERS.second[color]
      : { x: CENTERS.third.final.x, y: CENTERS.third.final.y };

  const stroke = layer === "second" ? BRAND[color].stroke : "#8D8D8D";
  return (
    <circle
      cx={center.x}
      cy={center.y}
      r="24"
      stroke={stroke}
      strokeOpacity="0.6"
      strokeWidth="3"
      fill="white"
      fillOpacity="1" // <- keep the fill fully opaque
      opacity={1}
      vectorEffect="non-scaling-stroke"
    />
  );
}

/* ============================
   Component
============================ */
function CareerMap() {
  const nav = useZNavigator(buildZ0());
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const { toClient } = useSvgMapper(svgRef, wrapperRef);

  // removed unused prevExp fetch

  // UI state
  const [activeColor, setActiveColor] = useState<Color | null>(null);
  const [activeCard, setActiveCard] = useState<{
    layer: Layer;
    color: Color;
  } | null>(null);
  const [expanded, setExpanded] = useState<{
    data: RoleData;
    layer: Layer;
  } | null>(null);

  const [moving, setMoving] = useState<null | {
    color: Color;
    layer: Layer;
    pos: { x: number; y: number };
  }>(null);

  const [animating, setAnimating] = useState(false);

  // ===== Pre-Sign-Up Gate (4 clicks)
  const { signUpPromptShown, closePrompt, guarded } = usePreSignupGate(4);

  const closeOverlays = () => {
    setActiveCard(null);
    setExpanded(null);
  };

  useEffect(() => {
    setActiveColor(nav.current?.activeColor ?? null);
  }, [nav.index]); // eslint-disable-line react-hooks/exhaustive-deps

  // Highlight one pathway on load
  useEffect(() => {
    if (!activeColor) setActiveColor("green");
  }, [activeColor]);

  // removed unused animateAlongPath (was used for path animations)

  // removed unused getJobs

  // removed unused computeZPlus1 helper

  // Explore is gated pre-signup; when gated, close overlays.
  // removed unused handleExplore

  // removed unused handleBackSteps

  const resetMap = () => {
    nav.toStart();
    setMoving(null);
    setActiveColor(null);
    setActiveCard(null);
    setExpanded(null);
    setAnimating(false);
  };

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

  function normalizeSkillPayload(
    raw: SkillsApiResponse,
    targetJobId?: string,
  ): { label: string; matched: boolean }[] {
    const container = raw?.graph_skills_api ?? raw;
    const vp = Array.isArray(container?.vertical_progressions)
      ? container.vertical_progressions
      : undefined;
    const row: VerticalProgressionRow | SkillsApiResponse | undefined =
      (vp && targetJobId
        ? vp.find(
            (r: VerticalProgressionRow) =>
              String(r?.job_id) === String(targetJobId),
          )
        : undefined) ?? container;

    const ksm =
      (row as VerticalProgressionRow)?.key_skills_match ??
      (row as VerticalProgressionRow)?.skills?.key_skills_match ??
      (row as VerticalProgressionRow)?.skills?.key_skills ??
      (raw as SkillsApiResponse)?.key_skills_match ??
      (raw as SkillsApiResponse)?.skills?.key_skills_match ??
      (raw as SkillsApiResponse)?.skills?.key_skills;

    const trues =
      (ksm as Record<string, unknown>)?.True ??
      (ksm as Record<string, unknown>)?.true ??
      (ksm as Record<string, unknown>)?.matched ??
      (ksm as Record<string, unknown>)?.has ??
      [];
    const falses =
      (ksm as Record<string, unknown>)?.False ??
      (ksm as Record<string, unknown>)?.false ??
      (ksm as Record<string, unknown>)?.gaps ??
      (ksm as Record<string, unknown>)?.missing ??
      [];

    const toItem = (x: string, matched: boolean) => ({
      label: String(x ?? "").trim(),
      matched,
    });

    const yes = Array.isArray(trues)
      ? trues.map((x: string) => toItem(x, true))
      : [];
    const no = Array.isArray(falses)
      ? falses.map((x: string) => toItem(x, false))
      : [];

    if (!yes.length && !no.length && Array.isArray(ksm)) {
      return (ksm as SkillItem[])
        .map((s) => ({
          label: String(
            (s as Record<string, unknown>)?.name ??
              (s as Record<string, unknown>)?.label ??
              (s as Record<string, unknown>) ??
              "",
          ).trim(),
          matched: Boolean(
            (s as Record<string, unknown>)?.matched ??
              (s as Record<string, unknown>)?.has ??
              (typeof (s as Record<string, unknown>)?.score === "number"
                ? Number((s as Record<string, unknown>).score) >= 0.5
                : false),
          ),
        }))
        .filter((s) => s.label);
    }

    return [...yes, ...no].filter((s) => s.label);
  }

  async function ensureSkills(
    job: Job,
  ): Promise<{ label: string; matched: boolean }[]> {
    const cached = metaCache[job.jobId]?.extras?.keySkillsMatch;
    if (cached) return cached;

    try {
      const nid = numericId(job.jobId) ?? job.jobId;
      const res = await getSkills(nid);
      const items = normalizeSkillPayload(res, nid);

      setMetaCache((m) => ({
        ...m,
        [job.jobId]: {
          ...(m[job.jobId] ?? { salaryAmount: "0" }),
          extras: { ...(m[job.jobId]?.extras ?? {}), keySkillsMatch: items },
        },
      }));
      return items;
    } catch {
      setMetaCache((m) => ({
        ...m,
        [job.jobId]: {
          ...(m[job.jobId] ?? { salaryAmount: "0" }),
          extras: { ...(m[job.jobId]?.extras ?? {}), keySkillsMatch: [] },
        },
      }));
      return [];
    }
  }

  async function fetchRoleMeta(job: Job): Promise<RoleMeta> {
    try {
      if (job.color !== "green") {
        return {
          salaryAmount: "0",
          matchPercent: 0,
          certificate: "—",
          completedYears: 0,
          totalYears: 0,
        };
      }
      const nid = numericId(job.jobId) ?? job.jobId;
      const [detRes, metRes] = await Promise.all([
        getDetails(nid),
        getMetrics(nid).catch(() => null),
      ]);
      const details = (detRes as Record<string, unknown>)?.details ?? {};
      const metrics = (metRes as Record<string, unknown>)?.metrics ?? {};

      const pickSalary = (x: unknown) =>
        Array.isArray(x) ? (x as unknown[])[0] : x;
      const salaryRaw = String(
        pickSalary((details as Record<string, unknown>)?.salary) ??
          pickSalary((metrics as Record<string, unknown>)?.salary) ??
          "0",
      );
      const salaryInt = parseInt(salaryRaw.replace(/[^\d]/g, ""), 10) || 0;
      const salaryK = Math.round(salaryInt / 1000).toString();

      const match =
        Number(
          (metrics as Record<string, unknown>)?.match_score ??
            (details as Record<string, unknown>)?.match_score ??
            0,
        ) || 0;

      const tl = Array.isArray((metrics as Record<string, unknown>)?.timeline)
        ? (metrics as Record<string, unknown>).timeline
        : [];
      const [completed, total] = (Array.isArray(tl) ? tl : [])
        .map((x: unknown) => Number(x))
        .concat([0, 0])
        .slice(0, 2);

      const completedYears = Number.isFinite(completed) ? completed : 0;
      const totalYears = Number.isFinite(total) ? total : 0;

      const certifications = Array.isArray(
        (details as Record<string, unknown>)?.certifications,
      )
        ? ((details as Record<string, unknown>).certifications as string[])
        : [];
      const certificate = certifications[0] ?? "—";

      return {
        salaryAmount: salaryK,
        matchPercent: match,
        certificate: String(certificate),
        completedYears,
        totalYears,
        extras: {
          certifications: Array.isArray(
            (details as Record<string, unknown>)?.certifications,
          )
            ? ((details as Record<string, unknown>).certifications as string[])
            : undefined,
          description:
            typeof (details as Record<string, unknown>)?.description ===
            "string"
              ? ((details as Record<string, unknown>).description as string)
              : undefined,
          requirements: Array.isArray(
            (details as Record<string, unknown>)?.requirements,
          )
            ? ((details as Record<string, unknown>).requirements as string[])
            : undefined,
          education: Array.isArray(
            (details as Record<string, unknown>)?.education,
          )
            ? ((details as Record<string, unknown>).education as string[])
            : undefined,
          avgTimeToNextRole:
            typeof (details as Record<string, unknown>)
              ?.avg_time_to_next_role === "string"
              ? ((details as Record<string, unknown>)
                  ?.avg_time_to_next_role as string)
              : undefined,
        },
      };
    } catch {
      return {
        salaryAmount: "0",
        matchPercent: 0,
        certificate: "—",
        completedYears: 0,
        totalYears: 0,
      };
    }
  }

  async function ensureMeta(job: Job): Promise<RoleMeta> {
    const cached = metaCache[job.jobId];
    if (cached) return cached;
    const meta = await fetchRoleMeta(job);
    setMetaCache((m) => ({ ...m, [job.jobId]: meta }));
    return meta;
  }

  // prefetch green/first
  useEffect(() => {
    const j = nav.current?.lanes.green.visible[0];
    if (j) {
      ensureMeta(j).catch(() => {});
      ensureSkills(j).catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function currentJob(layer: Layer, color: Color): Job {
    const lane = nav.current!.lanes[color];
    const job = lane.visible[idxForLayer(layer)];
    if (!job) throw new Error("Job not found");
    return job;
  }

  const openFirst = async (color: Color) => {
    const j = currentJob("first", color);
    await ensureMeta(j);
    setActiveColor(color);
    const ok = guarded("allowed", () =>
      setActiveCard({ layer: "first", color }),
    );
    if (!ok) closeOverlays();
  };
  const openSecond = async (color: Color) => {
    const j = currentJob("second", color);
    await ensureMeta(j);
    setActiveCard({ layer: "second", color });
  };
  const openThird = async (color?: Color) => {
    const c = color ?? (activeColor || "green");
    const j = currentJob("third", c);
    await ensureMeta(j);
    setActiveCard({ layer: "third", color: c });
  };

  const firstTitle = (c: Color) =>
    nav.current?.lanes[c].visible[0]?.title ?? "";
  const secondTitle = (c: Color) =>
    nav.current?.lanes[c].visible[1]?.title ?? "";
  const thirdTitle = (c: Color) =>
    nav.current?.lanes[c].visible[2]?.title ?? "";
  const twoLine = (txt: string) => {
    const parts = txt.split(" ");
    if (parts.length < 3) return [txt, ""];
    const mid = Math.ceil(parts.length / 2);
    return [parts.slice(0, mid).join(" "), parts.slice(mid).join(" ")];
  };

  /* ---------- Overlays (HTML, no foreignObject) ---------- */
  const styleCenter = (x: number, y: number, size = 56) => {
    const { left, top } = toClient(x, y);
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
  const styleCard = (x: number, y: number, w = 422, h = 230) => {
    const { left, top } = toClient(x, y);
    return {
      position: "absolute" as const,
      left,
      top,
      width: w,
      height: h,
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

    return (
      <div style={styleCenter(pos.x, pos.y)}>
        <div
          className="w-14 h-14 flex items-center justify-center"
          style={{
            opacity: nodeOpacity(layer, color),
            transition: "opacity 200ms ease",
          }}
        >
          <Button
            variant={isMovingThis ? BRAND[color].btn.solid : variant}
            className="w-12 h-12 rounded-full"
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
    const pos = CARD_POS[layer][color];

    return (
      <div
        key={`${layer}-${color}`}
        style={styleCard(pos.x, pos.y)}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative origin-bottom-center [transform:scale(0.65)]">
          <Card
            variant="role"
            roleTitle={data.roleTitle}
            salaryAmount={data.salaryAmount}
            matchPercent={data.matchPercent}
            certificate={data.certificate}
            completedYears={data.completedYears}
            totalYears={data.totalYears}
            roleColor={color}
            onCompare={() => {
              const ok = guarded("gated", () => {});
              if (!ok) closeOverlays();
            }}
            onSeeDetails={async () => {
              await Promise.all([ensureMeta(j), ensureSkills(j)]);
              const ok = guarded("allowed", () => setExpanded({ data, layer }));
              if (!ok) closeOverlays();
            }}
            onExplore={() => {
              const ok = guarded("gated", () => {});
              if (!ok) closeOverlays();
            }}
          />
        </div>
      </div>
    );
  };

  /* Event delegation for compare tiles + job match items */
  const expandedRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!expandedRef.current) return;
    const el = expandedRef.current;

    // Tag ALL sidebar mini-cards (the single "Compare to your current role." card
    // and the list under "Explore potential pivots.") so they share hover + gating.
    const sidebarMiniCards = el.querySelectorAll(
      "aside .bg-white.rounded-lg.shadow-sm.border.border-gray-200.p-3",
    );
    sidebarMiniCards.forEach((node, idx) => {
      const card = node as HTMLElement;
      // Give all of them the same hover and gating via this data-attr:
      card.setAttribute("data-pivot-card", "");
      card.style.cursor = "pointer";

      // Additionally, tag the FIRST one (the compare-to-current-role card).
      if (idx === 0) {
        card.setAttribute("data-compare-current-role-card", "");
      }
    });

    function handleClick(e: MouseEvent) {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      const selectors = [
        // ✅ Gate pivots AND compare-to-current-role mini-cards:
        "[data-pivot-card]",
        "[data-compare-current-role-card]",

        // (kept) generic compare tiles
        "[data-compare-card]",
        ".compare-card",

        // (kept) explicit "Compare" buttons
        "[data-compare]",
        ".btn-compare",

        // (kept) job match rows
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

  const exploreBox = useMemo(() => {
    // This can remain if you want the "Explore role:" badge after first explore.
    // It doesn't show anything pre-signup unless you push nav, so safe.
    const currentSnap = nav.current;
    const boxTitle = currentSnap?.exploredTitle ?? null;
    const boxColor = (currentSnap?.activeColor as Color | null) ?? null;
    if (!(nav.index > 0 && boxTitle && boxColor && !animating)) return null;
    const { left, top } = toClient(YOU.x - 72, YOU.y + 70);
    return (
      <div
        style={{
          position: "absolute",
          left,
          top,
          width: 150,
          height: 84,
          zIndex: 60,
          pointerEvents: "none",
        }}
      >
        <div
          className="w-[150px] h-[84px] flex items-center justify-center text-center rounded-2xl"
          style={{
            border: `3px solid ${BOX[boxColor].border}`,
            background: BOX[boxColor].bg,
            color: BOX[boxColor].text,
            fontFamily: "var(--font-be-vietnam-pro)",
            boxShadow: `0 8px 24px rgba(0,0,0,0.06)`,
          }}
        >
          <div className="px-6 leading-tight">
            <div className="text-[10px] font-semibold mb-1">Explore role:</div>
            <div className="text-[12px] font-extrabold">{boxTitle}</div>
          </div>
        </div>
      </div>
    );
  }, [nav, animating, toClient]);

  /* ===== RENDER ===== */
  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Career Path — Pre-Sign-Up</h1>
      </div>

      <div className="mt-16 p-4 max-w-8xl mx-auto relative">
        <h2 className="text-3xl font-bold mb-16 text-center">
          Complete Career Path
        </h2>

        <div
          className="relative w-full flex justify-center items-center"
          ref={wrapperRef}
        >
          {/* SVG base */}
          <svg
            ref={svgRef}
            width="100%"
            height="100%"
            viewBox="50 -75 1000 750"
            className="border border-gray-200 bg-white rounded-lg max-w-none min-h-[700px] h-[70vh]"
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

            {/* Masked network (dashed) */}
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

            {/* Active path glow */}
            {activeColor && (
              <g pointerEvents="none">
                <path
                  d={overlayPath(activeColor, "third")}
                  stroke={BRAND[activeColor].stroke}
                  strokeWidth={10}
                  strokeLinecap="round"
                  fill="none"
                  filter="url(#path-glow)"
                  opacity="0.45"
                  vectorEffect="non-scaling-stroke"
                />
                <path
                  d={overlayPath(activeColor, "third")}
                  stroke={BRAND[activeColor].stroke}
                  strokeWidth={3.2}
                  strokeLinecap="round"
                  fill="none"
                  opacity="0.9"
                  vectorEffect="non-scaling-stroke"
                />
              </g>
            )}

            {/* YOU */}
            <g>
              <circle
                cx={YOU.x}
                cy={YOU.y}
                r={YOU_RADIUS}
                fill="#FFFAFA"
                className="transition-all duration-300"
              />
            </g>

            <text
              x={YOU.x}
              y={YOU.y - 70}
              textAnchor="middle"
              className="text-[#001A32] text-[10px] font-medium"
              style={{ fontFamily: "var(--font-be-vietnam-pro)" }}
            >
              Name
            </text>

            {/* FIRST-LAYER titles */}
            {(["green", "blue", "orange"] as Color[]).map((c) => {
              const [a, b] = twoLine(firstTitle(c));
              return (
                <g key={`first-${c}`}>
                  <text
                    x={CENTERS.first[c].x}
                    y={CENTERS.first[c].y + 44}
                    textAnchor="middle"
                    className="text-[#001A32] text-[10px] font-medium"
                    style={{ fontFamily: "var(--font-be-vietnam-pro)" }}
                  >
                    <tspan>{a}</tspan>
                    {b && (
                      <tspan x={CENTERS.first[c].x} dy="12">
                        {b}
                      </tspan>
                    )}
                  </text>
                </g>
              );
            })}

            {/* SECOND-LAYER titles + ghosts */}
            {(["green", "blue", "orange"] as Color[]).map((c) => {
              const [a, b] = twoLine(secondTitle(c));
              const offsets = {
                blue: { x: 747, y: 30 },
                orange: { x: 751, y: 250 },
                green: { x: 747, y: 550 },
              } as const;

              return (
                <g key={`second-${c}`}>
                  <Ghost
                    layer="second"
                    color={c}
                    animating={animating}
                    moving={moving}
                  />
                  {activeColor === c && !animating && (
                    <text
                      x={offsets[c].x}
                      y={offsets[c].y}
                      textAnchor="middle"
                      className="text-[#001A32] text-[10px] font-medium"
                      style={{ fontFamily: "var(--font-be-vietnam-pro)" }}
                    >
                      <tspan>{a}</tspan>
                      {b && (
                        <tspan x={offsets[c].x} dy="12">
                          {b}
                        </tspan>
                      )}
                    </text>
                  )}
                </g>
              );
            })}

            {/* THIRD-LAYER ghost + label */}
            <g>
              <Ghost
                layer="third"
                color={(activeColor || "green") as Color}
                animating={animating}
                moving={moving}
              />
              {activeColor &&
                !animating &&
                (() => {
                  const tTitle = thirdTitle(activeColor);
                  const [a, b] = twoLine(tTitle);
                  return (
                    <text
                      x="980"
                      y="300"
                      textAnchor="start"
                      className="text-[#001A32] text-[10px] font-medium"
                      style={{ fontFamily: "var(--font-be-vietnam-pro)" }}
                    >
                      <tspan>{a}</tspan>
                      {b && (
                        <tspan x="980" dy="12">
                          {b}
                        </tspan>
                      )}
                    </text>
                  );
                })()}
            </g>
          </svg>

          {/* ---------- HTML overlays (pixel-accurate) ---------- */}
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

          {/* Explore box */}
          {exploreBox}

          {/* Active role card */}
          {activeCard && !moving && (
            <RoleCardOverlay
              layer={activeCard.layer}
              color={activeCard.color}
            />
          )}

          {/* Expanded overlay */}
          {expanded && !moving && (
            <>
              <div
                className="absolute left-0 top-0 w-full h-full"
                style={{ background: "rgba(0,0,0,0.25)", zIndex: 90 }}
                onClick={() => setExpanded(null)}
              />
              <div
                ref={expandedRef}
                className="expanded-overlay absolute left-1/2 top-1/2 [transform:translate(-50%,-50%)]"
                style={{
                  width: 1200,
                  height: 810,
                  zIndex: 100,
                  pointerEvents: "none",
                  // @ts-expect-error custom CSS var for brand color
                  "--brand": expanded?.data?.color
                    ? BRAND[expanded.data.color].stroke
                    : "#9BB7C5",
                }}
                onClick={(e) => e.stopPropagation()}
              >
                {(() => {
                  return (
                    <div
                      className="relative [transform:scale(0.8)] origin-center"
                      style={{ pointerEvents: "auto" }}
                    >
                      <Card
                        variant="roleExpanded"
                        roleTitle={expanded.data.roleTitle}
                        salaryAmount={expanded.data.salaryAmount}
                        matchPercent={expanded.data.matchPercent}
                        certificate={expanded.data.certificate}
                        completedYears={expanded.data.completedYears}
                        totalYears={expanded.data.totalYears}
                        certifications={expanded.data.certifications}
                        description={expanded.data.description}
                        requirements={expanded.data.requirements}
                        education={expanded.data.education}
                        avgTimeToNextRole={expanded.data.avgTimeToNextRole}
                        roleColor={expanded.data.color}
                        keySkillsMatch={
                          metaCache[
                            currentJob(expanded.layer, expanded.data.color)
                              .jobId
                          ]?.extras?.keySkillsMatch ?? []
                        }
                        // Compare button — GATED
                        onCompare={() => {
                          const ok = guarded("gated", () => {});
                          if (!ok) closeOverlays();
                        }}
                        // Explore — GATED
                        onExplore={() => {
                          const ok = guarded("gated", () => {});
                          if (!ok) closeOverlays();
                        }}
                        // Job Matches — GATED (this is the "Job Matches" button)
                        onSeeDetails={() => {
                          const ok = guarded("gated", () => {});
                          if (!ok) closeOverlays();
                        }}
                        onClose={() => setExpanded(null)}
                      />

                      {/* Hovers */}
                      <style jsx global>{`
                        /* Compare tiles hover */
                        .compare-card,
                        [data-compare-card],
                        .compare-current-role-card,
                        [data-compare-current-role-card] {
                          cursor: pointer;
                          transition:
                            transform 200ms ease,
                            box-shadow 200ms ease,
                            border-color 200ms ease,
                            background-color 200ms ease;
                        }
                        .compare-card:hover,
                        [data-compare-card]:hover,
                        .compare-current-role-card:hover,
                        [data-compare-current-role-card]:hover {
                          transform: translateY(-2px);
                          box-shadow: 0 12px 24px rgba(0, 0, 0, 0.12);
                          border-color: var(--brand);
                          background-color: #ffffff;
                        }

                        /* Explore potential pivots — hover (NO border, NO shadow) */
                        [data-pivot-card] {
                          cursor: pointer;
                          transition:
                            transform 180ms ease,
                            background-color 180ms ease,
                            border-color 180ms ease,
                            box-shadow 180ms ease;
                        }
                        [data-pivot-card]:hover {
                          transform: translateY(-2px);
                          background-color: #f9fafb;
                          border-color: transparent !important;
                          box-shadow: none !important;
                        }

                        /* Optional: job-match clickable rows if your Card marks them */
                        [data-job-match],
                        .job-match {
                          cursor: pointer;
                          transition: background-color 160ms ease;
                        }
                        [data-job-match]:hover,
                        .job-match:hover {
                          background-color: #f9fafb;
                        }
                      `}</style>
                    </div>
                  );
                })()}
              </div>
            </>
          )}
        </div>

        <div className="mt-6 flex gap-3 justify-center">
          <Button variant="secondary" onClick={resetMap}>
            Reset Map
          </Button>
        </div>
      </div>

      {/* Sign-Up modal (popup shell) */}
      <SignUpPrompt open={signUpPromptShown} onClose={closePrompt} />
    </div>
  );
}

export default function Page() {
  return <CareerMap />;
}
