import type { WhereAtOption } from "../types";

export const VIDEO_RESUME_INTRO_OPTIONS: readonly WhereAtOption[] = [
  {
    id: "tell-more",
    title: "Tell me more",
    subtitle: "I’m curious what this looks like",
  },
  {
    id: "show-matches",
    title: "Show me my matches",
    subtitle: "I’ll come back to this",
  },
] as const;
