import type { WhereAtOption } from "../types";

export const YOUR_WANTS_NOT_WANT_OPTIONS: readonly WhereAtOption[] = [
  { id: "no-nights-weekends", title: "No nights or weekends", subtitle: "" },
  {
    id: "no-direct-patient-care",
    title: "No direct patient care",
    subtitle: "Ready to step back",
  },
  {
    id: "no-admin-overload",
    title: "No admin overload",
    subtitle: "Less paperwork, more impact",
  },
  {
    id: "not-just-a-cog",
    title: "Not just a cog",
    subtitle: "I want my work to actually matter",
  },
  {
    id: "no-low-salary",
    title: "No low salary",
    subtitle: "Comp has to improve",
  },
  {
    id: "not-fully-remote",
    title: "Not fully remote",
    subtitle: "I still want some human interaction",
  },
  {
    id: "no-starting-over",
    title: "No starting over",
    subtitle: "I want credit for what I’ve built",
  },
  {
    id: "something-else",
    title: "Something else",
    subtitle: "I’ll describe it",
  },
] as const;
