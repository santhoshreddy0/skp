import type { CardOption } from "../types";

export const WORK_SETTING_OPTIONS: CardOption[] = [
  {
    id: "hospital-inpatient",
    icon: "hospital",
    title: "Hospital/Inpatient",
    subtitle: "Acute care, ICU, ED, floors",
  },
  {
    id: "outpatient-clinic",
    icon: "clinic",
    title: "Outpatient/Clinic",
    subtitle: "Primary care, specialty clinics",
  },
  {
    id: "research",
    icon: "research",
    title: "Research",
    subtitle: "Clinical trials, lab, academia",
  },
  {
    id: "pharma-industry",
    icon: "pharma",
    title: "Pharma/Industry",
    subtitle: "Biotech, med devices, CROs",
  },
  {
    id: "home-health",
    icon: "home-health",
    title: "Home Health",
    subtitle: "Acute care, ICU, ED, floors",
  },
  {
    id: "something-else",
    icon: "other",
    title: "Something else",
    subtitle: "I'll describe it",
  },
];
