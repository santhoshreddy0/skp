"use client";

import { useState } from "react";
import type React from "react";
import type { ComponentProps } from "react";
import Button from "../../../components/ui/Button";
import { Card } from "../../../components/ui/Card";

type ButtonVariant = NonNullable<ComponentProps<typeof Button>["variant"]>;
type Color = "green" | "blue" | "orange";
type Layer = "first" | "second" | "third";

type RoleData = {
  roleTitle: string;
  salaryAmount: string;
  matchPercent: number;
  certificate: string;
  completedYears: number;
  totalYears: number;
  color: Color;
};

const YOU = { x: 343, y: 300 };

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

/** Legs + straight “bridges” */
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

  // Keep a single right angle at start of bridge2; smooth into third
  const bridge2_cont = stripMoveTo(p.bridges[1]); // -> 'L ...'
  const third_cont = stripMoveTo(p.third); // -> 'C...' or 'L ...'

  return [...keepToSecond, bridge2_cont, third_cont].join(" ");
}

/* ============================
   Mock JOB data & helpers
============================ */

type Job = {
  jobId: string;
  title: string;
  color: Color;
  layer: Layer; // where it sits on canvas in the current Z-state
};

const MOCK_JOBS: Record<Color, string[]> = {
  green: [
    "Senior Nurse Practitioner",
    "Clinical Nurse Supervisor",
    "Lead Advanced Practice Nurse",
    "Senior Clinical Specialist",
    "Unit Manager (ICU)",
    "Assistant Director of Nursing",
    "Associate Chief Nursing Officer",
    "Nurse Quality Lead",
    "Nurse Operations Lead",
    "Chief Nursing Officer",
    "Nursing Excellence Manager",
    "Patient Safety Program Lead",
  ],
  blue: [
    "Clinical Nurse Manager",
    "Department Head Nurse",
    "Nurse Operations Manager",
    "Director of Nursing",
    "Nurse Practice Lead",
    "Clinical Programs Manager",
    "Service Line Manager",
    "Care Coordination Manager",
    "Ambulatory Services Manager",
    "Clinical Strategy Manager",
    "Outreach Programs Manager",
    "Nursing Informatics Manager",
  ],
  orange: [
    "Nurse Educator",
    "Advanced Practice Nurse",
    "Clinical Training Lead",
    "VP of Clinical Education",
    "Curriculum Development Lead",
    "Simulation Lab Director",
    "Professional Development Lead",
    "Nursing Research Coordinator",
    "Clinical Instruction Lead",
    "Faculty—Nursing",
    "Learning Experience Designer (Health)",
    "Clinical Policy Writer",
  ],
};

