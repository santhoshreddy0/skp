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
const DEMO_USER_ID = "user_001";

async function api<T>(path: string) {
  const isAbsolute = /^https?:\/\//i.test(path);
  const useSameOrigin = path.startsWith("/api/");
  const url = isAbsolute ? path : useSameOrigin ? path : `${API_BASE}${path}`;
  const res = await fetch(url, { cache: "no-store" });
  const raw = await res
    .clone()
    .text()
    .catch(() => "");
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}: ${raw}`);
  return JSON.parse(raw) as T;
}
const getHistory = (userId: string) =>
  api<{ history_api: { recent_exp_hist?: { prev_exp?: string } } }>(
    `/api/career-pathing/career-path/${encodeURIComponent(userId)}/history`,
  );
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
const getCompare = (jobId: string) =>
  api<{ job_id: string; compare: Record<string, unknown> }>(
    `/api/career-pathing/career-path/vertical_progressions/job/${encodeURIComponent(jobId)}/compare`,
  );

/* SVG coordinates */
const YOU = { x: 343, y: 300 };
const YOU_RADIUS = 57.57;
const YOU_LEFT = YOU.x - YOU_RADIUS;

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

/* Titles & Z0 — deep pools so explore refreshes */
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

/* History dock */
const DOCK = { firstSlot: { x: YOU_LEFT - 87, y: YOU.y }, dx: 24 };
const DOCK_COLLAPSED_DX = 24;
const CHIP_OVERLAP = 8; // colored overlaps gray a bit
const DOCK_DX_LIVE = DOCK.dx - CHIP_OVERLAP;

type DockToken = { index: number; kind: "gray" | "colored"; lane?: Color };
function getDockTokens(history: ZState[], currentIndex: number): DockToken[] {
  if (currentIndex === 0) return [];
  const tokens: DockToken[] = [{ index: 0, kind: "gray" }];
  for (let idx = 1; idx <= currentIndex - 1; idx++) {
    const snap = history[idx];
    if (snap)
      tokens.push({
        index: idx,
        kind: "colored",
        lane: (snap.activeColor ?? "green") as Color,
      });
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

  return { toClient };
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
      opacity={0.6}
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

  // Left rail label
  const [prevExp, setPrevExp] = useState<string>("Previous Role");
  useEffect(() => {
    getHistory(DEMO_USER_ID)
      .then(({ history_api }) => {
        setPrevExp(history_api?.recent_exp_hist?.prev_exp || "Previous Role");
      })
      .catch(() => {});
  }, []);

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
  type PrevMoving = { x: number; y: number; color: Color };
  const [prevMoving, setPrevMoving] = useState<PrevMoving | null>(null);
  const [showEducation, setShowEducation] = useState(true);
  const [showPrevRole, setShowPrevRole] = useState(true);
  const [showEduPrevLine, setShowEduPrevLine] = useState(true);
  const [morphLabel, setMorphLabel] = useState<string>("Current Role");

  const [animating, setAnimating] = useState(false);
  const [animT, setAnimT] = useState(0);
  const [dockExpanded, setDockExpanded] = useState(false);

  const atStart = nav.index === 0;
  const currentSnap = nav.current;
  const prevSnap = nav.index > 0 ? nav.history[nav.index - 1] : null;

  const boxTitle = currentSnap?.exploredTitle ?? null;
  const boxColor = (currentSnap?.activeColor as Color | null) ?? null;
  const prevTitleForLeftNode =
    prevSnap?.exploredTitle ?? (atStart ? prevExp : null);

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

      const duration = 2100;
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

  const animatePrevToDock = (laneColor: Color) => {
    const from = { x: YOU.x, y: YOU.y };
    const to = { x: DOCK.firstSlot.x, y: DOCK.firstSlot.y };
    const duration = 450;
    const t0 = Date.now();
    setPrevMoving({ ...from, color: laneColor });
    const tick = () => {
      const raw = Math.min(1, (Date.now() - t0) / duration);
      const t = 0.5 - 0.5 * Math.cos(Math.PI * raw);
      const x = from.x + (to.x - from.x) * t;
      const y = from.y + (to.y - from.y) * t;
      setPrevMoving((p) => (p ? { ...p, x, y } : p));
      if (raw < 1) requestAnimationFrame(tick);
      else setTimeout(() => setPrevMoving(null), 60);
    };
    requestAnimationFrame(tick);
  };

  // Z+1 job generation
  function getJobs(
    seed: string,
    color: Color,
    need: number,
    exclude: Set<string>,
  ): Job[] {
    const list = MOCK_JOBS[color];
    const start = (seed.charCodeAt(0) + seed.length) % list.length;
    const out: Job[] = [];
    let i = 0,
      idx = start;
    while (out.length < need && i < list.length * 3) {
      const title = list[idx % list.length];
      if (title) {
        const jobId = toId(title, color);
        if (!exclude.has(jobId)) {
          out.push({ jobId, title, color, layer: "third" });
          exclude.add(jobId);
        }
      }
      idx++;
      i++;
    }
    return out;
  }

  function computeZPlus1(clickedColor: Color, clickedLayer: Layer): ZState {
    const cur = nav.current!;
    const cIdx = idxForLayer(clickedLayer);
    const clickedJob = cur.lanes[clickedColor].visible[cIdx];

    if (!clickedJob) return { ...cur };

    const next: ZState = {
      ...cur,
      id: "",
      z: 0,
      youJobId: clickedJob.jobId,
      youTitle: clickedJob.title,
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
    setExpanded(null);
    setActiveCard(null);

    const current = nav.current!;
    setMorphLabel(current.exploredTitle ?? current.youTitle ?? "Current Role");

    const along = animateAlongPath(color, layer, "back");
    if (nav.index > 0 && current.activeColor)
      animatePrevToDock(current.activeColor);

    await along; // wait until token finishes traveling
    const next = computeZPlus1(color, layer);
    nav.push(next);
  };

  const handleBackSteps = (steps = 1) => {
    const targetIndex = Math.max(0, nav.index - steps);
    const atStartSnap = targetIndex === 0;
    setShowEducation(atStartSnap);
    setShowPrevRole(atStartSnap);
    setShowEduPrevLine(atStartSnap);
    setMoving(null);
    setActiveCard(null);
    setExpanded(null);
    setDockExpanded(true);
    nav.jumpTo(targetIndex, { prune: true });
  };

  const resetMap = () => {
    nav.toStart();
    setMoving(null);
    setActiveColor(null);
    setActiveCard(null);
    setExpanded(null);
    setShowEducation(true);
    setShowPrevRole(true);
    setShowEduPrevLine(true);
    setAnimating(false);
    setAnimT(0);
    setDockExpanded(true);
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
      (row as SkillsApiResponse)?.key_skills_match ??
      (row as SkillsApiResponse)?.skills?.key_skills_match ??
      (row as SkillsApiResponse)?.skills?.key_skills;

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
    setActiveCard({ layer: "first", color });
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

  // morph label path
  const rawT = animT;
  const t = ease(rawT);
  const P0 = { x: YOU.x, y: YOU.y + 106 };
  const P1 = { x: YOU.x - 80, y: YOU.y + 24 };
  const P2 = { x: 215, y: 340 };
  const qx = (1 - t) * (1 - t) * P0.x + 2 * (1 - t) * t * P1.x + t * t * P2.x;
  const qy = (1 - t) * (1 - t) * P0.y + 2 * (1 - t) * t * P1.y + t * t * P2.y;
  const morphOpacity = 1 - t;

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

    // Hide other nodes in explored lane during motion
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
    if (moving) return null; // hide cards during motion
    const j = currentJob(layer, color);
    const m = metaCache[j.jobId]; // numbers + details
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
            onCompare={async () => {
              if (color === "green") {
                const numeric = numericId(j.jobId);
                if (numeric) {
                  const [skills, compare] = await Promise.allSettled([
                    getSkills(numeric),
                    getCompare(numeric),
                  ]);
                  console.log(
                    "skills",
                    skills.status === "fulfilled"
                      ? (skills.value as Record<string, unknown>).skills
                      : null,
                  );
                  console.log(
                    "compare",
                    compare.status === "fulfilled"
                      ? (compare.value as Record<string, unknown>).compare
                      : null,
                  );
                }
              }
            }}
            onSeeDetails={async () => {
              await Promise.all([ensureMeta(j), ensureSkills(j)]);
              setExpanded({ data, layer });
            }}
            onExplore={() => handleExplore(color, layer)}
          />
        </div>
      </div>
    );
  };

  const PrevMovingOverlay = () => {
    if (!prevMoving) return null;
    const size = 56;
    const { left, top } = toClient(prevMoving.x, prevMoving.y);
    return (
      <div
        style={{
          position: "absolute",
          left: left - size / 2,
          top: top - size / 2,
          width: size,
          height: size,
          zIndex: 22,
          pointerEvents: "none",
        }}
      >
        <div className="w-14 h-14 flex items-center justify-center">
          <Button
            variant={BRAND[prevMoving.color].btn.normal}
            className="w-12 h-12 rounded-full pointer-events-none"
          />
        </div>
      </div>
    );
  };

  const DockPillOverlay = ({
    x,
    y,
    label,
    onClick,
  }: {
    x: number;
    y: number;
    label: string;
    onClick: () => void;
  }) => {
    const { left, top } = toClient(x, y);
    return (
      <div
        style={{
          position: "absolute",
          left: left - 172,
          top: top - 20,
          width: 172,
          height: 40,
          zIndex: 25,
        }}
        onClick={(e) => {
          e.stopPropagation();
          onClick();
        }}
      >
        <div className="px-4 py-2 rounded-xl border border-gray-200 bg-white shadow-sm flex items-center gap-2 text-[12px] font-medium select-none">
          <span style={{ transform: "translateY(-1px)" }}>
            {dockExpanded ? "›" : "‹"}
          </span>
          <span>{label}</span>
        </div>
      </div>
    );
  };

  const exploreBox = useMemo(() => {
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
  }, [nav.index, boxTitle, boxColor, animating, toClient]);

  /* ===== RENDER ===== */
  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Career Map — API Integrated</h1>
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
              <mask id="hide-inside-nodes" maskUnits="userSpaceOnUse">
                <rect
                  x="-5000"
                  y="-5000"
                  width="10000"
                  height="10000"
                  fill="white"
                />
                {(["green", "blue", "orange"] as Color[]).map((c) => (
                  <circle
                    key={`m1-${c}`}
                    cx={CENTERS.first[c].x}
                    cy={CENTERS.first[c].y}
                    r="22"
                    fill="black"
                  />
                ))}
                {(["green", "blue", "orange"] as Color[]).map((c) => (
                  <circle
                    key={`m2-${c}`}
                    cx={CENTERS.second[c].x}
                    cy={CENTERS.second[c].y}
                    r="22"
                    fill="black"
                  />
                ))}
                <circle
                  cx={CENTERS.third.final.x}
                  cy={CENTERS.third.final.y}
                  r="22"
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
            </defs>

            {/* Left timeline */}
            {showEducation && (
              <g style={{ opacity: 1, transition: "opacity 350ms ease" }}>
                <circle
                  cx="80"
                  cy="300"
                  r="24"
                  stroke="#8D8D8D"
                  strokeOpacity="0.43"
                  strokeWidth="3"
                  fill="none"
                />
                {!moving && (
                  <text
                    x="80"
                    y="340"
                    textAnchor="middle"
                    className="text-[#001A32] text-[10px] font-medium"
                    style={{ fontFamily: "var(--font-be-vietnam-pro)" }}
                  >
                    Education
                  </text>
                )}
              </g>
            )}

            {/* Education -> Previous Role connector */}
            <path
              d="M104 300H191"
              stroke="#8D8D8D"
              strokeOpacity="0.43"
              strokeWidth="3"
              fill="none"
              style={{
                opacity: showPrevRole && showEduPrevLine ? 1 : 0,
                transition: "opacity 200ms ease",
              }}
            />

            {/* Previous Role circle */}
            {showPrevRole && (
              <circle
                cx="215"
                cy="300"
                r="24"
                stroke="#8D8D8D"
                strokeOpacity="0.43"
                strokeWidth="3"
                fill="none"
              />
            )}

            {/* Prev Role -> YOU connector */}
            <path
              d="M239 300H319"
              stroke="#8D8D8D"
              strokeOpacity="0.43"
              strokeWidth="3"
              fill="none"
            />

            {/* Morphing label during animation */}
            {animating ? (
              <text
                x={qx}
                y={qy}
                textAnchor="middle"
                className="text-[#001A32] text-[10px] font-medium"
                style={{
                  fontFamily: "var(--font-be-vietnam-pro)",
                  opacity: morphOpacity,
                  transition: "opacity 120ms linear",
                  pointerEvents: "none",
                }}
              >
                {morphLabel}
              </text>
            ) : (
              prevTitleForLeftNode && (
                <text
                  x={215}
                  y={340}
                  textAnchor="middle"
                  className="text-[#001A32] text-[10px] font-medium"
                  style={{ fontFamily: "var(--font-be-vietnam-pro)" }}
                >
                  {prevTitleForLeftNode}
                </text>
              )
            )}

            {/* Masked network (dashed) */}
            <g mask="url(#hide-inside-nodes)">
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
            </g>

            {/* Active path glow — lighter, cross-browser */}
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

            {/* YOU — halo appears only after first explore */}
            <g>
              <circle
                cx={YOU.x}
                cy={YOU.y}
                r={YOU_RADIUS}
                fill="#FFFAFA"
                className="transition-all duration-300"
                style={{
                  filter:
                    nav.index > 0 && boxColor
                      ? `drop-shadow(0 0 22px ${BRAND[boxColor].stroke})`
                      : "none",
                }}
              />
              <circle
                cx={YOU.x}
                cy={YOU.y}
                r={YOU_RADIUS}
                fill="none"
                stroke={
                  nav.index > 0 && boxColor
                    ? BRAND[boxColor].stroke
                    : "transparent"
                }
                strokeWidth={nav.index > 0 && boxColor ? 2 : 0}
                opacity={0.9}
                style={{
                  transition: "stroke 200ms ease, stroke-width 200ms ease",
                }}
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

          {/* Floating previous token */}
          <PrevMovingOverlay />

          {/* ===== History dock: only after first explore ===== */}
          {(() => {
            if (nav.index === 0) return null; // no dock at Z0

            const all = getDockTokens(nav.history, nav.index);
            if (!all.length) return null;

            const newestFirst = [...all].sort((a, b) => b.index - a.index);
            const autoCollapse = newestFirst.length > 2;
            const isCollapsed = autoCollapse ? !dockExpanded : false;

            const visibleNewestFirst = isCollapsed
              ? newestFirst.slice(0, 2)
              : newestFirst;
            // draw in left→right order
            const drawLeftToRight = [...visibleNewestFirst].reverse();

            const dx = isCollapsed ? DOCK_COLLAPSED_DX : DOCK_DX_LIVE;

            const firstPos = { x: DOCK.firstSlot.x, y: DOCK.firstSlot.y };
            const leftmostX = firstPos.x - (drawLeftToRight.length - 1) * dx;

            // baseline to leftmost chip
            const { left: x1, top: y } = toClient(
              YOU.x - YOU_RADIUS,
              firstPos.y,
            );
            const { left: x2 } = toClient(leftmostX, firstPos.y);

            return (
              <>
                {/* Baseline */}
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
                  <line
                    x1={x1}
                    y1={y}
                    x2={x2}
                    y2={y}
                    stroke="#CECECE"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                </svg>

                {/* Toggle pill (only if >2 total) */}
                {newestFirst.length > 2 && (
                  <DockPillOverlay
                    x={leftmostX - 28}
                    y={firstPos.y}
                    label={
                      isCollapsed
                        ? `Show ${newestFirst.length - visibleNewestFirst.length} past node${
                            newestFirst.length - visibleNewestFirst.length === 1
                              ? ""
                              : "s"
                          }`
                        : "Hide"
                    }
                    onClick={() => setDockExpanded(!dockExpanded)}
                  />
                )}

                {/* Chips (left→right). Colored chip lands closer to YOU. */}
                {drawLeftToRight.map((t, i) => {
                  const pos = { x: leftmostX + i * dx, y: firstPos.y };
                  const onClick = () => {
                    const steps = nav.index - t.index;
                    if (steps > 0) handleBackSteps(steps);
                  };
                  const variant: ButtonVariant =
                    t.kind === "gray"
                      ? ("back-gray-circle" as ButtonVariant)
                      : BRAND[(t.lane as Color) ?? "green"].btn.normal;

                  const { left, top } = toClient(pos.x, pos.y);
                  return (
                    <div
                      key={`dock-${t.kind}-${t.index}`}
                      style={{
                        position: "absolute",
                        left: left - 28,
                        top: top - 28,
                        width: 56,
                        height: 56,
                        zIndex: 24 + i, // ensure colored overlays gray where they overlap
                      }}
                    >
                      <div className="w-14 h-14 flex items-center justify-center">
                        <Button
                          variant={variant}
                          className="w-12 h-12 rounded-full"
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

          {/* Explore box (only after explore) */}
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
                className="absolute left-1/2 top-1/2 [transform:translate(-50%,-50%)]"
                style={{
                  width: 1200,
                  height: 810,
                  zIndex: 100,
                  pointerEvents: "none",
                }}
                onClick={(e) => e.stopPropagation()}
              >
                {(() => {
                  const j = currentJob(expanded.layer, expanded.data.color);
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
                        onCompare={async () => {
                          if (expanded.data.color === "green") {
                            const numeric = numericId(j.jobId);
                            if (numeric) {
                              const [skills, compare] =
                                await Promise.allSettled([
                                  getSkills(numeric),
                                  getCompare(numeric),
                                ]);
                              console.log(
                                "skills",
                                skills.status === "fulfilled"
                                  ? (skills.value as Record<string, unknown>)
                                      .skills
                                  : null,
                              );
                              console.log(
                                "compare",
                                compare.status === "fulfilled"
                                  ? (compare.value as Record<string, unknown>)
                                      .compare
                                  : null,
                              );
                            }
                          }
                        }}
                        onSeeDetails={() => {}}
                        onExplore={() =>
                          handleExplore(expanded.data.color, expanded.layer)
                        }
                        onClose={() => setExpanded(null)}
                      />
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
    </div>
  );
}

export default function Page() {
  return <CareerMap />;
}
