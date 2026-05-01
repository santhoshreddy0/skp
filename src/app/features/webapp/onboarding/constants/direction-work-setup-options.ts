import type { CardOption } from "../types";

export const DIRECTION_WORK_SETUP_OPTIONS: CardOption[] = [
  {
    id: "remote-friendly",
    icon: "home",
    title: "Remote friendly",
    subtitle: "Full or mostly remote",
  },
  {
    id: "hybrid",
    icon: "building-2",
    title: "Hybrid",
    subtitle: "Mix of in-person and remote",
  },
  {
    id: "in-person",
    icon: "building",
    title: "In person",
    subtitle: "I like being on-site",
  },
  {
    id: "no-patient-facing",
    icon: "user-x",
    title: "No more patient facing",
    subtitle: "Ready to step back from bedside",
  },
  {
    id: "still-clinical",
    icon: "stethoscope",
    title: "Still some clinical",
    subtitle: "Don't want to leave it completely",
  },
  {
    id: "better-comp",
    icon: "circle-dollar",
    title: "Better comp is a must",
    subtitle: "Salary is a key driver for me",
  },
];
