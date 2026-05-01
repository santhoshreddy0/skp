export type LiteNotWantOption = {
  id: string;
  title: string;
  subtitle: string;
};

export const LITE_NOT_WANT_OPTIONS: LiteNotWantOption[] = [
  {
    id: "schedule_flex",
    title: "Schedule flexibility",
    subtitle: "Built around my life, not a desk",
  },
  {
    id: "team",
    title: "Team dynamic",
    subtitle: "Good people are hard to come by",
  },
  {
    id: "autonomy",
    title: "Level of autonomy",
    subtitle: "Trusted to do my job without constant oversight",
  },
  {
    id: "mission",
    title: "The mission",
    subtitle: "Work that's worth\nshowing up for",
  },
  {
    id: "compensation",
    title: "Compensation",
    subtitle: "Already earned it —\nnot starting over",
  },
  {
    id: "in_person",
    title: "Working in person",
    subtitle: "Some things are better face to face",
  },
  {
    id: "balance",
    title: "Work life balance",
    subtitle: "Off means off",
  },
  {
    id: "growth",
    title: "Growth potential",
    subtitle: "Somewhere I can actually go somewhere",
  },
  {
    id: "other",
    title: "Something else",
    subtitle: "I’ll describe it",
  },
];

export const LITE_CONFIRM_JOB = {
  title: "Healthcare Program Manager - Maternal & Child Health",
  locationLabel: "Stanford Health, Palo Alto, CA",
  durationTag: "10 mins",
  questionsTag: "10 questions",
} as const;
