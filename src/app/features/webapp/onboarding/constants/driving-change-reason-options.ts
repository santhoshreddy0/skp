import type { WhereAtOption } from "../types";

export const DRIVING_CHANGE_REASON_OPTIONS: readonly WhereAtOption[] = [
  { id: "burnout", title: "Burnout or exhaustion", subtitle: "" },
  {
    id: "feeling-capped",
    title: "Feeling capped",
    subtitle: "I want to grow but feel stuck",
  },
  { id: "better-compensation", title: "Better compensation", subtitle: "" },
  {
    id: "more-flexibility",
    title: "More flexibility",
    subtitle: "Work-life balance matters",
  },
  {
    id: "life-change",
    title: "Life change",
    subtitle: "Family, relocation, health",
  },
  { id: "more-meaningful", title: "More meanigful work", subtitle: "" },
  { id: "use-brain", title: "Use more of my brain", subtitle: "" },
  {
    id: "something-different",
    title: "Just ready for something different",
    subtitle: "",
  },
] as const;
