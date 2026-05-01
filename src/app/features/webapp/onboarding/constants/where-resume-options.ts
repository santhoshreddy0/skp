import type { WhereAtOption } from "../types";

export const WHERE_RESUME_OPTIONS: readonly WhereAtOption[] = [
  {
    id: "honestly-not-well",
    title: "Honestly, not well",
    subtitle: "It doesn’t capture the half of it",
  },
  {
    id: "somewhat",
    title: "Somewhat, I guess",
    subtitle: "Some of it comes through, not all",
  },
  {
    id: "pretty-well",
    title: "Pretty well",
    subtitle: "I “think” it tells my story",
  },
  {
    id: "havent-looked",
    title: "Haven’t look a it in a while",
    subtitle: "Its definietly outdated",
  },
] as const;