// simple slug/id
const toId = (title: string, color: Color) =>
  `${color}:${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

// deterministic-ish hash
function h(s: string) {
  let x = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++)
    x = Math.imul(x ^ s.charCodeAt(i), 16777619);
  return x >>> 0;
}

// deterministic meta from id (for cards)
function metaFromId(id: string) {
  const base = h(id);
  const salary = 80 + (base % 50); // 80–129
  const match = 75 + ((base >> 5) % 21); // 75–95
  const certs = [
    "RN License",
    "BSN Required",
    "MSN Preferred",
    "DNP Preferred",
    "Executive Leadership",
    "MBA Healthcare",
  ];
  const certificate = certs[(base >> 9) % certs.length];
  const completedYears = 2 + ((base >> 13) % 5);
  const totalYears = completedYears + 2 + ((base >> 17) % 3);
  return {
    salaryAmount: String(salary),
    matchPercent: match,
    certificate,
    completedYears,
    totalYears,
  };
}

// get next N jobs for a color, avoiding ids in exclude
function getJobs(
  seed: string,
  color: Color,
  need: number,
  exclude: Set<string>,
): Job[] {
  const list = MOCK_JOBS[color];
  const start = h(seed + color) % list.length;
  const out: Job[] = [];
  let i = 0,
    idx = start;
  while (out.length < need && i < list.length * 3) {
    const title = list[idx % list.length];
    if (title) {
      const jobId = toId(title, color);
      if (!exclude.has(jobId)) {
        out.push({ jobId, title, color, layer: "third" }); // layer will be set by caller
        exclude.add(jobId);
      }
    }
    idx++;
    i++;
  }
  return out;
}

/* ============================
   Z-STATE HISTORY (navigator)
============================ */

type Candidate = Job;

type LaneBucket = {
  color: Color;
  visible: Candidate[]; // [first, second, third] on canvas
  all?: Candidate[]; // for future pagination
};

type ZState = {
  id: string;
  z: number;
  youJobId: string;
  youTitle: string;
  lanes: Record<Color, LaneBucket>;
  activeColor: Color | null;
  activeLayer: Layer | null;
  exploredTitle?: string | null;
  parked: Job[]; // recent explored jobs (breadcrumb; stored for later UI)
};

const LAYER_IDX: Record<Layer, number> = { first: 1, second: 2, third: 3 };
const idxForLayer = (layer: Layer) =>
  layer === "first" ? 0 : layer === "second" ? 1 : 2;

// Build Z0 from the first three mocked items per lane
function buildZ0(): ZState {
  const mkLane = (color: Color): LaneBucket => {
    const titles = MOCK_JOBS[color];
    const firstTitle = titles[0];
    const secondTitle = titles[1];
    const thirdTitle = titles[3];
    if (!firstTitle || !secondTitle || !thirdTitle) {
      throw new Error(`Missing job titles for color ${color}`);
    }
    const first: Job = {
      jobId: toId(firstTitle, color),
      title: firstTitle,
      color,
      layer: "first",
    };
    const second: Job = {
      jobId: toId(secondTitle, color),
      title: secondTitle,
      color,
      layer: "second",
    };
    const third: Job = {
      jobId: toId(thirdTitle, color),
      title: thirdTitle,
      color,
      layer: "third",
    }; // spacing for variety
    return { color, visible: [first, second, third] };
  };
  const lanes: Record<Color, LaneBucket> = {
    green: mkLane("green"),
    blue: mkLane("blue"),
    orange: mkLane("orange"),
  };
  return {
    id: "0:you:start",
    z: 0,
    youJobId: "you:start",
    youTitle: "Current Role",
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
  const current = history[i]; // always exists because we seed with `initial`

  function push(next: Omit<ZState, "z" | "id">) {
    setHistory((hh) => {
      const trimmed = hh.slice(0, i + 1);
      const z = trimmed.length;
      return [...trimmed, { ...next, z, id: `${z}:${next.youJobId}` }];
    });
    setI((prev) => prev + 1);
  }

  function back(steps = 1) {
    setI((prev) => Math.max(0, prev - steps));
  }
  function toStart() {
    setI(0);
  }

  // NOTE: history is never empty, so this returns ZState (not undefined)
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
    back,
    toStart,
    getAt,
    history,
    jumpTo,
  };
}

/* ============================
   Styling constants
============================ */

const ACTIVE_UNDERLAY_W = 6;
const ACTIVE_STROKE_W = 4;
const ACTIVE_BLUR = 4;

const GLOW_W = 20;
const GLOW_BLUR = 18;
const GLOW_OPACITY = 0.35;

const SecondLabelsOffsets: Record<Color, { x: number; y: number }> = {
  blue: { x: 747, y: 30 },
  orange: { x: 751, y: 250 },
  green: { x: 747, y: 550 },
};

/* ============================
   History dock layout (OFF-PATH)
============================ */

const YOU_RADIUS = 57.57;
const YOU_LEFT = YOU.x - YOU_RADIUS;
// const YOU_RIGHT  = YOU.x + YOU_RADIUS;

// token slot geometry (relative to YOU)
const DOCK = {
  // nearest slot to YOU (for Z+(n-1))
  firstSlot: { x: YOU_LEFT - 87, y: YOU.y },
  // horizontal spacing between tokens (moving left as index decreases)
  dx: 24,
};

const DOCK_COLLAPSED_DX = 24;
// const DOCK_FADE_LEN = 87;
// derive dock tokens from history (no storage needed in ZState)
type DockToken = {
  index: number; // history index this token jumps to
  kind: "gray" | "colored"; // start vs colored snapshot
  lane?: Color; // colored token tint
};

// Build ordered list of tokens:
// - Z0 gray (always present)
// - Z1..Z+(n-1) colored, tinted with the lane color of that snapshot
// - Exclude the current snapshot (Z+n) => dormant under YOU
function getDockTokens(history: ZState[], currentIndex: number): DockToken[] {
  // Z0: nothing
  if (currentIndex === 0) return [];

  const tokens: DockToken[] = [{ index: 0, kind: "gray" }]; // start

  // add Z1..Z(n-1) colored (tinted by that snapshot's lane)
  for (let idx = 1; idx <= currentIndex - 1; idx++) {
    const snap = history[idx];
    if (snap) {
      const lane = (snap.activeColor ?? "green") as Color;
      tokens.push({ index: idx, kind: "colored", lane });
    }
  }
  return tokens;
}

/* ============================
   Component
============================ */

export default function CareerMapPage() {
  // Z-state navigator
  const nav = useZNavigator(buildZ0());

  // Local UI states (animations + cards)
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
  // const [showBackGray, setShowBackGray]   = useState(false);
  // const [slideRoleText, setSlideRoleText] = useState(false);
  const [showEduPrevLine, setShowEduPrevLine] = useState(true);

  const [animating, setAnimating] = useState(false);
  const [animT, setAnimT] = useState(0);
  const [exploredTitle, setExploredTitle] = useState<string | null>(null);
  const [exploredColor, setExploredColor] = useState<Color | null>(null);

  const [dockExpanded, setDockExpanded] = useState(false);

  // open cards
  const openFirst = (color: Color) => {
    setActiveColor(color);
    setActiveCard({ layer: "first", color });
  };
  const openSecond = (color: Color) =>
    setActiveCard({ layer: "second", color });
  const openThird = (color?: Color) =>
    setActiveCard({ layer: "third", color: color ?? (activeColor || "green") });

  const handleSVGClick: React.MouseEventHandler<SVGSVGElement> = () => {
    setExpanded(null);
    setActiveCard(null);
  };

  const ease = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * t);

  const animateAlongPath = (
    color: Color,
    layer: Layer,
    direction: "forward" | "back",
  ) => {
    setActiveColor((prev) => prev ?? color);
    setShowEducation(false);
    // setShowBackGray(true);
    // setSlideRoleText(true);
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
        // animateToDock(color, layer, { x: pt.x, y: pt.y });
      }
    };
    requestAnimationFrame(tick);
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

  // === Lane rotation + replenish to build Z+1 ===
  function computeZPlus1(clickedColor: Color, clickedLayer: Layer): ZState {
    const cur = nav.current;
    if (!cur) throw new Error("Current state is undefined");

    // Which job was clicked?
    const cIdx = idxForLayer(clickedLayer);
    const clickedJob = cur.lanes[clickedColor].visible[cIdx];
    if (!clickedJob)
      throw new Error(
        `No job found for ${clickedColor} at layer ${clickedLayer}`,
      );

    // New state base (copy current)
    const next: ZState = {
      ...cur,
      id: "", // filled by navigator
      z: 0, // filled by navigator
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

    // Rotate only the clicked lane; others stay as-is
    const lane = next.lanes[clickedColor];
    const curLane = cur.lanes[clickedColor];
    const [first, second, third] = curLane.visible;

    const exclude = new Set<string>(
      [next.youJobId, first?.jobId, second?.jobId, third?.jobId].filter(
        Boolean,
      ) as string[],
    );

    if (clickedLayer === "first") {
      // second -> first, third -> second, new -> third
      const newThird = getJobs(next.youJobId, clickedColor, 1, exclude)[0];
      if (!newThird || !second || !third)
        throw new Error(
          "Failed to generate new third job or missing existing jobs",
        );
      lane.visible = [
        {
          jobId: second.jobId,
          title: second.title,
          color: second.color,
          layer: "first",
        },
        {
          jobId: third.jobId,
          title: third.title,
          color: third.color,
          layer: "second",
        },
        {
          jobId: newThird.jobId,
          title: newThird.title,
          color: newThird.color,
          layer: "third",
        },
      ];
    } else if (clickedLayer === "second") {
      // third -> first, new -> second & third
      const [n2, n3] = getJobs(next.youJobId, clickedColor, 2, exclude);
      if (!n2 || !n3 || !third)
        throw new Error(
          "Failed to generate new second and third jobs or missing existing job",
        );
      lane.visible = [
        {
          jobId: third.jobId,
          title: third.title,
          color: third.color,
          layer: "first",
        },
        { jobId: n2.jobId, title: n2.title, color: n2.color, layer: "second" },
        { jobId: n3.jobId, title: n3.title, color: n3.color, layer: "third" },
      ];
    } else {
      // clicked third: all three are new
      const [n1, n2, n3] = getJobs(next.youJobId, clickedColor, 3, exclude);
      if (!n1 || !n2 || !n3) throw new Error("Failed to generate new jobs");
      lane.visible = [
        { jobId: n1.jobId, title: n1.title, color: n1.color, layer: "first" },
        { jobId: n2.jobId, title: n2.title, color: n2.color, layer: "second" },
        { jobId: n3.jobId, title: n3.title, color: n3.color, layer: "third" },
      ];
    }

    return next;
  }

  // Push Z+1 and animate
  const handleExplore = (color: Color, layer: Layer) => {
    setExpanded(null);
    setActiveCard(null);

    const current = nav.current;
    if (!current) return;

    const clicked = current.lanes[color].visible[idxForLayer(layer)];
    setExploredColor(color);
    setExploredTitle(clicked?.title ?? null);

    // colored path anim to YOU junction
    animateAlongPath(color, layer, "back");

    // slide previous YOU → dock only if we already have history
    if (nav.index > 0 && current.activeColor) {
      animatePrevToDock(current.activeColor); // z+n−1 color
    }

    const next = computeZPlus1(color, layer);
    nav.push(next);
  };

  // Back N steps (default 1), restoring UI from target snapshot
  // const handleBackSteps = (steps = 1) => {
  //   const nextIndex = Math.max(0, nav.index - steps);
  //   const next = nav.getAt(nextIndex);
  //   const atStart = nextIndex === 0;

  //   setExploredTitle(next.exploredTitle ?? null);
  //   setExploredColor((next.activeColor ?? null) as Color | null);
  //   setActiveColor(next.activeColor ?? null);

  //   setShowEducation(true);
  //   setShowPrevRole(true);
  //   setShowEduPrevLine(true);
  //   setShowBackGray(!atStart);
  //   setSlideRoleText(false); // "Current Role" under YOU

  //   // kill animations/overlays
  //   setAnimating(false);
  //   setAnimT(0);
  //   setMoving(null);
  //   setActiveCard(null);
  //   setExpanded(null);

  //   if (atStart) {
  //     setExploredTitle(null);
  //     setExploredColor(null);
  //     setActiveColor(null);
  //   }
  //   setDockExpanded(true);

  //   nav.back(steps);
  // };

  const handleBackSteps = (steps = 1) => {
    const targetIndex = Math.max(0, nav.index - steps);
    const target = nav.getAt(targetIndex);
    const atStart = targetIndex === 0;

    // reflect snapshot UI
    setExploredTitle(target.exploredTitle ?? null);
    setExploredColor((target.activeColor ?? null) as Color | null);
    setActiveColor(target.activeColor ?? null);

    // Left rail visibility: only at start (Z0)
    setShowEducation(atStart);
    setShowPrevRole(atStart);
    setShowEduPrevLine(atStart);

    // misc UI
    // setShowBackGray(!atStart);
    // setSlideRoleText(!atStart);
    setAnimating(false);
    setAnimT(0);
    setMoving(null);
    setActiveCard(null);
    setExpanded(null);
    setDockExpanded(true);

    // 🔪 prune history beyond the target snapshot
    nav.jumpTo(targetIndex, { prune: true });
  };

  // Back one snapshot
  const handleBack = (e: React.MouseEvent) => {
    e.stopPropagation();
    handleBackSteps(1);
  };

  const resetMap = () => {
    nav.toStart();
    setMoving(null);
    setActiveColor(null);
    setActiveCard(null);
    setExpanded(null);

    setShowEducation(true);
    setShowPrevRole(true);
    // setShowBackGray(false);
    // setSlideRoleText(false);
    setShowEduPrevLine(true);

    setAnimating(false);
    setAnimT(0);
    setExploredTitle(null);
    setExploredColor(null);
    setDockExpanded(true);
  };

  const nodeOpacity = (layer: Layer, color: Color) => {
    if (!moving) return 1;
    if (color !== moving.color) return 1;
    const cur = LAYER_IDX[layer];
    const movingIdx = LAYER_IDX[moving.layer];
    if (cur < movingIdx) return 0;
    return 1;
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

  // Pull the current job (title/meta) for a given layer/color from Z-state
  const currentJob = (layer: Layer, color: Color): Job => {
    const current = nav.current;
    if (!current) throw new Error("Current state is undefined");
    const lane = current.lanes[color];
    const j = lane.visible[idxForLayer(layer)];
    if (!j) throw new Error(`No job found for ${color} at layer ${layer}`);
    return j;
  };

  const renderRoleFO = (layer: Layer, color: Color) => {
    const j = currentJob(layer, color);
    const meta = metaFromId(j.jobId);
    const data: RoleData = {
      roleTitle: j.title || "Unknown Role",
      salaryAmount: meta.salaryAmount,
      matchPercent: meta.matchPercent,
      certificate: meta.certificate || "No Certificate",
      completedYears: meta.completedYears,
      totalYears: meta.totalYears,
      color,
    };
    if (moving) return null;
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
            onCompare={() => {}}
            onSeeDetails={() => setExpanded({ data, layer })}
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
    if (layer === "third" && (activeColor || moving)) return null;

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

  const RoleTextOn = !moving;

  const easeVal = ease(animT);
  const roleTextFrom = { x: 343, y: 380 };
  const roleTextTo = { x: 215, y: 340 };
  const curToPrevX = roleTextFrom.x + (roleTextTo.x - roleTextFrom.x) * easeVal;
  const curToPrevY = roleTextFrom.y + (roleTextTo.y - roleTextFrom.y) * easeVal;
  const curRoleOpacity = animating ? 1 - easeVal : 1;
  const prevRoleOpacity = animating ? easeVal : showPrevRole ? 1 : 0;
  const backBtnOpacity = animating ? easeVal : 0; // (showBackGray ? 1 : 0);

  // Helpers for node labels from Z-state
  const firstTitle = (c: Color) =>
    nav.current?.lanes[c].visible[0]?.title ?? "";
  const secondTitle = (c: Color) =>
    nav.current?.lanes[c].visible[1]?.title ?? "";
  const thirdTitle = (c: Color) =>
    nav.current?.lanes[c].visible[2]?.title ?? "";

  // Split into two lines if long (simple heuristic)
  const twoLine = (t: string) => {
    const parts = t.split(" ");
    if (parts.length < 3) return [t, ""];
    const mid = Math.ceil(parts.length / 2);
    return [parts.slice(0, mid).join(" "), parts.slice(mid).join(" ")];
  };

  // Small UI for a dock token
  function DockTokenNode({
    kind,
    lane,
    pos,
    onClick,
    disabled,
  }: {
    kind: "gray" | "colored";
    lane?: Color;
    pos: { x: number; y: number };
    onClick: () => void;
    disabled?: boolean;
  }) {
    const stroke =
      kind === "gray" ? "#8D8D8D" : BRAND[(lane as Color) ?? "green"].stroke;
    const variant: ButtonVariant =
      kind === "gray"
        ? ("back-gray-circle" as unknown as ButtonVariant)
        : BRAND[(lane as Color) ?? "green"].btn.normal;

    return (
      <g
        style={{
          pointerEvents: disabled ? "none" : "auto",
          opacity: disabled ? 0.6 : 1,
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
  }

  // Render the off-path history dock (left of YOU)
  const renderHistoryDock = () => {
    const all = getDockTokens(nav.history, nav.index);
    if (!all.length) return null;

    const newestFirst = [...all].sort((a, b) => b.index - a.index);
    const autoCollapse = newestFirst.length > 2;
    const isCollapsed = autoCollapse ? !dockExpanded : false;
    const visibleNewestFirst = isCollapsed
      ? newestFirst.slice(0, 2)
      : newestFirst;

    // draw oldest -> newest so the newest is on top
    const drawOrder = [...visibleNewestFirst].reverse();

    const dx = isCollapsed ? DOCK_COLLAPSED_DX : DOCK.dx;
    const firstPos = { x: DOCK.firstSlot.x, y: DOCK.firstSlot.y };

    // --- connected line (YOU-left edge -> newest center)
    const lineStartX = YOU.x - YOU_RADIUS; // YOU_LEFT
    const lineEndX = firstPos.x;
    const lineY = firstPos.y;

    // pill spacing
    const PILL_WIDTH = 172;
    const PILL_GAP = 28; // more breathing room
    const leftmostX = firstPos.x - (drawOrder.length - 1) * dx;
    const pillPos = {
      x: leftmostX - PILL_WIDTH - PILL_GAP,
      y: firstPos.y - 20,
    };

    const canToggle = newestFirst.length > 2;
    const hidden = newestFirst.length - visibleNewestFirst.length;
    const pillLabel = isCollapsed
      ? `Show ${hidden} past node${hidden === 1 ? "" : "s"}`
      : "Hide";
    const pillChevron = isCollapsed ? "‹" : "›";

    return (
      <g>
        {/* connected line */}
        <line
          x1={lineStartX}
          y1={lineY}
          x2={lineEndX}
          y2={lineY}
          stroke="#D6D8DE"
          strokeWidth="8"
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

        {/* tokens: oldest first, newest last (on top), newest closest to YOU */}
        {drawOrder.map((t, i) => {
          const offsetFromRight = drawOrder.length - 1 - i;
          const pos = { x: firstPos.x - offsetFromRight * dx, y: firstPos.y };
          const onClick = () => {
            const steps = nav.index - t.index;
            if (steps > 0) handleBackSteps(steps);
          };
          return (
            <DockTokenNode
              key={`dock-${t.kind}-${t.index}`}
              kind={t.kind}
              lane={t.kind === "colored" ? t.lane : undefined}
              pos={pos}
              onClick={onClick}
              disabled={animating}
            />
          );
        })}
      </g>
    );
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Career Map — Node Moves On Path</h1>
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
            onClick={handleSVGClick}
          >
            {/* ===== defs: mask to hide dashed inside nodes on ALL layers ===== */}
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
              <linearGradient
                id="dock-fade-grad"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="0%"
              >
                <stop offset="0%" stopColor="#D6D8DE" stopOpacity="0" />
                <stop offset="100%" stopColor="#D6D8DE" stopOpacity="1" />
              </linearGradient>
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

            {/* === floating previous token (UNDER YOU) === */}

            {/* === history connector (UNDER YOU) === */}
            {nav.index > 0 && (
              <line
                x1={YOU.x - 57.57} // YOU left edge
                y1={DOCK.firstSlot.y}
                x2={DOCK.firstSlot.x} // center of newest dock token
                y2={DOCK.firstSlot.y}
                stroke="#8D8D8D"
                strokeOpacity="0.43"
                strokeWidth="3"
                strokeLinecap="round"
              />
            )}

            {/* === floating previous token (UNDER YOU) === */}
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

            {/* YOU with glow + colored border */}
            <g>
              <circle
                cx={YOU.x}
                cy={YOU.y}
                r="57.57"
                fill="#FFFAFA"
                className="transition-all duration-300"
                style={{
                  filter: exploredColor
                    ? `drop-shadow(0 0 28px ${BRAND[exploredColor].stroke})`
                    : "none",
                }}
              />
              <circle
                cx={YOU.x}
                cy={YOU.y}
                r="57.57"
                fill="none"
                stroke={
                  exploredColor ? BRAND[exploredColor].stroke : "transparent"
                }
                strokeWidth={exploredColor ? 2 : 0}
                opacity={0.95}
                style={{
                  transition: "stroke 200ms ease, stroke-width 200ms ease",
                }}
              />
            </g>

            {/* "Name" */}
            <text
              x={YOU.x}
              y={YOU.y - 70}
              textAnchor="middle"
              className="text-[#001A32] text-[10px] font-medium"
              style={{ fontFamily: "var(--font-be-vietnam-pro)" }}
            >
              Name
            </text>

            {/* Boxed “Explore role” label */}
            {exploredTitle && exploredColor && !animating && (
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
                    border: `3px solid ${BOX[exploredColor].border}`,
                    background: BOX[exploredColor].bg,
                    color: BOX[exploredColor].text,
                    fontFamily: "var(--font-be-vietnam-pro)",
                    boxShadow: `0 8px 24px rgba(0,0,0,0.06)`,
                  }}
                >
                  <div className="px-6 leading-tight">
                    <div className="text-[10px] font-semibold mb-1">
                      Explore role:
                    </div>
                    <div className="text-[12px] font-extrabold">
                      {exploredTitle}
                    </div>
                  </div>
                </div>
              </foreignObject>
            )}

            {/* Animated "Current Role" -> "Previous Role" morph */}
            <>
              <text
                x={curToPrevX}
                y={curToPrevY}
                textAnchor="middle"
                className="text-[#001A32] text-[10px] font-medium"
                style={{
                  fontFamily: "var(--font-be-vietnam-pro)",
                  opacity: curRoleOpacity,
                  transition: "opacity 200ms linear",
                }}
              >
                Current Role
              </text>

              {showPrevRole && (
                <text
                  x={215}
                  y={340}
                  textAnchor="middle"
                  className="text-[#001A32] text-[10px] font-medium"
                  style={{
                    fontFamily: "var(--font-be-vietnam-pro)",
                    opacity: prevRoleOpacity,
                    transition: "opacity 200ms linear",
                  }}
                >
                  Previous Role
                </text>
              )}
            </>

            {/* Back button — disabled; the dock handles back navigation */}
            {false && (
              <g
                style={{
                  opacity: backBtnOpacity,
                  transition: "opacity 200ms ease",
                }}
              >
                <foreignObject
                  x="191"
                  y="276"
                  width="48"
                  height="48"
                  style={{ zIndex: 40 }}
                >
                  <div className="flex justify-center items-center w-full h-full">
                    <Button
                      variant={"back-gray-circle" as unknown as ButtonVariant}
                      size="lg"
                      color="gray"
                      icon="chevron-left"
                      onClick={handleBack}
                      className="w-12 h-12"
                    />
                  </div>
                </foreignObject>
              </g>
            )}

            {/* Shaded dashed network (MASKED) */}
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

            {/* Active continuous path */}
            {activeColor && (
              <g pointerEvents="none">
                {/* Glow halo */}
                <path
                  d={overlayPath(activeColor, "third")}
                  stroke={BRAND[activeColor].stroke}
                  strokeWidth={GLOW_W}
                  fill="none"
                  opacity={GLOW_OPACITY}
                  strokeLinecap="butt"
                  strokeLinejoin="miter"
                  strokeMiterlimit={8}
                  vectorEffect="non-scaling-stroke"
                  style={{ filter: `blur(${GLOW_BLUR}px)` }}
                />
                {/* Soft underlay */}
                <path
                  d={overlayPath(activeColor, "third")}
                  stroke={BRAND[activeColor].stroke}
                  strokeOpacity="0.35"
                  strokeWidth={ACTIVE_UNDERLAY_W}
                  fill="none"
                  strokeLinecap="butt"
                  strokeLinejoin="miter"
                  strokeMiterlimit={8}
                  vectorEffect="non-scaling-stroke"
                  style={{ filter: `blur(${ACTIVE_BLUR}px)` }}
                />
                {/* Crisp top stroke */}
                <path
                  d={overlayPath(activeColor, "third")}
                  stroke={BRAND[activeColor].stroke}
                  strokeWidth={ACTIVE_STROKE_W}
                  fill="none"
                  opacity={0.95}
                  strokeLinecap="butt"
                  strokeLinejoin="miter"
                  strokeMiterlimit={8}
                  vectorEffect="non-scaling-stroke"
                />
              </g>
            )}

            {/* Floating gray “previous” token sliding left into the dock */}
            {/* {prevMoving && (
              <DockTokenNode
                kind="gray"
                pos={prevMoving}
                onClick={() => {}}
                disabled
              />
            )} */}
            {/* === OFF-PATH HISTORY DOCK (left of YOU) === */}
            {renderHistoryDock()}

            {/* FIRST-LAYER */}
            {(["green", "blue", "orange"] as Color[]).map((c) => {
              const [l1a, l1b] = twoLine(firstTitle(c));
              return (
                <g key={`first-${c}`}>
                  {RoleTextOn && (
                    <text
                      x={CENTERS.first[c].x}
                      y={CENTERS.first[c].y + 44}
                      textAnchor="middle"
                      className="text-[#001A32] text-[10px] font-medium"
                      style={{ fontFamily: "var(--font-be-vietnam-pro)" }}
                    >
                      <tspan>{l1a}</tspan>
                      {l1b && (
                        <tspan x={CENTERS.first[c].x} dy="12">
                          {l1b}
                        </tspan>
                      )}
                    </text>
                  )}
                  <NodeButton layer="first" color={c} />
                </g>
              );
            })}

            {/* SECOND-LAYER */}
            {(["green", "blue", "orange"] as Color[]).map((c) => {
              const [l2a, l2b] = twoLine(secondTitle(c));
              return (
                <g key={`second-${c}`}>
                  <Ghost layer="second" color={c} />
                  {activeColor === c && RoleTextOn && (
                    <text
                      x={SecondLabelsOffsets[c].x}
                      y={SecondLabelsOffsets[c].y}
                      textAnchor="middle"
                      className="text-[#001A32] text-[10px] font-medium"
                      style={{ fontFamily: "var(--font-be-vietnam-pro)" }}
                    >
                      <tspan>{l2a}</tspan>
                      {l2b && (
                        <tspan x={SecondLabelsOffsets[c].x} dy="12">
                          {l2b}
                        </tspan>
                      )}
                    </text>
                  )}
                  {activeColor === c && <NodeButton layer="second" color={c} />}
                </g>
              );
            })}

            {/* THIRD-LAYER */}
            <g>
              <Ghost layer="third" color={(activeColor || "green") as Color} />
              {activeColor && <NodeButton layer="third" color={activeColor} />}
              {activeColor &&
                RoleTextOn &&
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

            {/* Active role cards (use Z-state job titles) */}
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
                    const meta = metaFromId(j.jobId);
                    return (
                      <div
                        className="relative scale-80 origin-center"
                        style={{ pointerEvents: "auto" }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Card
                          variant="roleExpanded"
                          roleTitle={j.title}
                          salaryAmount={meta.salaryAmount}
                          matchPercent={meta.matchPercent}
                          certificate={meta.certificate}
                          completedYears={meta.completedYears}
                          totalYears={meta.totalYears}
                          roleColor={expanded.data.color}
                          onCompare={() => {}}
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

        {/* Optional utility row */}
        <div className="mt-6 flex gap-3 justify-center">
          <Button variant="secondary" onClick={resetMap}>
            Reset Map
          </Button>
        </div>
      </div>
    </div>
  );
}
