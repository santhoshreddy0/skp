import type { WhereAtOption } from "../types";

export const WHERE_MOVE_OPTIONS: readonly WhereAtOption[] = [
  {
    id: "just-starting",
    title: "Just starting to explore",
    subtitle: "Not ready to make moves yet",
  },
  {
    id: "figuring-out",
    title: "Figuring out my options",
    subtitle: "I want to see  whats possible",
  },
  {
    id: "actively-planning",
    title: "Actively planning",
    subtitle: "I have a direction, working on the how",
  },
  {
    id: "taking-action",
    title: "Taking action",
    subtitle: "I’m applying or making moves now",
  },
] as const;
