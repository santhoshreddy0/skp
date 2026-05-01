import type { WhereAtOption } from "../types";

export const DRIVING_CHANGE_COMFORT_OPTIONS: readonly WhereAtOption[] = [
  {
    id: "nerve-wracking",
    title: "Nerve-wracking",
    subtitle: "I don’t love talking about it",
  },
  {
    id: "stumble",
    title: "Fine, but I stumble",
    subtitle: "I know what I want to say, just not how",
  },
  {
    id: "actually-okay",
    title: "Actually okay",
    subtitle: "I feel clear about my story",
  },
  {
    id: "talk-all-day",
    title: "I could talk about it all day",
    subtitle: "I just need the right person",
  },
] as const;
