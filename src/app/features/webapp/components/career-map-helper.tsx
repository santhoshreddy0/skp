// Helper function to build Z+1 state from API response
// This is a separate file to keep career-map.tsx clean

// Define only the types needed for the API response
type Color = "green" | "blue" | "orange";
type Layer = "first" | "second" | "third";

type Job = { jobId: string; title: string; color: Color; layer: Layer };

type CareerPathResponse = {
  rootPostgresId: string;
  pathId: string | null;
  userId: string | null;
  zState: number | null;
  vertical_progressions: Array<{
    roleId: string;
    title: string;
    job_ids?: string[];
    transferable_skills?: string | null;
    match_percent?: number | null;
  }>;
  lateral_progressions: Array<{
    roleId: string;
    title: string;
    job_ids?: string[];
    transferable_skills?: string | null;
    match_percent?: number | null;
  }>;
  alternate_progressions: Array<{
    roleId: string;
    title: string;
    job_ids?: string[];
    transferable_skills?: string | null;
    match_percent?: number | null;
  }>;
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

export function computeZPlus1FromAPI(
  apiData: CareerPathResponse,
  clickedJob: Job,
  clickedColor: Color,
  clickedLayer: Layer,
  zState: number,
  currentState: ZState,
): ZState {
  // Helper functions
  const isValidRoleId = (id: string | null | undefined): boolean => {
    return !!id && id !== "0" && id.trim() !== "";
  };

  const sanitizeTitle = (title: string | null | undefined): string => {
    if (!title || title.trim() === "" || title === "0") return "—";
    return title.trim();
  };

  // Build lanes from API response
  const greenLane: Job[] = (apiData.vertical_progressions || [])
    .filter((p) => isValidRoleId(p.roleId) && sanitizeTitle(p.title) !== "—")
    .slice(0, 3)
    .map((p, idx) => ({
      jobId: p.roleId || "",
      title: sanitizeTitle(p.title),
      color: "green" as Color,
      layer: (idx === 0 ? "first" : idx === 1 ? "second" : "third") as Layer,
    }));

  const blueLane: Job[] = (apiData.lateral_progressions || [])
    .filter((p) => isValidRoleId(p.roleId) && sanitizeTitle(p.title) !== "—")
    .slice(0, 3)
    .map((p, idx) => ({
      jobId: p.roleId || "",
      title: sanitizeTitle(p.title),
      color: "blue" as Color,
      layer: (idx === 0 ? "first" : idx === 1 ? "second" : "third") as Layer,
    }));

  const orangeLane: Job[] = (apiData.alternate_progressions || [])
    .filter((p) => isValidRoleId(p.roleId) && sanitizeTitle(p.title) !== "—")
    .slice(0, 3)
    .map((p, idx) => ({
      jobId: p.roleId || "",
      title: sanitizeTitle(p.title),
      color: "orange" as Color,
      layer: (idx === 0 ? "first" : idx === 1 ? "second" : "third") as Layer,
    }));

  const next: ZState = {
    ...currentState,
    id: "",
    z: zState,
    youJobId: clickedJob.jobId,
    youTitle: clickedJob.title,
    activeColor: clickedColor,
    activeLayer: clickedLayer,
    exploredTitle: clickedJob.title,
    parked: [clickedJob, ...currentState.parked].slice(0, 3) as Job[],
    lanes: {
      green: { color: "green", visible: greenLane },
      blue: { color: "blue", visible: blueLane },
      orange: { color: "orange", visible: orangeLane },
    },
  };

  return next;
}
