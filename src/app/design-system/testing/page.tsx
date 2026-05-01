"use client";

import { useEffect, useState, useRef, type ComponentProps } from "react";
import Button from "../../../components/ui/Button";
import { Card } from "../../../components/ui/Card";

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
  // keep extras for future use (not passed to Card)
  extras?: {
    certifications?: string[];
    description?: string;
    requirements?: string[];
    education?: string[];
    avgTimeToNextRole?: string;
    keySkillsMatch?: { label: string; matched: boolean }[];
  };
};

// API Response Types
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

// API Response Types for Details and Metrics
type DetailsResponse = {
  salary?: string | number;
  match_score?: string | number;
  certifications?: string[];
  description?: string;
  requirements?: string[];
  education?: string[];
  avg_time_to_next_role?: string;
};

type MetricsResponse = {
  salary?: string | number;
  match_score?: string | number;
  timeline?: (string | number)[];
};

type RoleData = {
  roleTitle: string;
  salaryAmount: string;
  matchPercent: number;
  certificate: string;
  completedYears: number;
  totalYears: number;
  color: Color;
  // details (new)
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

const LAYER_IDX: Record<Layer, number> = { first: 1, second: 2, third: 3 };
const idxForLayer = (layer: Layer) =>
  layer === "first" ? 0 : layer === "second" ? 1 : 2;

/* ============================
   API (Next → FastAPI)
============================ */
const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? "";
const DEMO_USER_ID = "user_001";

async function api<T>(path: string, signal?: AbortSignal) {
  const isAbsolute = /^https?:\/\//i.test(path);
  const useSameOrigin = path.startsWith("/api/");
  const url = isAbsolute ? path : useSameOrigin ? path : `${API_BASE}${path}`;
  const res = await fetch(url, { cache: "no-store", signal });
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

/* ============================
   Layout & Path
============================ */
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
    d.replace(/^M-?\d+(?:\.\d+)?\s-?\d+(?:\.\d+)?\s*/, "");
  const keepToSecond = [p.first, p.bridges[0], p.second];
  if (upTo === "first") return [p.first, p.bridges[0]].join(" ");
  if (upTo === "second") return keepToSecond.join(" ");
  const bridge2_cont = stripMoveTo(p.bridges[1]);
  const third_cont = stripMoveTo(p.third);
  return [...keepToSecond, bridge2_cont, third_cont].join(" ");
}

/* ============================
   Titles & Z0
============================ */
const MOCK_JOBS: Record<Color, string[]> = {
  green: [
    "Pediatric Charge Nurse",
    "Pediatric Nurse Manager",
    "Pediatric Unit Director",
  ],
  blue: ["Emergency Room Nurse", "ICU Nurse", "Neonatal Nurse"],
  orange: ["Nurse Educator", "Nurse Researcher", "Nurse Administrator"],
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

/* ============================
   History dock
============================ */
const DOCK = { firstSlot: { x: YOU_LEFT - 87, y: YOU.y }, dx: 24 };
const DOCK_COLLAPSED_DX = 24;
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

/* ============================
   Component
============================ */
export default function CareerMapPage() {
  const nav = useZNavigator(buildZ0());

  // mounted gate to avoid stale state writes
  const mountedRef = useRef(true);
  useEffect(
    () => () => {
      mountedRef.current = false;
    },
    [],
  );
  const safeSetMeta = (
    updater: (m: Record<string, RoleMeta>) => Record<string, RoleMeta>,
  ) => {
    if (!mountedRef.current) return;
    setMetaCache(updater);
  };

  // Left rail “Previous Role”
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

  // Anim helpers
  const ease = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * t);
  const animateAlongPath = (
    color: Color,
    layer: Layer,
    direction: "forward" | "back",
  ) => {
    setActiveColor((prev) => prev ?? color);
    setShowEducation(false);
    setShowPrevRole(false);
    setShowEduPrevLine(false);
    setAnimating(true);
    setAnimT(0);

    const d = overlayPath(color, layer);
    const temp = document.createElementNS("http://www.w3.org/2000/svg", "path");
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
        setTimeout(() => setMoving(null), 120);
      }
    };
    requestAnimationFrame(tick);
  };
  const animatePrevToDock = (laneColor: Color) => {
    const from = { x: YOU.x, y: YOU.y };
    const to = { x: DOCK.firstSlot.x, y: DOCK.firstSlot.y };
    const duration = 2100;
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

  // Z+1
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
    const cur = nav.current;
    if (!cur) throw new Error("Current state is undefined");

    const cIdx = idxForLayer(clickedLayer);
    const clickedJob = cur.lanes[clickedColor].visible[cIdx];
    if (!clickedJob) throw new Error("Clicked job is undefined");

    const next: ZState = {
      ...cur,
      id: "",
      z: 0,
      youJobId: clickedJob.jobId,
      youTitle: clickedJob.title,
      activeColor: clickedColor,
      activeLayer: clickedLayer,
      exploredTitle: clickedJob.title,
      parked: [clickedJob, ...cur.parked].slice(0, 3),
      lanes: {
        green: { color: "green", visible: [...cur.lanes.green.visible] },
        blue: { color: "blue", visible: [...cur.lanes.blue.visible] },
        orange: { color: "orange", visible: [...cur.lanes.orange.visible] },
      },
    };

    const lane = next.lanes[clickedColor];
    const curLane = cur.lanes[clickedColor];
    const [first, second, third] = curLane.visible;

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

  const handleExplore = (color: Color, layer: Layer) => {
    setExpanded(null);
    setActiveCard(null);
    const current = nav.current;
    if (!current) return;

    setMorphLabel(current.exploredTitle ?? current.youTitle ?? "Current Role");
    animateAlongPath(color, layer, "back");
    if (nav.index > 0 && current.activeColor)
      animatePrevToDock(current.activeColor);
    const next = computeZPlus1(color, layer);
    nav.push(next);
  };
  const handleBackSteps = (steps = 1) => {
    const targetIndex = Math.max(0, nav.index - steps);
    const atStart = targetIndex === 0;
    setShowEducation(atStart);
    setShowPrevRole(atStart);
    setShowEduPrevLine(atStart);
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
  const nodeOpacity = (layer: Layer, color: Color) => {
    if (!moving) return 1;
    if (color !== moving.color) return 1;
    const cur = LAYER_IDX[layer];
    const movingIdx = LAYER_IDX[moving.layer];
    return cur < movingIdx ? 0 : 1;
  };

  /* ============================
     Meta (numbers + details)
  ============================ */
  function numericId(jobId: string): string | null {
    if (/^\d{4,}$/.test(jobId)) return jobId;
    const m = jobId.match(/\d{4,}/);
    return m ? m[0] : null;
  }

  // attempt to resolve a backend-usable id for any job
  async function resolveJobId(job: Job): Promise<string> {
    const nid = numericId(job.jobId);
    if (nid) return nid;
    try {
      const q = encodeURIComponent(job.title);
      const r = await api<{ job_id?: string }>(
        `/api/career-pathing/jobs/resolve?title=${q}`,
      );
      return r?.job_id ? String(r.job_id) : job.jobId;
    } catch {
      return job.jobId;
    }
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

    const trues = ksm?.True ?? ksm?.true ?? ksm?.matched ?? ksm?.has ?? [];
    const falses = ksm?.False ?? ksm?.false ?? ksm?.gaps ?? ksm?.missing ?? [];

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
      return ksm
        .map((s: SkillItem) => ({
          label: String(s?.name ?? s?.label ?? s ?? "").trim(),
          matched: Boolean(
            s?.matched ??
              s?.has ??
              (typeof s?.score === "number" ? s.score >= 0.5 : false),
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
      const jid = await resolveJobId(job);
      const res = await getSkills(jid);
      const items = normalizeSkillPayload(res, jid);

      safeSetMeta((m) => ({
        ...m,
        [job.jobId]: {
          ...(m[job.jobId] ?? { salaryAmount: "0" }),
          extras: { ...(m[job.jobId]?.extras ?? {}), keySkillsMatch: items },
        },
      }));
      return items;
    } catch {
      safeSetMeta((m) => ({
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
      const jid = await resolveJobId(job);
      const [detRes, metRes] = await Promise.all([
        getDetails(jid),
        getMetrics(jid).catch(() => null),
      ]);
      const details = detRes?.details ?? {};
      const metrics = metRes?.metrics ?? {};

      const pickSalary = (x: unknown) => (Array.isArray(x) ? x[0] : x);
      const salaryRaw = String(
        pickSalary((details as DetailsResponse)?.salary) ??
          pickSalary((metrics as MetricsResponse)?.salary) ??
          "0",
      );
      const salaryInt = parseInt(salaryRaw.replace(/[^\d]/g, ""), 10) || 0;
      const salaryK = Math.round(salaryInt / 1000).toString();

      const match =
        Number(
          (metrics as MetricsResponse)?.match_score ??
            (details as DetailsResponse)?.match_score ??
            0,
        ) || 0;

      const tl = Array.isArray((metrics as MetricsResponse)?.timeline)
        ? (metrics as MetricsResponse).timeline
        : [];
      const [completed, total] = tl?.map((x: unknown) => Number(x)) ?? [0, 0];
      const completedYears = Number.isFinite(completed) ? completed : 0;
      const totalYears = Number.isFinite(total) ? total : 0;

      const certifications = Array.isArray(
        (details as DetailsResponse)?.certifications,
      )
        ? (details as DetailsResponse).certifications
        : [];
      const certificate = certifications?.[0] ?? "—";

      return {
        salaryAmount: salaryK,
        matchPercent: match,
        certificate: String(certificate),
        completedYears,
        totalYears,
        extras: {
          certifications,
          description:
            typeof (details as DetailsResponse)?.description === "string"
              ? (details as DetailsResponse).description
              : undefined,
          requirements: Array.isArray(
            (details as DetailsResponse)?.requirements,
          )
            ? (details as DetailsResponse).requirements
            : undefined,
          education: Array.isArray((details as DetailsResponse)?.education)
            ? (details as DetailsResponse).education
            : undefined,
          avgTimeToNextRole:
            typeof (details as DetailsResponse)?.avg_time_to_next_role ===
            "string"
              ? (details as DetailsResponse).avg_time_to_next_role
              : undefined,
        },
      };
    } catch (e) {
      console.error("fetchRoleMeta failed:", e);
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
    safeSetMeta((m) => ({ ...m, [job.jobId]: meta }));
    return meta;
  }

  // prefetch green/first once on mount
  useEffect(() => {
    const current = nav.current;
    if (!current) return;

    const j = current.lanes.green.visible[0];
    if (j) {
      ensureMeta(j).catch(() => {});
      ensureSkills(j).catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // prefetch meta+skills for all visible nodes whenever lanes change (warm cards)
  useEffect(() => {
    const snap = nav.current;
    if (!snap) return;

    const jobs: Job[] = [
      ...snap.lanes.green.visible,
      ...snap.lanes.blue.visible,
      ...snap.lanes.orange.visible,
    ].filter(Boolean) as Job[];

    let cancelled = false;
    (async () => {
      const BATCH = 3;
      for (let i = 0; i < jobs.length; i += BATCH) {
        const slice = jobs.slice(i, i + BATCH);
        await Promise.all(
          slice.map(async (j) => {
            if (cancelled) return;
            await Promise.allSettled([ensureMeta(j), ensureSkills(j)]);
          }),
        );
        if (cancelled) break;
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    nav.index,
    nav.current?.lanes.green.visible,
    nav.current?.lanes.blue.visible,
    nav.current?.lanes.orange.visible,
  ]);

  function currentJob(layer: Layer, color: Color): Job {
    const current = nav.current;
    if (!current) throw new Error("Current state is undefined");

    const lane = current.lanes[color];
    const job = lane.visible[idxForLayer(layer)];
    if (!job) throw new Error("Job not found");
    return job;
  }

  const openFirst = async (color: Color) => {
    const j = currentJob("first", color);
    await Promise.allSettled([ensureMeta(j), ensureSkills(j)]);
    setActiveColor(color);
    setActiveCard({ layer: "first", color });
  };
  const openSecond = async (color: Color) => {
    const j = currentJob("second", color);
    await Promise.allSettled([ensureMeta(j), ensureSkills(j)]);
    setActiveCard({ layer: "second", color });
  };
  const openThird = async (color?: Color) => {
    const c = color ?? (activeColor || "green");
    const j = currentJob("third", c);
    await Promise.allSettled([ensureMeta(j), ensureSkills(j)]);
    setActiveCard({ layer: "third", color: c });
  };

  // morph label path
  const rawT = animT,
    t = ease(rawT);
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

  function NodeButton({ layer, color }: { layer: Layer; color: Color }) {
    const center =
      layer === "first"
        ? CENTERS.first[color]
        : layer === "second"
          ? CENTERS.second[color]
          : { x: CENTERS.third.final.x, y: CENTERS.third.final.y };

    const isMovingThis =
      !!moving && moving.color === color && moving.layer === layer;
    const pos = isMovingThis ? moving.pos : center;

    const chosen = activeCard?.layer === layer && activeCard.color === color;
    const variant = chosen ? BRAND[color].btn.solid : BRAND[color].btn.normal;
    const drawHalo = !(chosen || isMovingThis);

    return (
      <g
        style={{
          opacity: nodeOpacity(layer, color),
          transition: "opacity 200ms ease",
        }}
      >
        {drawHalo && (
          <circle
            cx={pos.x}
            cy={pos.y}
            r="18"
            stroke={BRAND[color].stroke}
            strokeWidth="2"
            fill="white"
            opacity={0.3}
          />
        )}
        <foreignObject
          x={pos.x - 28}
          y={pos.y - 28}
          width="56"
          height="56"
          style={{ zIndex: 20 }}
        >
          <div className="w-14 h-14 flex items-center justify-center">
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
        </foreignObject>
      </g>
    );
  }

  const renderRoleFO = (layer: Layer, color: Color) => {
    if (moving) return null;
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
      <foreignObject
        key={`${layer}-${color}`}
        x={pos.x}
        y={pos.y}
        width="422"
        height="230"
        style={{ zIndex: 50, pointerEvents: "none" }}
      >
        <div
          className="relative scale-65 origin-bottom-center"
          style={{ pointerEvents: "auto" }}
          onClick={(e) => e.stopPropagation()}
        >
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
              const jid = await resolveJobId(j);
              const [skills, compare] = await Promise.allSettled([
                getSkills(jid),
                getCompare(jid),
              ]);
              console.log(
                "skills",
                skills.status === "fulfilled" ? skills.value.skills : null,
              );
              console.log(
                "compare",
                compare.status === "fulfilled" ? compare.value.compare : null,
              );
            }}
            onSeeDetails={async () => {
              await Promise.all([ensureMeta(j), ensureSkills(j)]);
              setExpanded({ data, layer });
            }}
            onExplore={() => handleExplore(color, layer)}
          />
        </div>
      </foreignObject>
    );
  };

  function Ghost({
    layer,
    color,
  }: {
    layer: "second" | "third";
    color: Color;
  }) {
    const center =
      layer === "second"
        ? CENTERS.second[color]
        : { x: CENTERS.third.final.x, y: CENTERS.third.final.y };

    if (layer === "second" && activeColor === color) return null;
    if (layer === "third" && activeColor) return null;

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
      />
    );
  }

  // ===== RENDER =====
  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Career Map on the EC2</h1>
      </div>

      <div className="mt-16 p-4 max-w-8xl mx-auto relative">
        <h2 className="text-3xl font-bold mb-16 text-center">
          Complete Career Path
        </h2>

        <div className="flex justify-center items-center w-full">
          <svg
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
              <mask id="hide-inside-nodes">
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
              <g style={{ opacity: 1, transition: "opacity 350ms ease" }}>
                <circle
                  cx="215"
                  cy="300"
                  r="24"
                  stroke="#8D8D8D"
                  strokeOpacity="0.43"
                  strokeWidth="3"
                  fill="none"
                />
              </g>
            )}

            {/* Prev Role -> YOU connector */}
            <path
              d="M239 300H319"
              stroke="#8D8D8D"
              strokeOpacity="0.43"
              strokeWidth="3"
              fill="none"
            />

            {/* floating previous token */}
            {prevMoving && (
              <g pointerEvents="none">
                <circle
                  cx={prevMoving.x}
                  cy={prevMoving.y}
                  r="18"
                  stroke={BRAND[prevMoving.color].stroke}
                  strokeWidth="2"
                  fill="white"
                  opacity={0.9}
                />
                <foreignObject
                  x={prevMoving.x - 28}
                  y={prevMoving.y - 28}
                  width="56"
                  height="56"
                >
                  <div className="w-14 h-14 flex items-center justify-center pointer-events-none">
                    <Button
                      variant={BRAND[prevMoving.color].btn.normal}
                      className="w-12 h-12 rounded-full pointer-events-none"
                    />
                  </div>
                </foreignObject>
              </g>
            )}

            {/* moving explore token UNDER the YOU circle */}
            {moving && (
              <g pointerEvents="none">
                <circle
                  cx={moving.pos.x}
                  cy={moving.pos.y}
                  r="18"
                  stroke={BRAND[moving.color].stroke}
                  strokeWidth="2"
                  fill="white"
                  opacity={animT > 0.9 ? 0.75 : 0.9}
                />
                <foreignObject
                  x={moving.pos.x - 28}
                  y={moving.pos.y - 28}
                  width="56"
                  height="56"
                >
                  <div className="w-14 h-14 flex items-center justify-center pointer-events-none">
                    <Button
                      variant={BRAND[moving.color].btn.solid}
                      className="w-12 h-12 rounded-full pointer-events-none"
                    />
                  </div>
                </foreignObject>
              </g>
            )}

            {/* YOU */}
            <g>
              <circle
                cx={YOU.x}
                cy={YOU.y}
                r="57.57"
                fill="#FFFAFA"
                className="transition-all duration-300"
                style={{
                  filter: boxColor
                    ? `drop-shadow(0 0 28px ${BRAND[boxColor].stroke})`
                    : "none",
                }}
              />
              <circle
                cx={YOU.x}
                cy={YOU.y}
                r="57.57"
                fill="none"
                stroke={boxColor ? BRAND[boxColor].stroke : "transparent"}
                strokeWidth={boxColor ? 2 : 0}
                opacity={0.95}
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

            {/* Explore box under YOU (Z+n) */}
            {boxTitle && boxColor && !animating && (
              <foreignObject
                x={YOU.x - 72}
                y={YOU.y + 70}
                width="150"
                height="84"
                style={{ zIndex: 60 }}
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
                    <div className="text-[10px] font-semibold mb-1">
                      Explore role:
                    </div>
                    <div className="text-[12px] font-extrabold">{boxTitle}</div>
                  </div>
                </div>
              </foreignObject>
            )}

            {/* Morphing label */}
            <>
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
            </>

            {/* Masked network */}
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

            {/* Active path glow */}
            {activeColor && (
              <g pointerEvents="none">
                <path
                  d={overlayPath(activeColor, "third")}
                  stroke={BRAND[activeColor].stroke}
                  strokeWidth={20}
                  fill="none"
                  opacity={0.35}
                  style={{ filter: `blur(18px)` }}
                />
                <path
                  d={overlayPath(activeColor, "third")}
                  stroke={BRAND[activeColor].stroke}
                  strokeOpacity={0.35}
                  strokeWidth={6}
                  fill="none"
                  style={{ filter: `blur(4px)` }}
                />
                <path
                  d={overlayPath(activeColor, "third")}
                  stroke={BRAND[activeColor].stroke}
                  strokeWidth={4}
                  fill="none"
                  opacity={0.95}
                />
              </g>
            )}

            {/* History dock */}
            {(() => {
              const all = getDockTokens(nav.history, nav.index);
              if (!all.length) return null;
              const newestFirst = [...all].sort((a, b) => b.index - a.index);
              const autoCollapse = newestFirst.length > 2;
              const isCollapsed = autoCollapse ? !dockExpanded : false;
              const visibleNewestFirst = isCollapsed
                ? newestFirst.slice(0, 2)
                : newestFirst;
              const drawOrder = [...visibleNewestFirst].reverse();
              const dx = isCollapsed ? DOCK_COLLAPSED_DX : DOCK.dx;
              const firstPos = { x: DOCK.firstSlot.x, y: DOCK.firstSlot.y };
              const canToggle = newestFirst.length > 2;
              const hidden = newestFirst.length - visibleNewestFirst.length;
              const pillLabel = isCollapsed
                ? `Show ${hidden} past node${hidden === 1 ? "" : "s"}`
                : "Hide";
              const pillChevron = isCollapsed ? "‹" : "›";
              const PILL_WIDTH = 172,
                PILL_GAP = 28;
              const leftmostX = firstPos.x - (drawOrder.length - 1) * dx;
              const pillPos = {
                x: leftmostX - PILL_WIDTH - PILL_GAP,
                y: firstPos.y - 20,
              };

              return (
                <g>
                  <line
                    x1={YOU.x - YOU_RADIUS}
                    y1={firstPos.y}
                    x2={firstPos.x}
                    y2={firstPos.y}
                    stroke="#CECECE"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                  {canToggle && (
                    <g
                      onClick={(e: React.MouseEvent) => {
                        e.stopPropagation();
                        setDockExpanded(!dockExpanded);
                      }}
                      style={{ cursor: "pointer" }}
                    >
                      <foreignObject
                        x={pillPos.x}
                        y={pillPos.y}
                        width={PILL_WIDTH}
                        height="40"
                      >
                        <div className="px-4 py-2 rounded-xl border border-gray-200 bg-white shadow-sm flex items-center gap-2 text-[12px] font-medium select-none">
                          <span style={{ transform: "translateY(-1px)" }}>
                            {pillChevron}
                          </span>
                          <span>{pillLabel}</span>
                        </div>
                      </foreignObject>
                    </g>
                  )}
                  {drawOrder.map((t, i) => {
                    const offsetFromRight = drawOrder.length - 1 - i;
                    const pos = {
                      x: firstPos.x - offsetFromRight * dx,
                      y: firstPos.y,
                    };
                    const onClick = () => {
                      const steps = nav.index - t.index;
                      if (steps > 0) handleBackSteps(steps);
                    };
                    const stroke =
                      t.kind === "gray"
                        ? "#8D8D8D"
                        : BRAND[(t.lane as Color) ?? "green"].stroke;
                    const variant: ButtonVariant =
                      t.kind === "gray"
                        ? ("back-gray-circle" as ButtonVariant)
                        : BRAND[(t.lane as Color) ?? "green"].btn.normal;
                    return (
                      <g
                        key={`dock-${t.kind}-${t.index}`}
                        style={{
                          pointerEvents: animating ? "none" : "auto",
                          //   opacity: animating ? "none" : 1,
                        }}
                      >
                        <circle
                          cx={pos.x}
                          cy={pos.y}
                          r="18"
                          stroke={stroke}
                          strokeWidth="2"
                          fill="white"
                          opacity={0.9}
                        />
                        <foreignObject
                          x={pos.x - 28}
                          y={pos.y - 28}
                          width="56"
                          height="56"
                          style={{ zIndex: 25 }}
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
                        </foreignObject>
                      </g>
                    );
                  })}
                </g>
              );
            })()}

            {/* FIRST-LAYER (titles only — tiny values removed) */}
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
                  <NodeButton layer="first" color={c} />
                </g>
              );
            })}

            {/* SECOND-LAYER */}
            {(["green", "blue", "orange"] as Color[]).map((c) => {
              const [a, b] = twoLine(secondTitle(c));
              const offsets = {
                blue: { x: 747, y: 30 },
                orange: { x: 751, y: 250 },
                green: { x: 747, y: 550 },
              } as const;
              return (
                <g key={`second-${c}`}>
                  <Ghost layer="second" color={c} />
                  {activeColor === c && (
                    <>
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
                      <NodeButton layer="second" color={c} />
                    </>
                  )}
                </g>
              );
            })}

            {/* THIRD-LAYER */}
            <g>
              <Ghost layer="third" color={(activeColor || "green") as Color} />
              {activeColor && <NodeButton layer="third" color={activeColor} />}
              {activeColor &&
                (() => {
                  const t = thirdTitle(activeColor);
                  const [a, b] = twoLine(t);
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

            {/* Active role cards */}
            {activeCard &&
              !moving &&
              renderRoleFO(activeCard.layer, activeCard.color)}

            {/* Expanded overlay */}
            {expanded && !moving && (
              <>
                <rect
                  x="-250"
                  y="-75"
                  width="1700"
                  height="750"
                  fill="rgba(0,0,0,0.25)"
                  style={{ zIndex: 90 }}
                  onClick={() => setExpanded(null)}
                />
                <foreignObject
                  x="0"
                  y="-100"
                  width="1200"
                  height="810"
                  style={{ zIndex: 100, pointerEvents: "none" }}
                >
                  {(() => {
                    const j = currentJob(expanded.layer, expanded.data.color);
                    return (
                      <div
                        className="relative scale-80 origin-center"
                        style={{ pointerEvents: "auto" }}
                        onClick={(e) => e.stopPropagation()}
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
                            const jid = await resolveJobId(j);
                            const [skills, compare] = await Promise.allSettled([
                              getSkills(jid),
                              getCompare(jid),
                            ]);
                            console.log(
                              "skills",
                              skills.status === "fulfilled"
                                ? skills.value.skills
                                : null,
                            );
                            console.log(
                              "compare",
                              compare.status === "fulfilled"
                                ? compare.value.compare
                                : null,
                            );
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
                </foreignObject>
              </>
            )}
          </svg>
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
