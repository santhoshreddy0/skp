import type { WhereAtOption } from "../types";

export const YOUR_WANTS_SKILL_OPTIONS: readonly WhereAtOption[] = [
  {
    id: "communication",
    title: "Communication",
    subtitle: "Explaining, advocating",
  },
  {
    id: "data-detail",
    title: "Data & detail",
    subtitle: "Accuracy, analysis",
  },
  {
    id: "relationship-building",
    title: "Relationship-building",
    subtitle: "Teams, stakeholders, patients",
  },
  {
    id: "problem-solving",
    title: "Problem-solving",
    subtitle: "Figuring things out under pressure",
  },
  {
    id: "organization-process",
    title: "Organization & process",
    subtitle: "Coordinating",
  },
  {
    id: "research-learning",
    title: "Research & learning",
    subtitle: "Digging into problems & staying curious",
  },
  {
    id: "teaching-mentoring",
    title: "Teaching and mentoring",
    subtitle: "",
  },
  {
    id: "writing",
    title: "Writing",
    subtitle: "Notes, reports, content",
  },
] as const;
