import type { DirectionRoleOption } from "../types";

export const DIRECTION_ROLE_OPTIONS: DirectionRoleOption[] = [
  {
    id: "clinical-research-coordinator",
    icon: "role",
    title: "Clinical Research Coordinator",
    subtitle: "Managing trials, without direct patient care",
    tag: "Research",
  },
  {
    id: "healthcare-ops-analyst",
    icon: "role",
    title: "Healthcare Ops Analyst",
    subtitle: "Improving how hospitals and clinics actually run",
    tag: "Operations",
  },
  {
    id: "medical-science-liaison",
    icon: "role",
    title: "Medical Science Liaison",
    subtitle: "Bridging clinical knowledge and the phrama world",
    tag: "Pharma/Industry",
  },
  {
    id: "patient-educator",
    icon: "role",
    title: "Patient Educator",
    subtitle: "Helping people understand  and manage their health",
    tag: "Education",
  },
  {
    id: "regulatory-affairs",
    icon: "role",
    title: "Regulatory Affairs Specialist",
    subtitle: "Keeping treatments safe and compliant, detail heavy",
    tag: "Regulatory",
  },
  {
    id: "ux-research-health-tech",
    icon: "role",
    title: "UX Research (Health Tech)",
    subtitle: "Using clinical experience  to design better  products",
    tag: "Tech",
  },
];
