import type { JobCardProps } from "@components/ui/job-cards";
import { SIDEBAR_LABELS } from "@components/ui/job-card/constants";
import { SCREENING_REQUEST_DROPDOWN_ASSETS } from "./screening-request-dropdown.constants";

export type ScreeningJobDetailCardContentProps = Omit<JobCardProps, "variant">;

const LOGO = SCREENING_REQUEST_DROPDOWN_ASSETS.orgLogo;

const SHARED: Omit<
  ScreeningJobDetailCardContentProps,
  | "jobTitle"
  | "description"
  | "requirements"
  | "education"
  | "certifications"
  | "licenses"
  | "keySkills"
> = {
  company: "Stanford Health Care",
  employerLogoUrl: LOGO,
  applicants: "35 Applicants",
  matchPercentage: 78,
  location: "Menlo Park, CA",
  shift: "Day Shift (3X12)",
  startDate: "Feb. 2, 2026",
  salary: "135-187k/yr",
  compensation: "135-187k/yr",
  postedTime: "Posted 1 hour ago",
  bannerTone: "purple",
  matchLabels: ["Salary", "Location", "Shift Match"],
  employmentType: "Full-time",
  weekends: "None",
  distance: "25 mi",
  preferenceMatch: { matched: 3, total: 5 },
  skillsMatch: { matched: 4, total: 6 },
  requirementsMet: { matched: 5, total: 7 },
  matchDescription:
    "Your background aligns strongly with this team\u2019s needs. Preferences for compensation, location, and shift are reflected in the match breakdown below.",
  matchedPreferences: [
    SIDEBAR_LABELS.COMPENSATION,
    SIDEBAR_LABELS.SHIFT,
    SIDEBAR_LABELS.LOCATION,
  ],
};

const REQ_2: ScreeningJobDetailCardContentProps = {
  ...SHARED,
  jobTitle: "Healthcare Program Manager - Maternal & Child Health",
  description:
    "Lead maternal and child health initiatives across ambulatory programs. Partner with clinical teams, community organizations, and operations to improve access, quality, and patient experience while supporting program growth and reporting.",
  requirements: [
    {
      text: "5+ years program or care management in a health system",
      matched: true,
    },
    {
      text: "Experience with maternal/child health or population health",
      matched: true,
    },
    {
      text: "Cross-functional stakeholder management and KPI ownership",
      matched: false,
    },
  ],
  education: [
    { text: "BSN preferred", matched: true },
    { text: "MPH or MBA preferred", matched: false },
  ],
  certifications: [
    { text: "PMP or equivalent project certification", matched: false },
  ],
  licenses: [
    { text: "ACLS preferred", matched: true },
    { text: "BLS", matched: true },
  ],
};

const REQ_1: ScreeningJobDetailCardContentProps = {
  ...SHARED,
  jobTitle: "Care Coordinator",
  description:
    "Coordinate longitudinal care for assigned patient panels. Triage referrals, schedule visits, document care plans, and collaborate with nurses and physicians to keep patients on track between appointments.",
  requirements: [
    { text: "3+ years care coordination or patient navigation", matched: true },
    {
      text: "Epic or Cerner scheduling and care plan documentation",
      matched: true,
    },
    { text: "Bilingual English/Spanish preferred", matched: false },
  ],
  education: [
    { text: "Associate degree in healthcare field", matched: true },
    {
      text: "Bachelor\u2019s in nursing or health administration preferred",
      matched: false,
    },
  ],
  certifications: [
    { text: "Care coordination certificate (CCM-eligible)", matched: false },
  ],
  licenses: [
    { text: "BLS", matched: true },
    { text: "Medical Assistant or LVN license preferred", matched: false },
  ],
};

const BY_ID: Record<string, ScreeningJobDetailCardContentProps> = {
  "req-1": REQ_1,
  "req-2": REQ_2,
};

export function getScreeningJobDetailCardContent(
  rowId: string,
): ScreeningJobDetailCardContentProps {
  return BY_ID[rowId] ?? REQ_1;
}
