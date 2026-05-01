// features/webapp/components/career-unauth.tsx
"use client";

import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type RefObject,
} from "react";
import Button from "../../../../components/ui/Button";
import { RoleCard } from "../../../../components/ui/role-cards";
import { useSignup } from "./signupModal";
import { PromptFlow } from "./prompt-unauth";

/* ============================
   Types
============================ */
type ButtonVariant = NonNullable<ComponentProps<typeof Button>["variant"]>;
type Color = "green" | "blue" | "orange";
type Layer = "first" | "second" | "third";

type Job = { jobId: string; title: string; color: Color; layer: Layer };

// Progression types matching backend structure
type VerticalProgression = {
  roleId: string;
  title: string;
};

type LateralProgression = {
  roleId: string;
  title: string;
};

type AlternateProgression = {
  roleId: string;
  title: string;
};

// Legacy type for backward compatibility during migration
type CareerPathStep = {
  roleId: string;
  title: string;
};

type CareerPathResponse = {
  rootPostgresId: string;
  pathId: string | null;
  userId: string | null;
  zState: number | null;
  vertical_progressions: VerticalProgression[];
  lateral_progressions: LateralProgression[];
  alternate_progressions: AlternateProgression[];
};

type DetailsItem = {
  title: string;
  value: boolean;
};

type DropdownRoles = {
  postgresIds: string[];
  roleTitles: string[];
  zState: number;
  yearsOfExperience: number;
};

type YearsToTransition = {
  avgYears: number;
  estimatedYears: number;
  dropdownRoles: DropdownRoles[];
};

type RoleDataResponse = {
  postgresId: string;
  roleTitle: string;
  avgSalary: number;
  matchPercentage: number;
  yearsToTransition: number;
  progressionType: string;
};

type ExpandedRoleDataResponse = {
  postgresId: string;
  roleTitle: string;
  providers: string[] | null;
  yearsToTransition: YearsToTransition[] | null;
  avgSalary: number;
  matchPercentage: number;
  description: string[];
  requirements: DetailsItem[];
  education: DetailsItem[];
  certifications: DetailsItem[];
  keySkills: DetailsItem[];
  zState: number;
};

type RoleMeta = {
  salaryAmount: string;
  matchPercent?: number;
  certificate?: string;
  completedYears?: number;
  totalYears?: number;
  extras?: {
    certifications?: { text: string; matched: boolean }[];
    description?: string;
    requirements?: { text: string; matched: boolean }[];
    education?: string[];
    avgTimeToNextRole?: string;
    keySkillsMatch?: { label: string; matched: boolean }[];
  };
};

type RoleData = {
  roleTitle: string;
  salaryAmount: string;
  matchPercent: number;
  certificate: string;
  completedYears: number;
  totalYears: number;
  color: Color;
  certifications?: { text: string; matched: boolean }[];
  description?: string;
  requirements?: { text: string; matched: boolean }[];
  education?: string[];
  avgTimeToNextRole?: string;
};

type LaneBucket = { color: Color; visible: Job[]; all?: Job[] };
type ZState = {
  id: string;
  z: number;
  youJobId: string;
  youTitle: string;
  lanes: Record<Color, LaneBucket>;
  activeColor: Color | null;
  activeLayer: Layer | null;
  exploredTitle?: string | null;
  parked: Job[];
};

/* ============================
   Constants
============================ */
const LAYER_IDX: Record<Layer, number> = { first: 1, second: 2, third: 3 };
const idxForLayer = (layer: Layer) =>
  layer === "first" ? 0 : layer === "second" ? 1 : 2;

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "/api";
const DESKTOP_BREAKPOINT = 1920; // desktop breakpoint (design tokens)

async function api<T>(path: string): Promise<T | null> {
  const isAbsolute = /^https?:\/\//i.test(path);
  const useSameOrigin = path.startsWith("/api/");
  const url = isAbsolute ? path : useSameOrigin ? path : `${API_BASE}${path}`;
  try {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) {
      console.error(`[API Error] ${res.status} ${res.statusText}: ${path}`);
      return null;
    }
    return (await res.json()) as T;
  } catch (error) {
    console.error(`[API Error] Failed to fetch ${path}:`, error);
    return null;
  }
}

const getCareerPath = (
  pathId: string,
  progressionType: string,
  simulationMode: string = "role_card",
) =>
  api<CareerPathResponse>(
    `/api/careerpathing/paths?path_id=${encodeURIComponent(pathId)}&progression_type=${encodeURIComponent(progressionType)}&simulation_mode=${encodeURIComponent(simulationMode)}`,
  );

const getRoleDetails = (
  sourcePostgresId: string,
  expandedRoleId: string,
  progressionType: string,
  expanded: boolean = false,
  simulatedRoleIds?: string[],
  zState?: number,
  dropdownBool: boolean = false,
) => {
  const params = new URLSearchParams({
    source_postgres_id: sourcePostgresId,
    expanded_role_id: expandedRoleId,
    progression_type: progressionType,
    expanded_bool: expanded.toString(),
    dropdown_bool: dropdownBool.toString(),
  });

  if (simulatedRoleIds && simulatedRoleIds.length > 0) {
    simulatedRoleIds.forEach((id) => params.append("simulated_role_ids", id));
  }

  if (zState !== undefined) {
    params.append("z_state", zState.toString());
  }

  return api<ExpandedRoleDataResponse>(
    `/api/careerpathing/paths/roles?${params.toString()}`,
  );
};

// Helper functions for data validation
const isValidRoleId = (roleId: string | null | undefined): boolean => {
  return Boolean(roleId && roleId.trim().length > 0 && roleId !== "null");
};

const sanitizeTitle = (title: string | null | undefined): string => {
  if (!title || title.trim().length === 0 || title === "null") {
    return "—";
  }
  return title.trim();
};

const YOU = { x: 343, y: 300 };
const YOU_RADIUS = 64; // 128px diameter (slightly larger than auth career-map)

const BRAND: Record<
  Color,
  { stroke: string; btn: { normal: ButtonVariant; solid: ButtonVariant } }
> = {
  green: {
    stroke: "var(--color-pathway-green-primary)",
    btn: { normal: "pathway-green-white", solid: "pathway-green" },
  },
  blue: {
    stroke: "var(--color-pathway-blue-primary)",
    btn: { normal: "pathway-blue-white", solid: "pathway-blue" },
  },
  orange: {
    stroke: "var(--color-pathway-yellow-primary)",
    btn: { normal: "pathway-yellow-white", solid: "pathway-yellow" },
  },
};

const CARD_POS = {
  first: {
    green: { x: 500, y: -30 },
    blue: { x: 497, y: 130 },
    orange: { x: 501, y: 297 },
  },
  second: {
    green: { x: 696, y: 340 },
    blue: { x: 696, y: -90 },
    orange: { x: 700, y: 130 },
  },
  third: {
    green: { x: 900, y: 130 },
    blue: { x: 900, y: 130 },
    orange: { x: 900, y: 130 },
  },
} as const;

const CENTERS = {
  first: {
    green: { x: 550, y: 136 },
    blue: { x: 547, y: 300 },
    orange: { x: 551, y: 464 },
  } as Record<Color, { x: number; y: number }>,
  second: {
    green: { x: 747, y: 506 },
    blue: { x: 747, y: 78 },
    orange: { x: 751, y: 300 },
  },
  third: { final: { x: 950, y: 300 } },
} as const;

const LEGS: Record<
  Color,
  { first: string; second: string; third: string; bridges: [string, string] }
> = {
  green: {
    first:
      "M401 300C423.833 296.333 456.557 269.735 468.5 214C479 165 498 140.5 526 136",
    second: "M574 136C633.5 136 768.5 143.5 747 505",
    third: "M771 506C850 506 950 400 950 324",
    bridges: ["M526 136 L574 136", "M747 505 L771 506"],
  },
  blue: {
    first: "M401 300L523 300",
    second: "M571 300C635.5 300 747.5 246.5 747 78",
    third: "M771 78C886 78 946 146 950 276",
    bridges: ["M523 300 L571 300", "M747 78 L771 78"],
  },
  orange: {
    first:
      "M401 300C423.833 303.667 456.557 330.265 468.5 385.5C479 434.5 504 464 527 464",
    second: "M575 464C639.5 464 751.5 410.5 751 300",
    third: "M775 300L926 300",
    bridges: ["M527 464 L575 464", "M751 300 L775 300"],
  },
};

function overlayPath(color: Color, upTo: Layer): string {
  const p = LEGS[color];
  const stripMoveTo = (d: string) =>
    d.replace(/^M-?\d+(\.\d+)?\s-?\d+(\.\d+)?\s*/, "");
  const keepToSecond = [p.first, p.bridges[0], p.second];
  if (upTo === "first") return [p.first, p.bridges[0]].join(" ");
  if (upTo === "second") return keepToSecond.join(" ");
  const bridge2_cont = stripMoveTo(p.bridges[1]);
  const third_cont = stripMoveTo(p.third);
  return [...keepToSecond, bridge2_cont, third_cont].join(" ");
}

const MOCK_JOBS: Record<Color, string[]> = {
  green: [
    "Pediatric Charge Nurse",
    "Pediatric Nurse Manager",
    "Pediatric Unit Director",
  ],
  blue: ["Emergency Room Nurse", "ICU Nurse", "Neonatal Nurse"],
  orange: ["Nurse Educator", "Nurse Researcher", "Nurse Administrator"],
};

// Role-specific career path data based on roleId from campaign page
type RoleCareerPathData = {
  currentRole: string;
  greenNodes: [string, string, string]; // first, second, third layer
  blueNodes: [string, string, string];
  orangeNodes: [string, string, string];
};

const ROLE_CAREER_PATHS: Record<string, RoleCareerPathData> = {
  "physician-assistant": {
    currentRole: "Physician Assistant",
    greenNodes: [
      "Manager of Advanced Practices",
      "Executive Director of Advanced Practices",
      "Chief Advanced Practices Officer",
    ],
    blueNodes: [
      "CME Content Reviewer",
      "Lead Physician Assistant",
      "Director of PA Services",
    ],
    orangeNodes: [
      "Epic Analyst",
      "Clinical Research PA",
      "Healthcare Administrator",
    ],
  },
  "aesthetic-nurse": {
    currentRole: "Aesthetic Nurse",
    greenNodes: [
      "Aesthetic Nurse Practitioner",
      "Aesthetic Injector",
      "Medical Spa Director",
    ],
    blueNodes: ["Plastic Surgery Nurse", "Lateral Role #2", "Lateral Role #3"],
    orangeNodes: [
      "Brand Clinical Advisor",
      "Alternate Role #2",
      "Alternate Role #3",
    ],
  },
  "travel-rn": {
    currentRole: "Travel RN",
    greenNodes: [
      "Senior Travel Nurse",
      "Travel Nurse Manager",
      "Director of Travel Nursing",
    ],
    blueNodes: [
      "Specialty Travel Nurse",
      "Travel Nurse Coordinator",
      "Regional Travel Director",
    ],
    orangeNodes: [
      "Travel Nurse Educator",
      "Recruitment Specialist",
      "Healthcare Staffing Director",
    ],
  },
  "nurse-practitioner": {
    currentRole: "Nurse Practitioner",
    greenNodes: [
      "Advanced Nurse Practitioner",
      "NP Program Director",
      "Chief Nursing Officer",
    ],
    blueNodes: [
      "Child & Adolescent Psychiatric NP",
      "Telehealth Nurse Practitioner",
      "Behavioral Nurse Practitioner",
    ],
    orangeNodes: [
      "Clinical Informatics Specialist",
      "Clinical Researcher",
      "Healthcare Executive",
    ],
  },
  "icu-rn": {
    currentRole: "ICU RN",
    greenNodes: [
      "ICU Charge Nurse",
      "ICU Nurse Manager",
      "Critical Care Director",
    ],
    blueNodes: ["PCU RN", "Emergency Department RN", "Oncology RN"],
    orangeNodes: [
      "Clinical Research Coordinator",
      "Critical Care Researcher",
      "Healthcare Administrator",
    ],
  },
  "registered-nurse": {
    currentRole: "Registered Nurse",
    greenNodes: [
      "Pediatric Charge Nurse",
      "Nurse Manager",
      "Director of Nursing",
    ],
    blueNodes: ["Pediatric RN", "Nursing Supervisor", "Chief Nursing Officer"],
    orangeNodes: [
      "Clinical Research Associate",
      "Drug Safety Associate",
      "Clinical/Drug Safety Scientist",
    ],
  },
  "staff-rn": {
    currentRole: "Staff RN",
    greenNodes: ["Charge Nurse", "Unit Manager", "Nursing Director"],
    blueNodes: ["NICU RN", "Department Supervisor", "Director of Patient Care"],
    orangeNodes: [
      "Clinical Systems Analyst",
      "Clinical Informatics Specialist",
      "Senior Clinical Analyst",
    ],
  },
};

// Hardcoded role data for physician-assistant (overrides API calls)
const PHYSICIAN_ASSISTANT_HARDCODED_DATA: Record<string, RoleMeta> = {
  // Green/Vertical pathway - Node 1: Manager of Advanced Practices
  "green-1": {
    salaryAmount: "170",
    matchPercent: 85,
    certificate: "—",
    completedYears: 0,
    totalYears: 3,
    extras: {
      description:
        "Oversees physician assistant (PA) clinical teams, providing strategic and operational leadership across sites or departments.",
      requirements: [
        {
          text: "PA clinical license & experience",
          matched: false,
        },
        {
          text: "Senior leadership experience (preferred)",
          matched: false,
        },
        {
          text: "Strategic and operational oversight (preferred)",
          matched: false,
        },
        {
          text: "Multi-site / department management (preferred)",
          matched: false,
        },
      ],
      education: [
        "Master's degree (PA or related)",
        "Doctoral degree preferred (e.g., DNP, DMSc)",
      ],
      certifications: [
        {
          text: "PANCE Certification (required)",
          matched: false,
        },
        {
          text: "Advanced leadership certification (optional)",
          matched: false,
        },
        {
          text: "BLS/ACLS",
          matched: false,
        },
      ],
      keySkillsMatch: [
        {
          label: "Executive leadership",
          matched: false,
        },
        {
          label: "Strategic planning",
          matched: false,
        },
        {
          label: "Cross-functional collaboration",
          matched: false,
        },
        {
          label: "Quality improvement",
          matched: false,
        },
      ],
      avgTimeToNextRole: "~3 years",
    },
  },
  // Green/Vertical pathway - Node 2: Executive Director of Advanced Practices
  "green-2": {
    salaryAmount: "340",
    matchPercent: 75,
    certificate: "—",
    completedYears: 0,
    totalYears: 6,
    extras: {
      description:
        "Leads multiple PA teams or departments, driving operational and strategic initiatives across the organization.",
      requirements: [
        {
          text: "PA clinical license & experience",
          matched: false,
        },
        {
          text: "Senior leadership experience (preferred)",
          matched: false,
        },
        {
          text: "Strategic and operational oversight (preferred)",
          matched: false,
        },
        {
          text: "Multi-site / department management (preferred)",
          matched: false,
        },
      ],
      education: [
        "Master's degree (PA or related)",
        "Doctoral degree preferred (e.g., DNP, DMSc)",
      ],
      certifications: [
        {
          text: "PANCE Certification (required)",
          matched: false,
        },
        {
          text: "Advanced leadership certification (optional)",
          matched: false,
        },
        {
          text: "BLS/ACLS",
          matched: false,
        },
      ],
      keySkillsMatch: [
        {
          label: "Executive leadership",
          matched: false,
        },
        {
          label: "Strategic planning",
          matched: false,
        },
        {
          label: "Cross-functional collaboration",
          matched: false,
        },
        {
          label: "Quality improvement",
          matched: false,
        },
      ],
      avgTimeToNextRole: "~6 years",
    },
  },
  // Green/Vertical pathway - Node 3: Chief Advanced Practices Officer (CAPO)
  "green-3": {
    salaryAmount: "300",
    matchPercent: 70,
    certificate: "—",
    completedYears: 0,
    totalYears: 10,
    extras: {
      description:
        "Serves as the top executive overseeing PA and advanced practice operations, strategy, and policy across the healthcare system.",
      requirements: [
        {
          text: "Active PA license with extensive clinical experience",
          matched: false,
        },
        {
          text: "Extensive leadership experience (preferred)",
          matched: false,
        },
        {
          text: "Healthcare systems strategy & policy knowledge (preferred)",
          matched: false,
        },
        {
          text: "Executive decision-making & governance (preferred)",
          matched: false,
        },
      ],
      education: [
        "Master's degree in a related field",
        "Doctoral degree preferred (e.g., DNP, PhD)",
      ],
      certifications: [
        {
          text: "PANCE Certification (required)",
          matched: false,
        },
        {
          text: "Executive management certification (optional)",
          matched: false,
        },
        {
          text: "BLS/ACLS",
          matched: false,
        },
      ],
      keySkillsMatch: [
        {
          label: "Executive leadership",
          matched: false,
        },
        {
          label: "Strategic vision",
          matched: false,
        },
        {
          label: "Policy development",
          matched: false,
        },
        {
          label: "Organizational governance (preferred)",
          matched: false,
        },
      ],
      avgTimeToNextRole: "~10 years",
    },
  },
};

// Compare roles data for Physician Assistant
// Maps from expanded role jobId (e.g., "green-1") to compare roles
// Current role for Physician Assistant
const PHYSICIAN_ASSISTANT_CURRENT_ROLE = {
  title: "Physician Assistant",
  salary: "130k/yr",
};

// Compare roles data for Physician Assistant
// Maps from expanded role jobId (e.g., "green-1") to compare roles array
const PHYSICIAN_ASSISTANT_COMPARE_ROLES: Record<
  string,
  Array<{
    title: string;
    salary: string;
    timeToRole: string;
    color: "green" | "yellow" | "blue";
  }>
> = {
  // Vertical Node 1: Manager of Advanced Practices
  "green-1": [
    {
      title: "Executive Director of Advanced Practices",
      salary: "300k/yr",
      timeToRole: "6 years",
      color: "green", // Vertical
    },
    {
      title: "Director of Clinical Operations",
      salary: "165k/yr",
      timeToRole: "3 years",
      color: "blue", // Lateral
    },
    {
      title: "Healthcare Strategy Manager (Health System)",
      salary: "175k/yr",
      timeToRole: "3 years",
      color: "yellow", // Alternate
    },
  ],
  // Vertical Node 2: Executive Director of Advanced Practices
  "green-2": [
    {
      title: "Chief Advanced Practices Officer (CAPO)",
      salary: "340k/yr",
      timeToRole: "10 years",
      color: "green", // Vertical
    },
    {
      title: "Vice President, Clinical Operations",
      salary: "290k/yr",
      timeToRole: "6 years",
      color: "blue", // Lateral
    },
    {
      title: "Managing Director – Healthcare Operations (Consulting)",
      salary: "280k/yr",
      timeToRole: "5 years",
      color: "yellow", // Alternate
    },
  ],
  // Vertical Node 3: Chief Advanced Practices Officer (CAPO)
  "green-3": [
    {
      title: "Chief Clinical Officer (CCO)",
      salary: "380k/yr",
      timeToRole: "12 years",
      color: "green", // Vertical
    },
    {
      title: "Chief Nursing Officer (CNO)",
      salary: "335k/yr",
      timeToRole: "10 years",
      color: "blue", // Lateral
    },
    {
      title: "Healthcare System Executive Partner / Advisor",
      salary: "325k/yr",
      timeToRole: "9 years",
      color: "yellow", // Alternate
    },
  ],
};

// Hardcoded role data for aesthetic-nurse (overrides API calls)
const AESTHETIC_NURSE_HARDCODED_DATA: Record<string, RoleMeta> = {
  // Green/Vertical pathway - Node 1: Aesthetic Nurse Practitioner
  "green-1": {
    salaryAmount: "90",
    matchPercent: 70,
    certificate: "—",
    completedYears: 0,
    totalYears: 2,
    extras: {
      description:
        "Performs consultations and personalized non-surgical cosmetic treatments such as injectables and lasers while ensuring patient safety and optimal aesthetic outcomes.",
      requirements: [
        {
          text: "Active Nurse Practitioner (NP/APRN) license in the state of practice",
          matched: false,
        },
        {
          text: "Clinical experience in aesthetic medicine or related procedures (injectables, lasers)",
          matched: false,
        },
        {
          text: "Valid Basic Life Support (BLS/CPR) certification",
          matched: false,
        },
        {
          text: "Strong communication and patient consultation skills",
          matched: false,
        },
      ],
      education: [
        "Master of Science in Nursing (MSN) or Doctor of Nursing Practice (DNP) – NP/APRN track",
        "Bachelor of Science in Nursing (BSN)",
      ],
      certifications: [
        {
          text: "Aesthetic/Cosmetic Procedure Certification (e.g., Botox & Dermal Filler training)",
          matched: false,
        },
        {
          text: "Certified Aesthetic Nurse Specialist (CANS) or equivalent (preferred)",
          matched: false,
        },
        {
          text: "Advanced life support or emergency certifications (optional)",
          matched: false,
        },
      ],
      keySkillsMatch: [
        {
          label: "Facial anatomy",
          matched: false,
        },
        {
          label: "Treatment planning",
          matched: false,
        },
        {
          label: "Safe injections",
          matched: false,
        },
        {
          label: "Laser procedures",
          matched: false,
        },
        {
          label: "Patient consultation",
          matched: false,
        },
        {
          label: "Patient education",
          matched: false,
        },
      ],
      avgTimeToNextRole: "1-2 years",
    },
  },
  // Green/Vertical pathway - Node 2: Aesthetic Injector
  "green-2": {
    salaryAmount: "120",
    matchPercent: 90,
    certificate: "—",
    completedYears: 0,
    totalYears: 3.5,
    extras: {
      description:
        "Performs cosmetic injectable treatments like neurotoxins and dermal fillers, conducts patient consultations, creates customized plans, educates clients on procedures/aftercare, and ensures safe, satisfying results.",
      requirements: [
        {
          text: "Active Registered Nurse (RN) or Nurse Practitioner (NP) license",
          matched: false,
        },
        {
          text: "State-specific authority to administer injectables (scope of practice compliance)",
          matched: false,
        },
        {
          text: "Hands-on experience with neurotoxins (Botox/Dysport) and dermal fillers",
          matched: false,
        },
        {
          text: "Clinical aesthetic experience (1–3+ years preferred)",
          matched: false,
        },
      ],
      education: [
        "Bachelor of Science in Nursing (BSN) or equivalent nursing degree",
        "Advanced injector training program (Botox/Filler certification)",
      ],
      certifications: [
        {
          text: "Certified Botox & Dermal Filler Injector certificate",
          matched: false,
        },
        {
          text: "Basic Life Support (BLS) or CPR",
          matched: false,
        },
      ],
      keySkillsMatch: [
        {
          label: "Facial anatomy",
          matched: false,
        },
        {
          label: "Treatment planning",
          matched: false,
        },
        {
          label: "Safe injections",
          matched: false,
        },
        {
          label: "Patient education",
          matched: false,
        },
        {
          label: "Consultation skills",
          matched: false,
        },
      ],
      avgTimeToNextRole: "3.5 years",
    },
  },
  // Green/Vertical pathway - Node 3: Medical Spa Director
  "green-3": {
    salaryAmount: "180",
    matchPercent: 45,
    certificate: "—",
    completedYears: 0,
    totalYears: 5,
    extras: {
      description:
        "Leads the operational, administrative, and sometimes clinical aspects of a med spa managing staff, ensuring regulatory compliance, coordinating services and protocols, and driving business performance and patient satisfaction.",
      requirements: [
        {
          text: "Experience in medical spa or aesthetics leadership",
          matched: false,
        },
        {
          text: "Demonstrated clinic operations and business oversight experience",
          matched: false,
        },
        {
          text: "Strong consultative selling or client relationship management",
          matched: false,
        },
      ],
      education: [
        "Bachelor's degree (Business, Healthcare Management, or related)",
        "Master's degree preferred (e.g., MBA, Healthcare Administration)",
      ],
      certifications: [
        {
          text: "Leadership or management certification (preferred, not required)",
          matched: false,
        },
      ],
      keySkillsMatch: [
        {
          label: "Leadership",
          matched: false,
        },
        {
          label: "Business acumen",
          matched: false,
        },
        {
          label: "Compliance oversight",
          matched: false,
        },
        {
          label: "Problem-solving",
          matched: false,
        },
      ],
      avgTimeToNextRole: "5 years",
    },
  },
  // Blue/Lateral pathway - Node 1: Plastic Surgery Nurse
  "blue-1": {
    salaryAmount: "85",
    matchPercent: 75,
    certificate: "—",
    completedYears: 0,
    totalYears: 1,
    extras: {
      description:
        "Provides nursing care before, during, and after surgery by preparing patients, assisting the surgical team, monitoring vitals, and educating patients on recovery and safety.",
      requirements: [
        {
          text: "Active Registered Nurse (RN) license",
          matched: false,
        },
        {
          text: "Clinical nursing experience (general or surgical)",
          matched: false,
        },
        {
          text: "Experience in plastic, cosmetic, or perioperative settings (preferred)",
          matched: false,
        },
      ],
      education: [
        "Associate Degree in Nursing (ADN) or Bachelor of Science in Nursing (BSN)",
      ],
      certifications: [
        {
          text: "Basic Life Support (BLS) certification",
          matched: false,
        },
        {
          text: "Certified Plastic Surgical Nurse (CPSN) or similar (preferred)",
          matched: false,
        },
      ],
      keySkillsMatch: [
        {
          label: "Perioperative care",
          matched: false,
        },
        {
          label: "Recovery support",
          matched: false,
        },
        {
          label: "Team collaboration",
          matched: false,
        },
        {
          label: "Communication",
          matched: false,
        },
      ],
      avgTimeToNextRole: "1 year",
    },
  },
  // Orange/Alternate pathway - Node 1: Brand Clinical Advisor
  "orange-1": {
    salaryAmount: "100",
    matchPercent: 80,
    certificate: "—",
    completedYears: 0,
    totalYears: 3,
    extras: {
      description:
        "Provides clinical expertise and training on aesthetic products and procedures, supports sales and field teams with product knowledge, and ensures safe, evidence-based use of treatments.",
      requirements: [],
      education: [],
      certifications: [],
      keySkillsMatch: [
        {
          label: "Clinical training",
          matched: false,
        },
        {
          label: "Product expertise",
          matched: false,
        },
        {
          label: "Presentation skills",
          matched: false,
        },
        {
          label: "Team collaboration",
          matched: false,
        },
      ],
      avgTimeToNextRole: "3 years",
    },
  },
};

// Current role for Aesthetic Nurse
const AESTHETIC_NURSE_CURRENT_ROLE = {
  title: "Aesthetic Nurse",
  salary: "100k/yr",
};

// Compare roles data for Aesthetic Nurse
// Maps from expanded role jobId (e.g., "green-1") to compare roles array
const AESTHETIC_NURSE_COMPARE_ROLES: Record<
  string,
  Array<{
    title: string;
    salary: string;
    timeToRole: string;
    color: "green" | "yellow" | "blue";
  }>
> = {
  // Vertical Node 1: Manager of Advanced Practices
  "green-1": [
    {
      title: "Aesthetic Injector",
      salary: "120k/yr",
      timeToRole: "3.5 years",
      color: "green",
    },
    {
      title: "Dermatology Nurse Practitioner",
      salary: "100k/yr",
      timeToRole: "1 year",
      color: "blue",
    },
    {
      title: "Brand Clinical Advisor",
      salary: "100k/yr",
      timeToRole: "3 years",
      color: "yellow",
    },
  ],
  "green-2": [
    {
      title: "Med Spa Director",
      salary: "180k/yr",
      timeToRole: "5 years",
      color: "green",
    },
    {
      title: "Master Injector",
      salary: "125k/yr",
      timeToRole: "4 years",
      color: "blue",
    },
    {
      title: "Brand Clinical Advisor",
      salary: "100k/yr",
      timeToRole: "3 years",
      color: "yellow",
    },
  ],
  "green-3": [
    {
      title: "VP of Aesthetic Operations",
      salary: "220k/yr",
      timeToRole: "3 years",
      color: "green",
    },
    {
      title: "Regional Med Spa Director",
      salary: "190k/yr",
      timeToRole: "2 years",
      color: "blue",
    },
    {
      title: "Healthcare Operations Consultant (Aesthetics)",
      salary: "175k/yr",
      timeToRole: "2 years",
      color: "yellow",
    },
  ],
};

// Hardcoded role data for nurse-practitioner (overrides API calls)
const NURSE_PRACTITIONER_HARDCODED_DATA: Record<string, RoleMeta> = {
  // Green/Vertical pathway - Node 1: Advanced Nurse Practitioner
  "green-1": {
    salaryAmount: "153",
    matchPercent: 90,
    certificate: "—",
    completedYears: 0,
    totalYears: 2,
    extras: {
      description:
        "Provides high-level clinical care within a specialty area (e.g., oncology, cardiology, neurology), diagnosing and managing patients with advanced autonomy.",
      requirements: [
        {
          text: "Active NP/APRN license",
          matched: false,
        },
        {
          text: "Clinical experience in specialty area",
          matched: false,
        },
        {
          text: "Evidence-based care delivery skills",
          matched: false,
        },
        {
          text: "Collaborative practice and leadership experience",
          matched: false,
        },
      ],
      education: [
        "Master of Science in Nursing (MSN) or Doctor of Nursing Practice (DNP) in advanced practice nursing",
        "Bachelor's degree in nursing (BSN)",
      ],
      certifications: [
        {
          text: "National NP board certification",
          matched: false,
        },
        {
          text: "Basic Life Support (BLS)",
          matched: false,
        },
        {
          text: "Specialty certifications (preferred)",
          matched: false,
        },
      ],
      keySkillsMatch: [
        {
          label: "Clinical judgment",
          matched: false,
        },
        {
          label: "Leadership",
          matched: false,
        },
        {
          label: "Specialty expertise",
          matched: false,
        },
        {
          label: "Communication",
          matched: false,
        },
      ],
      avgTimeToNextRole: "2 years",
    },
  },
  // Blue/Lateral pathway - Node 1: Child & Adolescent Psychiatric NP
  "blue-1": {
    salaryAmount: "140",
    matchPercent: 85,
    certificate: "—",
    completedYears: 0,
    totalYears: 1,
    extras: {
      description:
        "Diagnoses and manages pediatric mental health conditions, working with children, adolescents, and families to deliver psychiatric care and treatment plans.",
      requirements: [
        {
          text: "Active PMHNP-APRN license",
          matched: false,
        },
        {
          text: "Clinical experience in mental health",
          matched: false,
        },
        {
          text: "Child and adolescent behavioral assessment skills",
          matched: false,
        },
        {
          text: "Family-centered care delivery",
          matched: false,
        },
      ],
      education: ["MSN or DNP with PMHNP focus", "BSN (or equivalent)"],
      certifications: [
        {
          text: "ANCC PMHNP-BC or equivalent",
          matched: false,
        },
        {
          text: "BLS/CPR",
          matched: false,
        },
        {
          text: "Pediatric mental health specialty (preferred)",
          matched: false,
        },
      ],
      keySkillsMatch: [
        {
          label: "Psychiatric diagnosis",
          matched: false,
        },
        {
          label: "Child and family care",
          matched: false,
        },
        {
          label: "Communication",
          matched: false,
        },
        {
          label: "Medication management",
          matched: false,
        },
      ],
      avgTimeToNextRole: "1 year",
    },
  },
  // Blue/Lateral pathway - Node 2: Telehealth Nurse Practitioner
  "blue-2": {
    salaryAmount: "130",
    matchPercent: 100,
    certificate: "—",
    completedYears: 0,
    totalYears: 0,
    extras: {
      description:
        "Provides primary or specialty patient care via telemedicine platforms, including assessments, diagnoses, and remote management of conditions.",
      requirements: [
        {
          text: "Active NP/APRN license",
          matched: false,
        },
        {
          text: "Remote clinical assessment skills",
          matched: false,
        },
        {
          text: "Telemedicine workflow knowledge",
          matched: false,
        },
        {
          text: "HIPAA and secure communications proficiency",
          matched: false,
        },
      ],
      education: ["MSN or DNP", "BSN"],
      certifications: [
        {
          text: "National NP board certification",
          matched: false,
        },
        {
          text: "BLS/CPR",
          matched: false,
        },
        {
          text: "Telehealth practice credential (optional)",
          matched: false,
        },
      ],
      keySkillsMatch: [
        {
          label: "Digital literacy",
          matched: false,
        },
        {
          label: "Virtual assessment",
          matched: false,
        },
        {
          label: "Communication",
          matched: false,
        },
        {
          label: "Patient management",
          matched: false,
        },
      ],
      avgTimeToNextRole: "0 years",
    },
  },
  // Blue/Lateral pathway - Node 3: Behavioral Nurse Practitioner
  "blue-3": {
    salaryAmount: "145",
    matchPercent: 80,
    certificate: "—",
    completedYears: 0,
    totalYears: 2,
    extras: {
      description:
        "Manages mental and behavioral health disorders across populations using evidence-based interventions and medication management in outpatient or integrated care settings.",
      requirements: [
        {
          text: "Active PMHNP or relevant NP license",
          matched: false,
        },
        {
          text: "Behavioral and mental health clinical experience",
          matched: false,
        },
        {
          text: "Psychiatric assessment and intervention",
          matched: false,
        },
        {
          text: "Medication management skills",
          matched: false,
        },
      ],
      education: ["MSN or DNP with mental health focus", "BSN"],
      certifications: [
        {
          text: "PMHNP board certification (ANCC or AANPCB)",
          matched: false,
        },
        {
          text: "BLS or ACLS",
          matched: false,
        },
        {
          text: "Behavioral health specialty certification (optional)",
          matched: false,
        },
      ],
      keySkillsMatch: [
        {
          label: "Psychiatric care",
          matched: false,
        },
        {
          label: "Medication management",
          matched: false,
        },
        {
          label: "Patient counseling",
          matched: false,
        },
        {
          label: "Collaboration",
          matched: false,
        },
      ],
      avgTimeToNextRole: "2 years",
    },
  },
  // Orange/Alternate pathway - Node 1: Clinical Informatics Specialist
  "orange-1": {
    salaryAmount: "143",
    matchPercent: 40,
    certificate: "—",
    completedYears: 0,
    totalYears: 2,
    extras: {
      description:
        "Applies clinical expertise and health IT knowledge to optimize electronic health records, workflows, and data-driven clinical decision-making.",
      requirements: [
        {
          text: "Active NP/APRN license",
          matched: false,
        },
        {
          text: "3+ years of clinical experience",
          matched: false,
        },
        {
          text: "Informatics workflow expertise",
          matched: false,
        },
        {
          text: "Health IT and EHR proficiency",
          matched: false,
        },
      ],
      education: [
        "Bachelor's degree in healthcare or related field",
        "Master's degree preferred (Informatics or Health IT)",
      ],
      certifications: [
        {
          text: "NP/APRN board certification",
          matched: false,
        },
        {
          text: "Informatics certification (e.g., CPHIMS) – optional",
          matched: false,
        },
        {
          text: "BLS/CPR",
          matched: false,
        },
      ],
      keySkillsMatch: [
        {
          label: "Clinical informatics",
          matched: false,
        },
        {
          label: "Data analysis",
          matched: false,
        },
        {
          label: "EHR expertise",
          matched: false,
        },
        {
          label: "Communication",
          matched: false,
        },
      ],
      avgTimeToNextRole: "2 years",
    },
  },
};

// Compare roles data for Nurse Practitioner
// Maps from expanded role jobId (e.g., "blue-1") to compare roles
// Current role for Nurse Practitioner
const NURSE_PRACTITIONER_CURRENT_ROLE = {
  title: "Nurse Practitioner",
  salary: "132k/yr",
};

// Compare roles data for Nurse Practitioner
// Maps from expanded role jobId (e.g., "blue-1") to compare roles array
const NURSE_PRACTITIONER_COMPARE_ROLES: Record<
  string,
  Array<{
    title: string;
    salary: string;
    timeToRole: string;
    color: "green" | "yellow" | "blue";
  }>
> = {
  // Blue/Lateral pathway - Node 1: Behavioral Nurse Practitioner
  "blue-1": [
    {
      title: "Behavioral NP",
      salary: "145k/yr",
      timeToRole: "2 years",
      color: "green",
    },
    {
      title: "Adult Psychiatric Nurse Practitioner",
      salary: "145k/yr",
      timeToRole: "1 year",
      color: "blue",
    },
    {
      title: "Mental Health Program Manager",
      salary: "135k/yr",
      timeToRole: "2 years",
      color: "yellow",
    },
  ],
  "blue-2": [
    {
      title: "Behavioral NP",
      salary: "145k/yr",
      timeToRole: "2 years",
      color: "green",
    },
    {
      title: "Outpatient Primary Care Nurse Practitioner",
      salary: "130k/yr",
      timeToRole: "0 years",
      color: "blue",
    },
    {
      title: "Telehealth Operations Manager",
      salary: "135k/yr",
      timeToRole: "2 years",
      color: "yellow",
    },
  ],
  "blue-3": [
    {
      title: "Psychiatric / Behavioral NP Lead",
      salary: "160k/yr",
      timeToRole: "2 years",
      color: "green",
    },
    {
      title: "Child & Adolescent Psychiatric NP",
      salary: "140k/yr",
      timeToRole: "1 year",
      color: "blue",
    },
    {
      title: "Clinical Informatics Specialist",
      salary: "143k/yr",
      timeToRole: "3 years",
      color: "yellow",
    },
  ],
};

// Hardcoded role data for registered-nurse (overrides API calls)
const REGISTERED_NURSE_HARDCODED_DATA: Record<string, RoleMeta> = {
  // Green/Vertical pathway - Node 1: Pediatric Charge Nurse
  "green-1": {
    salaryAmount: "80",
    matchPercent: 90,
    certificate: "—",
    completedYears: 0,
    totalYears: 2.5,
    extras: {
      description:
        "Oversees the pediatric nursing team, coordinating patient care, staffing, and clinical workflows on pediatric units.",
      requirements: [
        {
          text: "Active Registered Nurse (RN) license",
          matched: false,
        },
        {
          text: "Pediatric clinical experience",
          matched: false,
        },
        {
          text: "Leadership or charge experience (preferred)",
          matched: false,
        },
        {
          text: "Supervisory and coordination skills",
          matched: false,
        },
      ],
      education: [
        "Bachelor of Science in Nursing (BSN)",
        "Associate Degree in Nursing (ADN) (alternative path)",
      ],
      certifications: [
        {
          text: "Basic Life Support (BLS)",
          matched: false,
        },
        {
          text: "Pediatric Advanced Life Support (PALS) (preferred)",
          matched: false,
        },
        {
          text: "Certified Pediatric Nurse (CPN) (preferred)",
          matched: false,
        },
      ],
      keySkillsMatch: [
        {
          label: "Leadership",
          matched: false,
        },
        {
          label: "Pediatric care",
          matched: false,
        },
        {
          label: "Team coordination",
          matched: false,
        },
        {
          label: "Communication",
          matched: false,
        },
      ],
      avgTimeToNextRole: "2.5 years",
    },
  },
  // Blue/Lateral pathway - Node 1: Pediatric RN
  "blue-1": {
    salaryAmount: "76",
    matchPercent: 95,
    certificate: "—",
    completedYears: 0,
    totalYears: 0.5,
    extras: {
      description:
        "Provides direct nursing care to infants, children, and adolescents in pediatric units, clinics, or hospitals.",
      requirements: [
        {
          text: "Active Registered Nurse (RN) license",
          matched: false,
        },
        {
          text: "Basic pediatric clinical knowledge",
          matched: false,
        },
      ],
      education: [
        "Bachelor of Science in Nursing (BSN)",
        "Associate Degree in Nursing (ADN or diploma)",
      ],
      certifications: [
        {
          text: "Basic Life Support (BLS)",
          matched: false,
        },
        {
          text: "Pediatric Advanced Life Support (PALS) (preferred)",
          matched: false,
        },
        {
          text: "Certified Pediatric Nurse (CPN) (preferred)",
          matched: false,
        },
      ],
      keySkillsMatch: [
        {
          label: "Patient care",
          matched: false,
        },
        {
          label: "Clinical assessment",
          matched: false,
        },
        {
          label: "Child health",
          matched: false,
        },
        {
          label: "Communication",
          matched: false,
        },
      ],
      avgTimeToNextRole: "0.5 years",
    },
  },
  // Orange/Alternate pathway - Node 1: Clinical Research Associate
  "orange-1": {
    salaryAmount: "100",
    matchPercent: 65,
    certificate: "—",
    completedYears: 0,
    totalYears: 2,
    extras: {
      description:
        "Monitors clinical trials to ensure compliance with protocols, data quality, and participant safety across study sites.",
      requirements: [
        {
          text: "Clinical healthcare experience",
          matched: false,
        },
        {
          text: "Understanding of clinical trial processes (preferred)",
          matched: false,
        },
        {
          text: "Ability to monitor protocol compliance (preferred)",
          matched: false,
        },
        {
          text: "Knowledge of Good Clinical Practice (GCP) (preferred)",
          matched: false,
        },
      ],
      education: [
        "Bachelor's degree in nursing or life sciences",
        "Advanced degree (MS/PhD or related) (preferred)",
      ],
      certifications: [
        {
          text: "BLS/CPR",
          matched: false,
        },
        {
          text: "GCP or clinical research certification (preferred)",
          matched: false,
        },
        {
          text: "ACRP or SoCRA certification (preferred)",
          matched: false,
        },
      ],
      keySkillsMatch: [
        {
          label: "Communication",
          matched: false,
        },
        {
          label: "Attention to detail",
          matched: false,
        },
        {
          label: "Data management (preferred)",
          matched: false,
        },
        {
          label: "Protocol review (preferred)",
          matched: false,
        },
      ],
      avgTimeToNextRole: "2 years",
    },
  },
  // Orange/Alternate pathway - Node 2: Drug Safety Associate
  "orange-2": {
    salaryAmount: "108",
    matchPercent: 45,
    certificate: "—",
    completedYears: 0,
    totalYears: 2.5,
    extras: {
      description:
        "Reviews and analyzes drug safety data, processes adverse event reports, and supports regulatory compliance throughout the product lifecycle.",
      requirements: [
        {
          text: "Clinical or healthcare experience",
          matched: false,
        },
        {
          text: "Basic pharmacovigilance knowledge (preferred)",
          matched: false,
        },
        {
          text: "Adverse event data review skills (preferred)",
          matched: false,
        },
        {
          text: "Regulatory compliance knowledge (preferred)",
          matched: false,
        },
      ],
      education: [
        "Bachelor's degree in nursing or life sciences",
        "Advanced degree (MS or related) (preferred)",
      ],
      certifications: [
        {
          text: "BLS/CPR",
          matched: false,
        },
        {
          text: "Good Clinical Practice (GCP) (preferred)",
          matched: false,
        },
        {
          text: "Pharmacovigilance certification (optional/preferred)",
          matched: false,
        },
      ],
      keySkillsMatch: [
        {
          label: "Communication",
          matched: false,
        },
        {
          label: "Attention to detail",
          matched: false,
        },
        {
          label: "Data analysis (preferred)",
          matched: false,
        },
        {
          label: "Regulatory knowledge (preferred)",
          matched: false,
        },
      ],
      avgTimeToNextRole: "2.5 years",
    },
  },
  // Orange/Alternate pathway - Node 3: Clinical / Drug Safety Scientist
  "orange-3": {
    salaryAmount: "115",
    matchPercent: 30,
    certificate: "—",
    completedYears: 0,
    totalYears: 4,
    extras: {
      description:
        "Designs and analyzes clinical studies or safety programs, interprets clinical and safety data, and collaborates with cross-functional scientific teams to advance drug development.",
      requirements: [
        {
          text: "Bachelor's degree in nursing or science",
          matched: false,
        },
        {
          text: "Advanced safety analysis skills (preferred)",
          matched: false,
        },
        {
          text: "Understanding of clinical drug development (preferred)",
          matched: false,
        },
        {
          text: "Experience with safety reporting (preferred)",
          matched: false,
        },
        {
          text: "Cross-functional collaboration experience (preferred)",
          matched: false,
        },
      ],
      education: [
        "Bachelor's degree in nursing or science",
        "Master's degree or higher (preferred)",
      ],
      certifications: [
        {
          text: "BLS/CPR",
          matched: false,
        },
        {
          text: "Drug safety or pharmacovigilance certification (preferred)",
          matched: false,
        },
        {
          text: "GCP or ICH training (preferred)",
          matched: false,
        },
      ],
      keySkillsMatch: [
        {
          label: "Critical thinking",
          matched: false,
        },
        {
          label: "Communication",
          matched: false,
        },
        {
          label: "Data analytics (preferred)",
          matched: false,
        },
        {
          label: "Regulatory insight (preferred)",
          matched: false,
        },
      ],
      avgTimeToNextRole: "4 years",
    },
  },
};

// Compare roles data for Staff RN
// Maps from expanded role jobId (e.g., "blue-1") to compare roles
// Current role for Registered Nurse
const REGISTERED_NURSE_CURRENT_ROLE = {
  title: "Registered Nurse",
  salary: "98k/yr",
};

// Compare roles data for Registered Nurse
// Maps from expanded role jobId (e.g., "orange-1") to compare roles array
const REGISTERED_NURSE_COMPARE_ROLES: Record<
  string,
  Array<{
    title: string;
    salary: string;
    timeToRole: string;
    color: "green" | "yellow" | "blue";
  }>
> = {
  // Blue/Lateral pathway - Node 1: Behavioral Nurse Practitioner
  "orange-1": [
    {
      title: "Senior Clinical Research Associate",
      salary: "115k/yr",
      timeToRole: "2 years",
      color: "green",
    },
    {
      title: "Clinical Trial Associate",
      salary: "105k/yr",
      timeToRole: "1.5 years",
      color: "blue",
    },
    {
      title: "Pediatric RN",
      salary: "76k/yr",
      timeToRole: "0.5 years",
      color: "yellow",
    },
  ],
  "orange-2": [
    {
      title: "Senior Drug Safety Associate",
      salary: "120k/yr",
      timeToRole: "3 years",
      color: "green",
    },
    {
      title: "Pharmacovigilance Scientist",
      salary: "108k/yr",
      timeToRole: "2.5 years",
      color: "blue",
    },
    {
      title: "Pediatric RN",
      salary: "76k/yr",
      timeToRole: "0.5 years",
      color: "yellow",
    },
  ],
  "orange-3": [
    {
      title: "Senior Drug Safety Scientist",
      salary: "130k/yr",
      timeToRole: "4 years",
      color: "green",
    },
    {
      title: "Regulatory Scientist",
      salary: "115k/yr",
      timeToRole: "4 years",
      color: "blue",
    },
    {
      title: "Pediatric RN",
      salary: "76k/yr",
      timeToRole: "0.5 years",
      color: "yellow",
    },
  ],
};

// Hardcoded role data for icu-rn (overrides API calls)
const ICU_RN_HARDCODED_DATA: Record<string, RoleMeta> = {
  // Green/Vertical pathway - Node 1: ICU Charge Nurse
  "green-1": {
    salaryAmount: "127",
    matchPercent: 95,
    certificate: "—",
    completedYears: 0,
    totalYears: 2,
    extras: {
      description:
        "Leads and coordinates the ICU nursing team during shifts, managing staffing, patient flow, and clinical priorities while ensuring high-quality critical care.",
      requirements: [
        {
          text: "Active Registered Nurse (RN) license",
          matched: false,
        },
        {
          text: "Critical care / ICU experience",
          matched: false,
        },
        {
          text: "Leadership or charge experience (preferred)",
          matched: false,
        },
        {
          text: "Patient flow and staffing management",
          matched: false,
        },
      ],
      education: [
        "Bachelor of Science in Nursing (BSN)",
        "Associate Degree in Nursing (ADN) (alternative path)",
      ],
      certifications: [
        {
          text: "Basic Life Support (BLS)",
          matched: false,
        },
        {
          text: "Advanced Cardiac Life Support (ACLS)",
          matched: false,
        },
        {
          text: "Critical Care Nursing Certification (CCRN) or equivalent (preferred)",
          matched: false,
        },
      ],
      keySkillsMatch: [
        {
          label: "Leadership",
          matched: false,
        },
        {
          label: "Critical care",
          matched: false,
        },
        {
          label: "Team coordination",
          matched: false,
        },
        {
          label: "Communication",
          matched: false,
        },
      ],
      avgTimeToNextRole: "2 years",
    },
  },
  // Blue/Lateral pathway - Node 1: PCU RN
  "blue-1": {
    salaryAmount: "104",
    matchPercent: 85,
    certificate: "—",
    completedYears: 0,
    totalYears: 0.5,
    extras: {
      description:
        "Provides nursing care for patients needing intermediate monitoring between ICU and general medical/surgical units, using advanced assessment and care coordination.",
      requirements: [
        {
          text: "Active RN license",
          matched: false,
        },
        {
          text: "Intermediate / step-down unit experience (preferred)",
          matched: false,
        },
        {
          text: "Advanced patient assessment skills",
          matched: false,
        },
        {
          text: "Care coordination experience",
          matched: false,
        },
      ],
      education: ["BSN", "ADN (alternative path)"],
      certifications: [
        {
          text: "BLS",
          matched: false,
        },
        {
          text: "ACLS",
          matched: false,
        },
        {
          text: "Progressive Care or Telemetry Certification (optional)",
          matched: false,
        },
      ],
      keySkillsMatch: [
        {
          label: "Patient assessment",
          matched: false,
        },
        {
          label: "Critical thinking",
          matched: false,
        },
        {
          label: "Communication",
          matched: false,
        },
        {
          label: "Care coordination",
          matched: false,
        },
      ],
      avgTimeToNextRole: "0.5 year",
    },
  },
  // Blue/Lateral pathway - Node 2: Emergency Department RN
  "blue-2": {
    salaryAmount: "90",
    matchPercent: 90,
    certificate: "—",
    completedYears: 0,
    totalYears: 0.5,
    extras: {
      description:
        "Delivers urgent nursing care to patients with acute conditions, assists with trauma and medical emergencies, and collaborates with multidisciplinary teams to stabilize and treat patients.",
      requirements: [
        {
          text: "Active RN license",
          matched: false,
        },
        {
          text: "Acute care experience",
          matched: false,
        },
        {
          text: "Trauma / emergency care skills (preferred)",
          matched: false,
        },
        {
          text: "Rapid decision-making ability",
          matched: false,
        },
      ],
      education: ["BSN", "ADN (alternative path)"],
      certifications: [
        {
          text: "BLS",
          matched: false,
        },
        {
          text: "ACLS",
          matched: false,
        },
        {
          text: "Emergency Nursing Certification (CEN) (optional)",
          matched: false,
        },
      ],
      keySkillsMatch: [
        {
          label: "Triage",
          matched: false,
        },
        {
          label: "Critical care",
          matched: false,
        },
        {
          label: "Communication",
          matched: false,
        },
        {
          label: "Teamwork",
          matched: false,
        },
      ],
      avgTimeToNextRole: "0.5 year",
    },
  },
  // Blue/Lateral pathway - Node 3: Oncology RN
  "blue-3": {
    salaryAmount: "126",
    matchPercent: 80,
    certificate: "—",
    completedYears: 0,
    totalYears: 1,
    extras: {
      description:
        "Delivers specialized nursing care to patients with cancer, manages treatment side effects, administers chemotherapy, and supports patients and families through the care continuum.",
      requirements: [
        {
          text: "Active RN license",
          matched: false,
        },
        {
          text: "Experience in infusion or specialty nursing (preferred)",
          matched: false,
        },
        {
          text: "Patient education and symptom management",
          matched: false,
        },
        {
          text: "Chemotherapy administration knowledge (preferred)",
          matched: false,
        },
      ],
      education: ["BSN", "ADN (alternative path)"],
      certifications: [
        {
          text: "BLS",
          matched: false,
        },
        {
          text: "ACLS",
          matched: false,
        },
        {
          text: "Oncology Certified Nurse (OCN) (optional)",
          matched: false,
        },
      ],
      keySkillsMatch: [
        {
          label: "Patient care",
          matched: false,
        },
        {
          label: "Symptom management",
          matched: false,
        },
        {
          label: "Communication",
          matched: false,
        },
        {
          label: "Critical thinking",
          matched: false,
        },
      ],
      avgTimeToNextRole: "1 year",
    },
  },
  // Orange/Alternate pathway - Node 1: Clinical Informatics Specialist
  "orange-1": {
    salaryAmount: "75",
    matchPercent: 55,
    certificate: "—",
    completedYears: 0,
    totalYears: 2,
    extras: {
      description:
        "Coordinates clinical trials by recruiting subjects, collecting and managing data, ensuring protocol adherence, and supporting research team operations.",
      requirements: [
        {
          text: "RN license",
          matched: false,
        },
        {
          text: "Clinical experience (ICU or acute care)",
          matched: false,
        },
        {
          text: "Health IT / EHR knowledge (preferred)",
          matched: false,
        },
        {
          text: "Data management and protocol adherence (preferred)",
          matched: false,
        },
      ],
      education: ["BSN", "Master's in Informatics or Healthcare (preferred)"],
      certifications: [
        {
          text: "BLS",
          matched: false,
        },
        {
          text: "ACLS",
          matched: false,
        },
        {
          text: "Clinical Informatics Certification (optional)",
          matched: false,
        },
      ],
      keySkillsMatch: [
        {
          label: "Clinical workflow understanding",
          matched: false,
        },
        {
          label: "Communication",
          matched: false,
        },
        {
          label: "Problem solving",
          matched: false,
        },
        {
          label: "Data analysis (preferred)",
          matched: false,
        },
      ],
      avgTimeToNextRole: "2 years",
    },
  },
};

// Current role for ICU RN
const ICU_RN_CURRENT_ROLE = {
  title: "ICU RN",
  salary: "115k/yr",
};

// Compare roles data for ICU RN
// Maps from expanded role jobId (e.g., "blue-1") to compare roles array
const ICU_RN_COMPARE_ROLES: Record<
  string,
  Array<{
    title: string;
    salary: string;
    timeToRole: string;
    color: "green" | "yellow" | "blue";
  }>
> = {
  // Blue/Lateral pathway - Node 1: PCU RN
  "blue-1": [
    {
      title: "Behavioral NP",
      salary: "145k/yr",
      timeToRole: "2 years",
      color: "green",
    },
    {
      title: "Adult Psychiatric Nurse Practitioner",
      salary: "145k/yr",
      timeToRole: "1 year",
      color: "blue",
    },
    {
      title: "Mental Health Program Manager",
      salary: "135k/yr",
      timeToRole: "2 years",
      color: "yellow",
    },
  ],
  "blue-2": [
    {
      title: "Behavioral NP",
      salary: "145k/yr",
      timeToRole: "2 years",
      color: "green",
    },
    {
      title: "Outpatient Primary Care Nurse Practitioner",
      salary: "130k/yr",
      timeToRole: "0 years",
      color: "blue",
    },
    {
      title: "Telehealth Operations Manager",
      salary: "135k/yr",
      timeToRole: "2 years",
      color: "yellow",
    },
  ],
  "blue-3": [
    {
      title: "Psychiatric / Behavioral NP Lead",
      salary: "160k/yr",
      timeToRole: "2 years",
      color: "green",
    },
    {
      title: "Child & Adolescent Psychiatric NP",
      salary: "140k/yr",
      timeToRole: "1 year",
      color: "blue",
    },
    {
      title: "Clinical Informatics Specialist",
      salary: "143k/yr",
      timeToRole: "3 years",
      color: "yellow",
    },
  ],
};

// Hardcoded role data for staff-rn (overrides API calls)
const STAFF_RN_HARDCODED_DATA: Record<string, RoleMeta> = {
  // Green/Vertical pathway - Node 1: Charge Nurse
  "green-1": {
    salaryAmount: "96",
    matchPercent: 100,
    certificate: "—",
    completedYears: 0,
    totalYears: 2,
    extras: {
      description:
        "Oversees clinical nursing activities on a unit, coordinates staff assignments, and ensures quality patient care during shifts.",
      requirements: [
        {
          text: "Active RN license",
          matched: false,
        },
        {
          text: "Clinical experience on the unit",
          matched: false,
        },
        {
          text: "Leadership or charge experience (preferred)",
          matched: false,
        },
        {
          text: "Staff coordination and patient flow management",
          matched: false,
        },
      ],
      education: [
        "Bachelor of Science in Nursing (BSN)",
        "Associate Degree in Nursing (ADN) (alternative path)",
      ],
      certifications: [
        {
          text: "Basic Life Support (BLS)",
          matched: false,
        },
        {
          text: "ACLS or PALS (as needed) (preferred)",
          matched: false,
        },
        {
          text: "Leadership or charge certification (optional)",
          matched: false,
        },
      ],
      keySkillsMatch: [
        {
          label: "Leadership",
          matched: false,
        },
        {
          label: "Team coordination",
          matched: false,
        },
        {
          label: "Communication",
          matched: false,
        },
        {
          label: "Critical thinking",
          matched: false,
        },
      ],
      avgTimeToNextRole: "2 years",
    },
  },
  // Blue/Lateral pathway - Node 1: NICU RN
  "blue-1": {
    salaryAmount: "136",
    matchPercent: 90,
    certificate: "—",
    completedYears: 0,
    totalYears: 0,
    extras: {
      description:
        "Provides specialized care to critically ill newborns using advanced monitoring and treatment protocols.",
      requirements: [
        {
          text: "Active RN license",
          matched: false,
        },
        {
          text: "Neonatal intensive care experience (preferred)",
          matched: false,
        },
        {
          text: "Advanced neonatal assessment skills (preferred)",
          matched: false,
        },
        {
          text: "Critical care and monitoring skills",
          matched: false,
        },
      ],
      education: ["BSN", "ADN (alternative path)"],
      certifications: [
        {
          text: "BLS",
          matched: false,
        },
        {
          text: "Neonatal Resuscitation Program (NRP) certification (preferred)",
          matched: false,
        },
        {
          text: "NICU specialty certification (optional)",
          matched: false,
        },
      ],
      keySkillsMatch: [
        {
          label: "Critical care",
          matched: false,
        },
        {
          label: "Patient assessment",
          matched: false,
        },
        {
          label: "Communication",
          matched: false,
        },
        {
          label: "Teamwork",
          matched: false,
        },
      ],
      avgTimeToNextRole: "0 years",
    },
  },
  // Orange/Alternate pathway - Node 1: Clinical Systems Analyst
  "orange-1": {
    salaryAmount: "120",
    matchPercent: 60,
    certificate: "—",
    completedYears: 0,
    totalYears: 1,
    extras: {
      description:
        "Works at the intersection of clinical practice and healthcare IT to optimize and support clinical information systems.",
      requirements: [
        {
          text: "RN license or clinical experience",
          matched: false,
        },
        {
          text: "Knowledge of EHR and clinical systems (preferred)",
          matched: false,
        },
        {
          text: "Data analysis and workflow optimization (preferred)",
          matched: false,
        },
        {
          text: "Ability to bridge clinical and IT teams (preferred)",
          matched: false,
        },
      ],
      education: ["BSN", "Healthcare IT or related degree (preferred)"],
      certifications: [
        {
          text: "BLS",
          matched: false,
        },
        {
          text: "Clinical Informatics certification (optional)",
          matched: false,
        },
        {
          text: "Data or IT certifications (optional)",
          matched: false,
        },
      ],
      keySkillsMatch: [
        {
          label: "Clinical knowledge",
          matched: false,
        },
        {
          label: "Problem solving",
          matched: false,
        },
        {
          label: "Communication",
          matched: false,
        },
        {
          label: "Workflow optimization (preferred)",
          matched: false,
        },
      ],
      avgTimeToNextRole: "1 year",
    },
  },
  // Orange/Alternate pathway - Node 2: Clinical Informatics Specialist
  "orange-2": {
    salaryAmount: "110",
    matchPercent: 55,
    certificate: "—",
    completedYears: 0,
    totalYears: 2,
    extras: {
      description:
        "Integrates clinical knowledge with data and technology to improve electronic health record systems and clinical workflows.",
      requirements: [
        {
          text: "RN license",
          matched: false,
        },
        {
          text: "Experience with EHRs and clinical documentation (preferred)",
          matched: false,
        },
        {
          text: "Data-driven workflow improvement (preferred)",
          matched: false,
        },
        {
          text: "Integration of clinical knowledge with IT (preferred)",
          matched: false,
        },
      ],
      education: ["BSN", "Master's in Informatics or Healthcare (preferred)"],
      certifications: [
        {
          text: "BLS",
          matched: false,
        },
        {
          text: "Clinical Informatics certification (optional)",
          matched: false,
        },
        {
          text: "IT or data certifications (optional)",
          matched: false,
        },
      ],
      keySkillsMatch: [
        {
          label: "Clinical knowledge",
          matched: false,
        },
        {
          label: "Communication",
          matched: false,
        },
        {
          label: "Problem solving",
          matched: false,
        },
        {
          label: "Data analysis (preferred)",
          matched: false,
        },
      ],
      avgTimeToNextRole: "2 years",
    },
  },
  // Orange/Alternate pathway - Node 3: Senior Clinical Analyst
  "orange-3": {
    salaryAmount: "150",
    matchPercent: 33,
    certificate: "—",
    completedYears: 0,
    totalYears: 4,
    extras: {
      description:
        "Leads complex health IT and clinical data projects, analyzes system performance, and collaborates with cross-functional teams to enhance clinical operations.",
      requirements: [
        {
          text: "RN license or clinical experience",
          matched: false,
        },
        {
          text: "Advanced data analytics and project leadership (preferred)",
          matched: false,
        },
        {
          text: "Health IT and system optimization experience (preferred)",
          matched: false,
        },
        {
          text: "Cross-functional collaboration experience (preferred)",
          matched: false,
        },
      ],
      education: [
        "BSN",
        "Master's in Health Informatics or related field (preferred)",
      ],
      certifications: [
        {
          text: "BLS",
          matched: false,
        },
        {
          text: "Clinical Informatics or IT certification (optional)",
          matched: false,
        },
        {
          text: "Project management certification (optional)",
          matched: false,
        },
      ],
      keySkillsMatch: [
        {
          label: "Clinical knowledge",
          matched: false,
        },
        {
          label: "Communication",
          matched: false,
        },
        {
          label: "Critical thinking",
          matched: false,
        },
        {
          label: "Data analysis (preferred)",
          matched: false,
        },
      ],
      avgTimeToNextRole: "4 years",
    },
  },
};

// Compare roles data for Staff RN
// Maps from expanded role jobId (e.g., "blue-1") to compare roles
// Current role for Staff RN
const STAFF_RN_CURRENT_ROLE = {
  title: "Staff RN",
  salary: "98k/yr",
};

// Compare roles data for Staff RN
// Maps from expanded role jobId (e.g., "orange-1") to compare roles array
const STAFF_RN_COMPARE_ROLES: Record<
  string,
  Array<{
    title: string;
    salary: string;
    timeToRole: string;
    color: "green" | "yellow" | "blue";
  }>
> = {
  // Blue/Lateral pathway - Node 1: Behavioral Nurse Practitioner
  "orange-1": [
    {
      title: "Senior Clinical Analyst",
      salary: "150k/yr",
      timeToRole: "4 years",
      color: "green",
    },
    {
      title: "Clinical Informatics Specialist",
      salary: "110k/yr",
      timeToRole: "2 years",
      color: "blue",
    },
    {
      title: "Health Data Analyst",
      salary: "110k/yr",
      timeToRole: "1 year",
      color: "yellow",
    },
  ],
  "orange-2": [
    {
      title: "Senior Clinical Analyst",
      salary: "150k/yr",
      timeToRole: "4 years",
      color: "green",
    },
    {
      title: "Clinical Applications Specialist",
      salary: "120k/yr",
      timeToRole: "1 year",
      color: "blue",
    },
    {
      title: "NICU RN",
      salary: "136k/yr",
      timeToRole: "1 year",
      color: "yellow",
    },
  ],
  "orange-3": [
    {
      title: "Director of Clinical Informatics",
      salary: "175k/yr",
      timeToRole: "3 years",
      color: "green",
    },
    {
      title: "Health IT Program Manager",
      salary: "145k/yr",
      timeToRole: "2 years",
      color: "blue",
    },
    {
      title: "Health IT Solutions Architect",
      salary: "155k/yr",
      timeToRole: "4 years",
      color: "yellow",
    },
  ],
};

const toId = (title: string, color: Color) =>
  `${color}:${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

function buildZ0(
  pathData?: { color: Color; steps: CareerPathStep[] }[],
): ZState {
  const mkLane = (color: Color, steps?: CareerPathStep[]): LaneBucket => {
    // Use API data - create jobs for available progressions (up to 3)
    if (steps && steps.length > 1) {
      const jobs: Job[] = [];

      // steps[0] is the root role, steps[1+], steps[2+], steps[3+] are progressions
      for (let i = 1; i < Math.min(steps.length, 4); i++) {
        const step = steps[i];
        if (
          step &&
          isValidRoleId(step.roleId) &&
          step.title &&
          step.title !== "—"
        ) {
          const layer: Layer = i === 1 ? "first" : i === 2 ? "second" : "third";
          jobs.push({
            jobId: step.roleId,
            title: sanitizeTitle(step.title),
            color,
            layer,
          });
        }
      }

      // Return jobs if we have at least one valid progression
      if (jobs.length > 0) {
        return { color, visible: jobs };
      }
    }

    // No API data available - return empty lane
    return { color, visible: [] };
  };

  const firstPath = pathData?.find((p) => p.steps.length >= 1);
  const currentRoleTitle = firstPath?.steps[0]?.title ?? "Current Role";

  const lanes: Record<Color, LaneBucket> = {
    green: mkLane("green", pathData?.find((p) => p.color === "green")?.steps),
    blue: mkLane("blue", pathData?.find((p) => p.color === "blue")?.steps),
    orange: mkLane(
      "orange",
      pathData?.find((p) => p.color === "orange")?.steps,
    ),
  };

  return {
    id: "0:you:start",
    z: 0,
    youJobId: "you:start",
    youTitle: currentRoleTitle,
    lanes,
    activeColor: null,
    activeLayer: null,
    exploredTitle: null,
    parked: [],
  };
}

function useZNavigator(initial: ZState) {
  const [history, setHistory] = useState<ZState[]>([initial]);
  const [i, setI] = useState(0);
  const current = history[i];

  function push(next: Omit<ZState, "z" | "id">) {
    setHistory((hh) => {
      const trimmed = hh.slice(0, i + 1);
      const z = trimmed.length;
      return [...trimmed, { ...next, z, id: `${z}:${next.youJobId}` }];
    });
    setI((prev) => prev + 1);
  }
  function toStart() {
    setI(0);
  }
  function getAt(index: number): ZState {
    const idx = Math.max(0, Math.min(index, history.length - 1));
    return history[idx] as ZState;
  }
  function jumpTo(index: number, { prune = false }: { prune?: boolean } = {}) {
    setHistory((hh) =>
      prune ? hh.slice(0, Math.max(0, Math.min(index, hh.length - 1)) + 1) : hh,
    );
    setI(
      Math.max(
        0,
        Math.min(
          index,
          prune ? Math.min(index, history.length - 1) : history.length - 1,
        ),
      ),
    );
  }
  function reset(newInitial: ZState) {
    setHistory([newInitial]);
    setI(0);
  }
  return {
    current,
    index: i,
    length: history.length,
    push,
    toStart,
    getAt,
    history,
    jumpTo,
    reset,
  };
}

function useViewportScale() {
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const updateScale = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;

      const widthScale = width / 1440;

      // Reserve space for prompt bar (it's fixed at bottom now)
      // Prompt bar ~150px (scaled compact), bottom padding 36px, top padding ~50px
      const reservedHeight = 250;
      const availableHeight = height - reservedHeight;

      // SVG viewBox height is 540 (from viewBox="260 30 880 540")
      // Target a max height of about 70% of available space
      const targetSvgHeight = availableHeight * 0.7;
      const heightScale = targetSvgHeight / 540;

      const combinedScale = Math.min(widthScale, heightScale);
      setScale(Math.max(0.5, Math.min(1, combinedScale)));
    };

    updateScale();
    window.addEventListener("resize", updateScale);
    return () => window.removeEventListener("resize", updateScale);
  }, []);

  return scale;
}

function useSvgMapper(
  svgRef: RefObject<SVGSVGElement | null>,
  wrapperRef: RefObject<HTMLDivElement | null>,
): {
  toClient: (x: number, y: number) => { left: number; top: number };
  getScale: () => number;
} {
  const [, setTick] = useState(0);
  useEffect(() => {
    const ro = new ResizeObserver(() => setTick((t) => t + 1));
    if (wrapperRef.current) ro.observe(wrapperRef.current);
    const onResize = () => setTick((t) => t + 1);
    window.addEventListener("resize", onResize);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, [wrapperRef]);

  const toClient = (x: number, y: number) => {
    const svg = svgRef.current;
    const wrap = wrapperRef.current;
    if (!svg || !wrap) return { left: 0, top: 0 };
    const p = svg.createSVGPoint();
    p.x = x;
    p.y = y;
    const ctm = svg.getScreenCTM();
    if (!ctm) return { left: 0, top: 0 };
    const screen = p.matrixTransform(ctm);
    const rect = wrap.getBoundingClientRect();
    return { left: screen.x - rect.left, top: screen.y - rect.top };
  };

  const getScale = () => {
    const svg = svgRef.current;
    if (!svg) return 1;
    const ctm = svg.getScreenCTM();
    if (!ctm) return 1;
    return ctm.a; // 'a' is the x-scale factor
  };

  return { toClient, getScale };
}

function usePreSignupGate(maxAllowedClicks = 4, onOpenSignup?: () => void) {
  const [signUpPromptShown, setSignUpPromptShown] = useState(false);
  const [allowedClickCount, setAllowedClickCount] = useState(0);

  const openPrompt = () => {
    if (onOpenSignup) onOpenSignup();
    setSignUpPromptShown(true);
  };
  const closePrompt = () => setSignUpPromptShown(false);

  function guarded(kind: "allowed" | "gated", onPass: () => void): boolean {
    if (kind === "gated") {
      openPrompt();
      return false;
    }
    if (signUpPromptShown) {
      openPrompt();
      return false;
    }
    const next = allowedClickCount + 1;
    if (next >= maxAllowedClicks) {
      setAllowedClickCount(maxAllowedClicks);
      openPrompt();
      return false;
    }
    setAllowedClickCount(next);
    onPass();
    return true;
  }

  return {
    signUpPromptShown,
    openPrompt,
    closePrompt,
    allowedClickCount,
    guarded,
  };
}

function Ghost({
  layer,
  color,
  animating,
  moving,
  activeColor,
  radius,
  visiblePathway,
}: {
  layer: "second" | "third";
  color: Color;
  animating: boolean;
  moving: { color: Color; layer: Layer } | null;
  activeColor: Color | null;
  radius: number;
  visiblePathway: Color;
}) {
  if (layer === "second" && animating && moving?.color === color) {
    return null;
  }
  // Don't hide the ghost during animation - only hide if this exact node is moving
  const isThisNodeMoving =
    animating &&
    moving?.color === color &&
    (layer === "second" ? moving.layer === "second" : moving.layer === "third");

  if (isThisNodeMoving) return null;

  const center =
    layer === "second"
      ? CENTERS.second[color]
      : { x: CENTERS.third.final.x, y: CENTERS.third.final.y };

  const stroke =
    layer === "third" && activeColor !== null
      ? BRAND[activeColor].stroke // Third layer: use active pathway color
      : layer === "second"
        ? BRAND[color].stroke // Second layer: use its own color
        : "var(--color-neutral-400)";

  // Second and third layers only have button overlays for visiblePathway
  const hasButtonOverlay = color === visiblePathway;

  // When button overlay is present, remove stroke completely; otherwise show with reduced opacity
  const finalStroke = hasButtonOverlay ? "none" : stroke;
  const strokeOpacity = hasButtonOverlay ? undefined : "0.2";
  const strokeWidth = hasButtonOverlay ? undefined : "3";

  return (
    <circle
      cx={center.x}
      cy={center.y}
      r={radius}
      stroke={finalStroke}
      strokeOpacity={strokeOpacity}
      strokeWidth={strokeWidth}
      fill="var(--color-background-subtle)"
      fillOpacity={1}
      opacity={1}
      vectorEffect="non-scaling-stroke"
    />
  );
}

// Split text into lines of 2 words each
function splitByTwoWords(txt: string): string[] {
  const parts = txt.split(" ");
  const lines: string[] = [];
  for (let i = 0; i < parts.length; i += 2) {
    lines.push(parts.slice(i, i + 2).join(" "));
  }
  return lines;
}

export default function CareerMapPreSignup({
  maxFreeInteractions = 4,
  onOpenSignup,
  visiblePathway = "green",
  startingPathId = "c188f7bf-82d4-430d-9a53-0728f59d1136",
  roleId = "registered-nurse",
}: {
  maxFreeInteractions?: number;
  onOpenSignup?: () => void;
  visiblePathway?: Color;
  startingPathId?: string;
  roleId?: string;
}) {
  // Get role-specific career path data (with guaranteed fallback)
  const defaultRoleData = ROLE_CAREER_PATHS["registered-nurse"]!;
  const roleCareerPath: RoleCareerPathData =
    ROLE_CAREER_PATHS[roleId] ?? defaultRoleData;
  const { open } = useSignup();
  const { guarded } = usePreSignupGate(
    maxFreeInteractions,
    onOpenSignup ?? (() => open({ source: "career-map" })),
  );
  const nav = useZNavigator(buildZ0());
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const { toClient, getScale } = useSvgMapper(svgRef, wrapperRef);

  // Calculate SVG radius for ghost nodes based on viewport width and SVG scale
  const getSvgNodeRadius = () => {
    const targetPixelSize = getNodeSize();
    const scale = getScale();
    // Convert pixel size to SVG coordinate radius
    // radius = (diameter / 2) / scale
    return targetPixelSize / 2 / scale;
  };

  // Calculate SVG radius for YOU node (user avatar) - fixed 120px diameter
  const getYouSvgRadius = () => {
    const targetPixelRadius = 60; // 120px diameter / 2
    const scale = getScale();
    return targetPixelRadius / scale;
  };

  const [activeColor, setActiveColor] = useState<Color | null>(visiblePathway);
  const [activeCard, setActiveCard] = useState<{
    layer: Layer;
    color: Color;
  } | null>(null);
  const [expanded, setExpanded] = useState<{
    data: RoleData;
    layer: Layer;
  } | null>(null);

  const [moving] = useState<null | {
    color: Color;
    layer: Layer;
    pos: { x: number; y: number };
  }>(null);

  const [animating] = useState(false);
  const [progressionType] = useState<string>("vertical");
  const [pathsLoaded, setPathsLoaded] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const [viewportHeight, setViewportHeight] = useState(0);
  const [viewportWidth, setViewportWidth] = useState(1440);
  const [isSmallHeight, setIsSmallHeight] = useState(false);
  const [cardHeight, setCardHeight] = useState<number | null>(null);

  // Reset card height when expanded state changes
  useEffect(() => {
    if (!expanded) {
      setCardHeight(null);
    }
  }, [expanded]);

  // Detect screen size and viewport height
  useEffect(() => {
    const checkScreenSize = () => {
      setIsDesktop(window.innerWidth >= DESKTOP_BREAKPOINT);
      setViewportHeight(window.innerHeight);
      setViewportWidth(window.innerWidth);
      setIsSmallHeight(window.innerHeight < 1024);
    };
    checkScreenSize();
    window.addEventListener("resize", checkScreenSize);
    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);

  // Calculate node size based on viewport width (matching auth career-map)
  // 1440px -> 52px, 1920px -> 60px (linear interpolation)
  const getNodeSize = () => {
    const minWidth = 1440;
    const maxWidth = 1920;
    const minSize = 52;
    const maxSize = 60;

    if (viewportWidth <= minWidth) return minSize;
    if (viewportWidth >= maxWidth) return maxSize;

    return (
      minSize +
      ((viewportWidth - minWidth) * (maxSize - minSize)) / (maxWidth - minWidth)
    );
  };

  const closeOverlays = () => {
    setActiveCard(null);
    setExpanded(null);
  };

  useEffect(() => {
    setActiveColor(visiblePathway);
  }, [visiblePathway]);

  useEffect(() => {
    if (!activeColor) setActiveColor(visiblePathway);
  }, [activeColor, visiblePathway]);

  // TEMPORARILY COMMENTED OUT - Using hardcoded data instead of API
  // useEffect(() => {
  //   async function loadPaths() {
  //     try {
  //       console.log("[CareerUnauth] Loading career paths from API...");
  //       const [verticalPath, lateralPath, alternatePath] = await Promise.all([
  //         getCareerPath(startingPathId, "vertical"),
  //         getCareerPath(startingPathId, "lateral"),
  //         getCareerPath(startingPathId, "alternate"),
  //       ]);
  //       // ... API processing logic ...
  //     } catch (error) {
  //       console.error("[CareerUnauth] Error loading paths:", error);
  //       setPathsLoaded(true);
  //     }
  //   }
  //   loadPaths();
  // }, [startingPathId]);

  // HARDCODED DATA - Replace with API data when backend is ready
  // Updated to use roleId and visiblePathway for role-specific data
  useEffect(() => {
    console.log("[CareerUnauth] Using hardcoded path data...");
    console.log(
      "[CareerUnauth] roleId:",
      roleId,
      "visiblePathway:",
      visiblePathway,
    );

    // Get role-specific data
    const roleData =
      ROLE_CAREER_PATHS[roleId] ?? ROLE_CAREER_PATHS["registered-nurse"]!;

    // Map visiblePathway color to the correct nodes
    const nodesForPathway =
      visiblePathway === "green"
        ? roleData.greenNodes
        : visiblePathway === "blue"
          ? roleData.blueNodes
          : roleData.orangeNodes;

    // Build path data structure using role-specific data and selected pathway
    const hardcodedPathData: { color: Color; steps: CareerPathStep[] }[] = [
      {
        color: visiblePathway,
        steps: [
          { roleId: "you:start", title: roleData.currentRole },
          { roleId: `${visiblePathway}-1`, title: nodesForPathway[0] },
          { roleId: `${visiblePathway}-2`, title: nodesForPathway[1] },
          { roleId: `${visiblePathway}-3`, title: nodesForPathway[2] },
        ],
      },
    ];

    const newState = buildZ0(hardcodedPathData);
    nav.reset(newState);

    // Pre-populate metaCache with hardcoded role details
    // Use role-specific hardcoded data for physician-assistant, aesthetic-nurse, nurse-practitioner, registered-nurse, icu-rn, and staff-rn, otherwise use generic defaults
    if (roleId === "physician-assistant") {
      // Use physician-assistant hardcoded data for all pathways
      const paData: Record<string, RoleMeta> = {};

      // Add green pathway data
      if (PHYSICIAN_ASSISTANT_HARDCODED_DATA["green-1"]) {
        paData["green-1"] = PHYSICIAN_ASSISTANT_HARDCODED_DATA["green-1"];
      }
      if (PHYSICIAN_ASSISTANT_HARDCODED_DATA["green-2"]) {
        paData["green-2"] = PHYSICIAN_ASSISTANT_HARDCODED_DATA["green-2"];
      }
      if (PHYSICIAN_ASSISTANT_HARDCODED_DATA["green-3"]) {
        paData["green-3"] = PHYSICIAN_ASSISTANT_HARDCODED_DATA["green-3"];
      }

      setMetaCache(paData);
    } else if (roleId === "aesthetic-nurse") {
      // Use aesthetic-nurse hardcoded data for all pathways
      const aestheticData: Record<string, RoleMeta> = {};

      // Add green pathway data
      if (AESTHETIC_NURSE_HARDCODED_DATA["green-1"]) {
        aestheticData["green-1"] = AESTHETIC_NURSE_HARDCODED_DATA["green-1"];
      }
      if (AESTHETIC_NURSE_HARDCODED_DATA["green-2"]) {
        aestheticData["green-2"] = AESTHETIC_NURSE_HARDCODED_DATA["green-2"];
      }
      if (AESTHETIC_NURSE_HARDCODED_DATA["green-3"]) {
        aestheticData["green-3"] = AESTHETIC_NURSE_HARDCODED_DATA["green-3"];
      }

      // Add blue pathway data
      if (AESTHETIC_NURSE_HARDCODED_DATA["blue-1"]) {
        aestheticData["blue-1"] = AESTHETIC_NURSE_HARDCODED_DATA["blue-1"];
      }

      // Add orange pathway data
      if (AESTHETIC_NURSE_HARDCODED_DATA["orange-1"]) {
        aestheticData["orange-1"] = AESTHETIC_NURSE_HARDCODED_DATA["orange-1"];
      }

      setMetaCache(aestheticData);
    } else if (roleId === "nurse-practitioner") {
      // Use nurse-practitioner hardcoded data for all pathways
      const npData: Record<string, RoleMeta> = {};

      // Add green pathway data
      if (NURSE_PRACTITIONER_HARDCODED_DATA["green-1"]) {
        npData["green-1"] = NURSE_PRACTITIONER_HARDCODED_DATA["green-1"];
      }

      // Add blue pathway data
      if (NURSE_PRACTITIONER_HARDCODED_DATA["blue-1"]) {
        npData["blue-1"] = NURSE_PRACTITIONER_HARDCODED_DATA["blue-1"];
      }
      if (NURSE_PRACTITIONER_HARDCODED_DATA["blue-2"]) {
        npData["blue-2"] = NURSE_PRACTITIONER_HARDCODED_DATA["blue-2"];
      }
      if (NURSE_PRACTITIONER_HARDCODED_DATA["blue-3"]) {
        npData["blue-3"] = NURSE_PRACTITIONER_HARDCODED_DATA["blue-3"];
      }

      // Add orange pathway data
      if (NURSE_PRACTITIONER_HARDCODED_DATA["orange-1"]) {
        npData["orange-1"] = NURSE_PRACTITIONER_HARDCODED_DATA["orange-1"];
      }

      setMetaCache(npData);
    } else if (roleId === "registered-nurse") {
      // Use registered-nurse hardcoded data for all pathways
      const rnData: Record<string, RoleMeta> = {};

      // Add green pathway data
      if (REGISTERED_NURSE_HARDCODED_DATA["green-1"]) {
        rnData["green-1"] = REGISTERED_NURSE_HARDCODED_DATA["green-1"];
      }

      // Add blue pathway data
      if (REGISTERED_NURSE_HARDCODED_DATA["blue-1"]) {
        rnData["blue-1"] = REGISTERED_NURSE_HARDCODED_DATA["blue-1"];
      }

      // Add orange pathway data
      if (REGISTERED_NURSE_HARDCODED_DATA["orange-1"]) {
        rnData["orange-1"] = REGISTERED_NURSE_HARDCODED_DATA["orange-1"];
      }
      if (REGISTERED_NURSE_HARDCODED_DATA["orange-2"]) {
        rnData["orange-2"] = REGISTERED_NURSE_HARDCODED_DATA["orange-2"];
      }
      if (REGISTERED_NURSE_HARDCODED_DATA["orange-3"]) {
        rnData["orange-3"] = REGISTERED_NURSE_HARDCODED_DATA["orange-3"];
      }

      setMetaCache(rnData);
    } else if (roleId === "icu-rn") {
      // Use icu-rn hardcoded data for all pathways
      const icuData: Record<string, RoleMeta> = {};

      // Add green pathway data
      if (ICU_RN_HARDCODED_DATA["green-1"]) {
        icuData["green-1"] = ICU_RN_HARDCODED_DATA["green-1"];
      }

      // Add blue pathway data
      if (ICU_RN_HARDCODED_DATA["blue-1"]) {
        icuData["blue-1"] = ICU_RN_HARDCODED_DATA["blue-1"];
      }
      if (ICU_RN_HARDCODED_DATA["blue-2"]) {
        icuData["blue-2"] = ICU_RN_HARDCODED_DATA["blue-2"];
      }
      if (ICU_RN_HARDCODED_DATA["blue-3"]) {
        icuData["blue-3"] = ICU_RN_HARDCODED_DATA["blue-3"];
      }

      // Add orange pathway data
      if (ICU_RN_HARDCODED_DATA["orange-1"]) {
        icuData["orange-1"] = ICU_RN_HARDCODED_DATA["orange-1"];
      }

      setMetaCache(icuData);
    } else if (roleId === "staff-rn") {
      // Use staff-rn hardcoded data for all pathways
      const staffData: Record<string, RoleMeta> = {};

      // Add green pathway data
      if (STAFF_RN_HARDCODED_DATA["green-1"]) {
        staffData["green-1"] = STAFF_RN_HARDCODED_DATA["green-1"];
      }

      // Add blue pathway data
      if (STAFF_RN_HARDCODED_DATA["blue-1"]) {
        staffData["blue-1"] = STAFF_RN_HARDCODED_DATA["blue-1"];
      }

      // Add orange pathway data
      if (STAFF_RN_HARDCODED_DATA["orange-1"]) {
        staffData["orange-1"] = STAFF_RN_HARDCODED_DATA["orange-1"];
      }
      if (STAFF_RN_HARDCODED_DATA["orange-2"]) {
        staffData["orange-2"] = STAFF_RN_HARDCODED_DATA["orange-2"];
      }
      if (STAFF_RN_HARDCODED_DATA["orange-3"]) {
        staffData["orange-3"] = STAFF_RN_HARDCODED_DATA["orange-3"];
      }

      setMetaCache(staffData);
    } else {
      // Generic defaults for other roles
      setMetaCache({
        [`${visiblePathway}-1`]: {
          salaryAmount: "200",
          matchPercent: 60,
          certificate: "—",
          completedYears: 0,
          totalYears: 3,
        },
        [`${visiblePathway}-2`]: {
          salaryAmount: "230",
          matchPercent: 52,
          certificate: "—",
          completedYears: 0,
          totalYears: 5,
        },
        [`${visiblePathway}-3`]: {
          salaryAmount: "270",
          matchPercent: 48,
          certificate: "—",
          completedYears: 0,
          totalYears: 7,
        },
      });
    }

    setPathsLoaded(true);
  }, [roleId, visiblePathway, startingPathId]);

  const nodeOpacity = (layer: Layer, color: Color) => {
    // Reduce opacity for non-visible pathway buttons
    if (color !== visiblePathway) {
      return 0.8;
    }

    // Existing animation logic
    if (!moving) return 1;
    if (color !== moving.color) return 1;
    const curIdx = LAYER_IDX[layer];
    const movingIdx = LAYER_IDX[moving.layer];
    return curIdx < movingIdx ? 0 : 1;
  };

  const [metaCache, setMetaCache] = useState<Record<string, RoleMeta>>({});

  /** Format years for time-to-role display: < 1 year as "N mo", >= 1 rounded to 1 decimal (e.g. 1.34 → "1.3 yrs"). */
  function formatTimeToRole(years: number, shortForm: boolean): string {
    if (years <= 0 || !Number.isFinite(years)) return "—";
    if (years < 1) {
      let months = Math.round(years * 12);
      if (months === 0) months = 1;
      return `${months} mo`;
    }
    const displayYears = Math.round(years * 10) / 10;
    return shortForm
      ? `${displayYears} ${displayYears === 1 ? "yr" : "yrs"}`
      : `${displayYears} ${displayYears === 1 ? "year" : "years"}`;
  }

  async function fetchRoleMeta(job: Job, expanded: boolean): Promise<RoleMeta> {
    try {
      const res = await getRoleDetails(
        job.jobId, // source_postgres_id
        job.jobId, // expanded_role_id (same as source)
        progressionType,
        expanded,
        undefined, // simulated_role_ids
        undefined, // z_state
        expanded, // dropdown_bool (set to expanded to get dropdown data when expanded)
      );

      if (!res) {
        return {
          salaryAmount: "0",
          matchPercent: 0,
          certificate: "—",
          completedYears: 0,
          totalYears: 0,
        };
      }

      // New API always returns ExpandedRoleData structure
      const data = res as ExpandedRoleDataResponse;

      // Handle empty/zero values from API
      const avgSalary =
        data.avgSalary && data.avgSalary > 0 ? data.avgSalary : 0;
      const salaryK =
        avgSalary > 0 ? Math.round(avgSalary / 1000).toString() : "0";

      const matchPercent =
        data.matchPercentage && data.matchPercentage > 0
          ? data.matchPercentage
          : 0;

      const firstYtt = data.yearsToTransition?.[0];
      const avgYears =
        firstYtt?.avgYears != null && firstYtt.avgYears >= 0
          ? firstYtt.avgYears
          : 0;
      const estimatedYears =
        firstYtt?.estimatedYears != null && firstYtt.estimatedYears >= 0
          ? firstYtt.estimatedYears
          : null;
      const displayYears = estimatedYears ?? avgYears ?? 0;

      // Sanitize string arrays - filter out empty strings and "0"
      const sanitizeStringArray = (
        arr: string[] | null | undefined,
      ): string[] => {
        if (!Array.isArray(arr)) return [];
        return arr.filter((s) => s && s.trim().length > 0 && s !== "0");
      };

      // Sanitize DetailsItem arrays
      const sanitizeDetailsArray = (
        arr: DetailsItem[] | null | undefined,
      ): DetailsItem[] => {
        if (!Array.isArray(arr)) return [];
        return arr.filter(
          (item) => item && item.title && item.title.trim().length > 0,
        );
      };

      const sanitizedDescription = sanitizeStringArray(data.description);
      const sanitizedCertifications = sanitizeDetailsArray(data.certifications);
      const sanitizedEducation = sanitizeDetailsArray(data.education);
      const sanitizedRequirements = sanitizeDetailsArray(data.requirements);
      const sanitizedKeySkills = sanitizeDetailsArray(data.keySkills);

      if (expanded) {
        return {
          salaryAmount: salaryK,
          matchPercent: matchPercent,
          certificate:
            sanitizedCertifications.find((c) => c.value)?.title ?? "—",
          completedYears: 0,
          totalYears: displayYears,
          extras: {
            // Preserve ALL items with their matched status (don't filter)
            certifications: sanitizedCertifications.map((c) => ({
              text: c.title,
              matched: c.value,
            })),
            description: sanitizedDescription.join(" ") || undefined,
            requirements: sanitizedRequirements.map((r) => ({
              text: r.title,
              matched: r.value,
            })),
            education: sanitizedEducation
              .filter((e) => e.value)
              .map((e) => e.title),
            avgTimeToNextRole:
              avgYears > 0 ? formatTimeToRole(avgYears, false) : undefined,
            keySkillsMatch: sanitizedKeySkills.map((s) => ({
              label: s.title,
              matched: s.value,
            })),
          },
        };
      } else {
        // Non-expanded view - return basic info
        return {
          salaryAmount: salaryK,
          matchPercent: matchPercent,
          certificate: "—",
          completedYears: 0,
          totalYears: displayYears,
        };
      }
    } catch (error) {
      console.error("[CareerUnauth] Error fetching role meta:", error);
      return {
        salaryAmount: "0",
        matchPercent: 0,
        certificate: "—",
        completedYears: 0,
        totalYears: 0,
      };
    }
  }

  async function ensureMeta(job: Job, expanded = false): Promise<RoleMeta> {
    const cached = metaCache[job.jobId];
    if (cached && (!expanded || cached.extras)) return cached;

    // Check hardcoded data first for physician-assistant, aesthetic-nurse, nurse-practitioner, registered-nurse, icu-rn, and staff-rn (overrides API)
    if (roleId === "physician-assistant") {
      const hardcodedData = PHYSICIAN_ASSISTANT_HARDCODED_DATA[job.jobId];
      if (hardcodedData) {
        // If we need expanded data and it's not in cache, use hardcoded data
        if (expanded && !cached?.extras && hardcodedData.extras) {
          setMetaCache((m) => ({ ...m, [job.jobId]: hardcodedData }));
          return hardcodedData;
        }
        // If we have basic data but need expanded, return what we have
        if (!expanded || hardcodedData.extras) {
          setMetaCache((m) => ({ ...m, [job.jobId]: hardcodedData }));
          return hardcodedData;
        }
      }
    } else if (roleId === "aesthetic-nurse") {
      const hardcodedData = AESTHETIC_NURSE_HARDCODED_DATA[job.jobId];
      if (hardcodedData) {
        // If we need expanded data and it's not in cache, use hardcoded data
        if (expanded && !cached?.extras && hardcodedData.extras) {
          setMetaCache((m) => ({ ...m, [job.jobId]: hardcodedData }));
          return hardcodedData;
        }
        // If we have basic data but need expanded, return what we have
        if (!expanded || hardcodedData.extras) {
          setMetaCache((m) => ({ ...m, [job.jobId]: hardcodedData }));
          return hardcodedData;
        }
      }
    } else if (roleId === "nurse-practitioner") {
      const hardcodedData = NURSE_PRACTITIONER_HARDCODED_DATA[job.jobId];
      if (hardcodedData) {
        // If we need expanded data and it's not in cache, use hardcoded data
        if (expanded && !cached?.extras && hardcodedData.extras) {
          setMetaCache((m) => ({ ...m, [job.jobId]: hardcodedData }));
          return hardcodedData;
        }
        // If we have basic data but need expanded, return what we have
        if (!expanded || hardcodedData.extras) {
          setMetaCache((m) => ({ ...m, [job.jobId]: hardcodedData }));
          return hardcodedData;
        }
      }
    } else if (roleId === "registered-nurse") {
      const hardcodedData = REGISTERED_NURSE_HARDCODED_DATA[job.jobId];
      if (hardcodedData) {
        // If we need expanded data and it's not in cache, use hardcoded data
        if (expanded && !cached?.extras && hardcodedData.extras) {
          setMetaCache((m) => ({ ...m, [job.jobId]: hardcodedData }));
          return hardcodedData;
        }
        // If we have basic data but need expanded, return what we have
        if (!expanded || hardcodedData.extras) {
          setMetaCache((m) => ({ ...m, [job.jobId]: hardcodedData }));
          return hardcodedData;
        }
      }
    } else if (roleId === "icu-rn") {
      const hardcodedData = ICU_RN_HARDCODED_DATA[job.jobId];
      if (hardcodedData) {
        // If we need expanded data and it's not in cache, use hardcoded data
        if (expanded && !cached?.extras && hardcodedData.extras) {
          setMetaCache((m) => ({ ...m, [job.jobId]: hardcodedData }));
          return hardcodedData;
        }
        // If we have basic data but need expanded, return what we have
        if (!expanded || hardcodedData.extras) {
          setMetaCache((m) => ({ ...m, [job.jobId]: hardcodedData }));
          return hardcodedData;
        }
      }
    } else if (roleId === "staff-rn") {
      const hardcodedData = STAFF_RN_HARDCODED_DATA[job.jobId];
      if (hardcodedData) {
        // If we need expanded data and it's not in cache, use hardcoded data
        if (expanded && !cached?.extras && hardcodedData.extras) {
          setMetaCache((m) => ({ ...m, [job.jobId]: hardcodedData }));
          return hardcodedData;
        }
        // If we have basic data but need expanded, return what we have
        if (!expanded || hardcodedData.extras) {
          setMetaCache((m) => ({ ...m, [job.jobId]: hardcodedData }));
          return hardcodedData;
        }
      }
    }

    // Fall back to API for other roles or if hardcoded data not found
    const meta = await fetchRoleMeta(job, expanded);
    setMetaCache((m) => ({ ...m, [job.jobId]: meta }));
    return meta;
  }

  useEffect(() => {
    const j = nav.current?.lanes[visiblePathway].visible[0];
    if (j && pathsLoaded) {
      ensureMeta(j, false).catch(() => {});
    }
  }, [visiblePathway, nav.current, pathsLoaded]);

  function currentJob(layer: Layer, color: Color): Job | null {
    const lane = nav.current?.lanes[color];
    if (!lane) return null;
    const job = lane.visible[idxForLayer(layer)];
    return job ?? null;
  }

  const openFirst = async (color: Color) => {
    const j = currentJob("first", color);
    if (!j) return; // No job data available
    await ensureMeta(j, false);
    setActiveColor(color);
    const ok = guarded("allowed", () =>
      setActiveCard({ layer: "first", color }),
    );
    if (!ok) closeOverlays();
  };

  const openSecond = async (color: Color) => {
    const j = currentJob("second", color);
    if (!j) return; // No job data available
    await ensureMeta(j, false);
    setActiveCard({ layer: "second", color });
  };

  const openThird = async (color?: Color) => {
    const c = color ?? activeColor ?? visiblePathway;
    const j = currentJob("third", c);
    if (!j) return; // No job data available
    await ensureMeta(j, false);
    setActiveCard({ layer: "third", color: c });
  };

  const firstTitle = (c: Color) =>
    nav.current?.lanes[c].visible[0]?.title ?? "";
  const secondTitle = (c: Color) =>
    nav.current?.lanes[c].visible[1]?.title ?? "";
  const thirdTitle = (c: Color) =>
    nav.current?.lanes[c].visible[2]?.title ?? "";

  // Get the actual pixel size of a ghost node (radius 24 in SVG units)
  const getNodePixelSize = () => {
    const svg = svgRef.current;
    if (!svg) return 48;
    const ctm = svg.getScreenCTM();
    if (!ctm) return 48;
    const scale = ctm.a;
    return 48 * scale;
  };

  const styleCenter = (x: number, y: number, size = 56) => {
    const { left, top } = toClient(x, y);
    // Don't scale the position - SVG transform already handles that
    return {
      position: "absolute" as const,
      left: left - size / 2,
      top: top - size / 2,
      width: size,
      height: size,
      pointerEvents: "auto" as const,
      zIndex: 20,
    };
  };

  // Card positioning - matching auth career-map logic
  const getCardStyle = (layer: Layer, color: Color) => {
    const nodeSize = getNodeSize();
    const nodeRadius = nodeSize / 2;
    const cardWidth = isDesktop ? 400 : 340;
    // Card heights: desktop-small = 195px (always), laptop-small without withFaster = 148px
    const cardHeight = isDesktop ? 195 : 148;

    // First layer all nodes and second layer green node:
    // Card left edge = node right edge + 8px
    // Card bottom edge = node bottom edge
    if (layer === "first" || (layer === "second" && color === "green")) {
      const nodeCenter =
        layer === "first" ? CENTERS.first[color] : CENTERS.second[color];
      const { left: nodeCenterLeft, top: nodeCenterTop } = toClient(
        nodeCenter.x,
        nodeCenter.y,
      );

      // Position card: left edge 8px from node right edge
      const cardLeft = nodeCenterLeft + nodeRadius + 8;
      // Position card: bottom edge aligned with node bottom edge
      const cardTop = nodeCenterTop + nodeRadius - cardHeight;

      return {
        position: "absolute" as const,
        left: cardLeft,
        top: cardTop,
        width: cardWidth,
        pointerEvents: "auto" as const,
        zIndex: 50,
      };
    }

    // Second layer blue and orange nodes:
    // Card left edge = node left edge (aligned)
    // Card top edge = node bottom edge + 8px
    if (layer === "second" && (color === "blue" || color === "orange")) {
      const nodeCenter = CENTERS.second[color];
      const { left: nodeCenterLeft, top: nodeCenterTop } = toClient(
        nodeCenter.x,
        nodeCenter.y,
      );

      // Position card: left edge aligned with node left edge
      const cardLeft = nodeCenterLeft - nodeRadius;
      // Position card: top edge 8px below node bottom edge
      const cardTop = nodeCenterTop + nodeRadius + 8;

      return {
        position: "absolute" as const,
        left: cardLeft,
        top: cardTop,
        width: cardWidth,
        pointerEvents: "auto" as const,
        zIndex: 50,
      };
    }

    // Third layer node:
    // Card left edge = node left edge (aligned)
    // Card bottom edge = node top edge - 8px
    if (layer === "third") {
      const nodeCenter = CENTERS.third.final;
      const { left: nodeCenterLeft, top: nodeCenterTop } = toClient(
        nodeCenter.x,
        nodeCenter.y,
      );

      // Position card: left edge aligned with node left edge
      const cardLeft = nodeCenterLeft - nodeRadius;
      // Position card: bottom edge 8px above node top edge
      const cardTop = nodeCenterTop - nodeRadius - 8 - cardHeight;

      return {
        position: "absolute" as const,
        left: cardLeft,
        top: cardTop,
        width: cardWidth,
        pointerEvents: "auto" as const,
        zIndex: 50,
      };
    }

    // Fallback
    return {
      position: "absolute" as const,
      left: 0,
      top: 0,
      width: cardWidth,
      pointerEvents: "auto" as const,
      zIndex: 50,
    };
  };

  function NodeButtonOverlay({ layer, color }: { layer: Layer; color: Color }) {
    const center =
      layer === "first"
        ? CENTERS.first[color]
        : layer === "second"
          ? CENTERS.second[color]
          : { x: CENTERS.third.final.x, y: CENTERS.third.final.y };

    const isMovingThis =
      !!moving && moving.color === color && moving.layer === layer;

    if (moving && moving.color === color && !isMovingThis) return null;

    const pos = isMovingThis ? moving.pos : center;
    const chosen = activeCard?.layer === layer && activeCard.color === color;
    const variant = chosen ? BRAND[color].btn.solid : BRAND[color].btn.normal;

    const nodeSize = getNodeSize();

    const baseStyle = styleCenter(pos.x, pos.y, nodeSize);

    return (
      <div style={baseStyle}>
        <div
          className="flex items-center justify-center"
          style={{
            width: "100%",
            height: "100%",
            opacity: nodeOpacity(layer, color),
            transition: "opacity 200ms ease",
          }}
        >
          <Button
            variant={isMovingThis ? BRAND[color].btn.solid : variant}
            style={{
              width: `${nodeSize}px`,
              height: `${nodeSize}px`,
              minWidth: `${nodeSize}px`,
              minHeight: `${nodeSize}px`,
              maxWidth: `${nodeSize}px`,
              maxHeight: `${nodeSize}px`,
            }}
            className="rounded-full"
            onClick={(e: React.MouseEvent) => {
              e.stopPropagation();
              if (isMovingThis) return;
              if (layer === "first") openFirst(color);
              if (layer === "second") openSecond(color);
              if (layer === "third") openThird(color);
            }}
          />
        </div>
      </div>
    );
  }

  const RoleCardOverlay = ({
    layer,
    color,
  }: {
    layer: Layer;
    color: Color;
  }) => {
    if (moving) return null;
    const j = currentJob(layer, color);
    if (!j) return null; // No job data available
    const m = metaCache[j.jobId];
    const data: RoleData = {
      roleTitle: j.title || "Unknown Role",
      salaryAmount: m?.salaryAmount ?? "0",
      matchPercent: m?.matchPercent ?? 0,
      certificate: m?.certificate ?? "—",
      completedYears: m?.completedYears ?? 0,
      totalYears: m?.totalYears ?? 0,
      color,
      certifications: m?.extras?.certifications,
      description: m?.extras?.description,
      requirements: m?.extras?.requirements,
      education: m?.extras?.education,
      avgTimeToNextRole: m?.extras?.avgTimeToNextRole,
    };

    // Map color to colorBar
    const colorBarMap: Record<Color, "green" | "blue" | "yellow"> = {
      green: "green",
      blue: "blue",
      orange: "yellow",
    };

    const variant = isDesktop ? "desktop-small" : "laptop-small";

    return (
      <div
        key={`${layer}-${color}`}
        style={getCardStyle(layer, color)}
        onClick={(e) => e.stopPropagation()}
      >
        <RoleCard
          variant={variant}
          roleTitle={data.roleTitle}
          salary={data.salaryAmount}
          matchPercent={data.matchPercent}
          timeToRole={
            data.totalYears != null && data.totalYears > 0
              ? formatTimeToRole(data.totalYears, false)
              : "—"
          }
          certificate={data.certificate}
          colorBar={colorBarMap[color]}
          blurSensitiveData={true}
          timeToRoleTagGray={true}
          onCompare={() => {
            const ok = guarded("gated", () => {});
            if (!ok) closeOverlays();
          }}
          onSeeDetails={async () => {
            await ensureMeta(j, true);
            const updatedMeta = metaCache[j.jobId];
            const updatedData: RoleData = {
              roleTitle: j.title || "Unknown Role",
              salaryAmount: updatedMeta?.salaryAmount ?? "0",
              matchPercent: updatedMeta?.matchPercent ?? 0,
              certificate: updatedMeta?.certificate ?? "—",
              completedYears: updatedMeta?.completedYears ?? 0,
              totalYears: updatedMeta?.totalYears ?? 0,
              color,
              certifications: updatedMeta?.extras?.certifications,
              description: updatedMeta?.extras?.description,
              requirements: updatedMeta?.extras?.requirements,
              education: updatedMeta?.extras?.education,
              avgTimeToNextRole: updatedMeta?.extras?.avgTimeToNextRole,
            };
            const ok = guarded("allowed", () =>
              setExpanded({ data: updatedData, layer }),
            );
            if (!ok) closeOverlays();
          }}
          onExplore={() => {
            const ok = guarded("gated", () => {});
            if (!ok) closeOverlays();
          }}
        />
      </div>
    );
  };

  const expandedRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!expandedRef.current) return;
    const el = expandedRef.current;

    const sidebarMiniCards = el.querySelectorAll(
      "aside .bg-white.rounded-lg.shadow-sm.border.border-gray-200.p-3",
    );
    sidebarMiniCards.forEach((node, idx) => {
      const card = node as HTMLElement;
      card.setAttribute("data-pivot-card", "");
      card.style.cursor = "pointer";
      if (idx === 0) card.setAttribute("data-compare-current-role-card", "");
    });

    function handleClick(e: MouseEvent) {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      const selectors = [
        "[data-pivot-card]",
        "[data-compare-current-role-card]",
        "[data-compare-card]",
        ".compare-card",
        "[data-compare]",
        ".btn-compare",
        "[data-job-match]",
        ".job-match",
      ];

      const hit = target.closest<HTMLElement>(selectors.join(","));
      if (hit) {
        e.stopPropagation();
        const ok = guarded("gated", () => {});
        if (!ok) closeOverlays();
      }
    }

    el.addEventListener("click", handleClick);
    return () => el.removeEventListener("click", handleClick);
  }, [expanded, guarded]);

  const isExpandedOpen = Boolean(expanded && !moving);

  React.useEffect(() => {
    if (!isExpandedOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isExpandedOpen]);

  React.useEffect(() => {
    if (!isExpandedOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setExpanded(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isExpandedOpen, setExpanded]);

  React.useEffect(() => {
    if (!isExpandedOpen || !expandedRef.current) return;

    const container = expandedRef.current;
    const sel = [
      "a[href]",
      "button:not([disabled])",
      "textarea:not([disabled])",
      "input:not([disabled])",
      "select:not([disabled])",
      '[tabindex]:not([tabindex="-1"])',
    ].join(",");
    const nodes = Array.from(container.querySelectorAll<HTMLElement>(sel));
    const first = nodes[0];
    const last = nodes[nodes.length - 1];

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Tab" || nodes.length === 0) return;
      const active = document.activeElement as HTMLElement | null;
      if (e.shiftKey && active === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first?.focus();
      }
    };

    container.addEventListener("keydown", onKeyDown as EventListener);
    first?.focus();
    return () =>
      container.removeEventListener("keydown", onKeyDown as EventListener);
  }, [isExpandedOpen]);

  const exploreBox = useMemo(() => {
    const currentSnap = nav.current;
    const boxTitle = currentSnap?.exploredTitle ?? null;
    const boxColor = (currentSnap?.activeColor as Color | null) ?? null;
    if (!(nav.index > 0 && boxTitle && boxColor && !animating)) return null;
    const { left, top } = toClient(YOU.x - 72, YOU.y + 70);
    return (
      <div
        className="pointer-events-none absolute z-[60]"
        style={{
          left,
          top,
          width: 150,
          height: 84,
        }}
      >
        <div
          className="flex h-full w-full items-center justify-center rounded-2xl border-[3px] text-center bg-background-default text-primary font-body"
          style={{
            borderColor: BRAND[boxColor].stroke,
            boxShadow:
              "0 8px 24px color-mix(in srgb, var(--color-text-primary) 6%, transparent)",
          }}
        >
          <div className="px-6 leading-tight">
            <div className="mb-1 text-sm font-semibold">Explore role:</div>
            <div className="text-sm font-bold">{boxTitle}</div>
          </div>
        </div>
      </div>
    );
  }, [nav, animating, toClient]);

  return (
    <div className="relative w-full h-full">
      {/* Career Map Section */}
      <div className="w-full h-full flex items-center justify-center overflow-hidden">
        <div className="relative w-full" ref={wrapperRef}>
          {/* SVG base — matching auth career-map styling */}
          <svg
            ref={svgRef}
            width="100%"
            height="100%"
            viewBox="50 -75 1000 750"
            className="max-w-none min-h-[700px] h-[70vh]"
            style={{ transform: "translateX(-6%)" }}
            onClick={() => {
              setExpanded(null);
              setActiveCard(null);
            }}
          >
            <defs>
              <filter
                id="path-glow"
                x="-200%"
                y="-200%"
                width="500%"
                height="500%"
                filterUnits="userSpaceOnUse"
              >
                <feGaussianBlur stdDeviation="3" result="blur" />
              </filter>
            </defs>

            {/* Non-visible pathway lines - only show first layer segment */}
            {(["green", "blue", "orange"] as Color[])
              .filter((c) => c !== visiblePathway)
              .map((c) => (
                <g key={`net-${c}`} pointerEvents="none">
                  <path
                    d={LEGS[c].first}
                    stroke="var(--color-neutral-400)"
                    strokeOpacity="0.25"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                    fill="none"
                    vectorEffect="non-scaling-stroke"
                  />
                  {/* Include first bridge to connect to first layer node */}
                  <path
                    d={LEGS[c].bridges[0]}
                    stroke="var(--color-neutral-400)"
                    strokeOpacity="0.25"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                    fill="none"
                    vectorEffect="non-scaling-stroke"
                  />
                </g>
              ))}

            {/* Non-active pathway nodes (rendered first, below the active line) */}
            {(["green", "blue", "orange"] as Color[])
              .filter((c) => c !== visiblePathway)
              .map((c) => (
                <g key={`first-${c}`}>
                  <circle
                    cx={CENTERS.first[c].x}
                    cy={CENTERS.first[c].y}
                    r={getSvgNodeRadius()}
                    stroke={BRAND[c].stroke}
                    strokeOpacity="0"
                    strokeWidth="3"
                    fill="var(--color-background-subtle)"
                    opacity={0}
                    vectorEffect="non-scaling-stroke"
                  />
                </g>
              ))}

            {/* Second and third layer nodes for non-visible pathways are hidden */}

            {/* Active pathway line (rendered above non-active nodes) */}
            <g pointerEvents="none">
              <path
                d={overlayPath(visiblePathway, "third")}
                stroke={BRAND[visiblePathway].stroke}
                strokeWidth={10}
                strokeLinecap="round"
                fill="none"
                filter="url(#path-glow)"
                opacity="0.45"
                vectorEffect="non-scaling-stroke"
              />
              <path
                d={overlayPath(visiblePathway, "third")}
                stroke={BRAND[visiblePathway].stroke}
                strokeWidth={3.2}
                strokeLinecap="round"
                fill="none"
                opacity="0.9"
                vectorEffect="non-scaling-stroke"
              />
            </g>

            {/* Active pathway nodes (rendered above the active line) */}
            <g key={`first-${visiblePathway}`}>
              <circle
                cx={CENTERS.first[visiblePathway].x}
                cy={CENTERS.first[visiblePathway].y}
                r={getSvgNodeRadius()}
                stroke={BRAND[visiblePathway].stroke}
                strokeOpacity="0"
                strokeWidth="3"
                fill="var(--color-background-default)"
                fillOpacity={1}
                opacity={1}
                vectorEffect="non-scaling-stroke"
              />
            </g>

            <g key={`second-${visiblePathway}`}>
              <Ghost
                layer="second"
                color={visiblePathway}
                animating={animating}
                moving={moving}
                activeColor={activeColor}
                radius={getSvgNodeRadius()}
                visiblePathway={visiblePathway}
              />
            </g>

            <g key={`third-${visiblePathway}`}>
              <Ghost
                layer="third"
                color={visiblePathway}
                animating={animating}
                moving={moving}
                activeColor={activeColor}
                radius={getSvgNodeRadius()}
                visiblePathway={visiblePathway}
              />
            </g>

            {/* You avatar with profile image */}
            <g>
              <defs>
                <filter
                  id="you-avatar-shadow"
                  x="-50%"
                  y="-50%"
                  width="200%"
                  height="200%"
                >
                  <feDropShadow
                    dx="0"
                    dy="4"
                    stdDeviation="8"
                    floodColor="var(--color-text-primary)"
                    floodOpacity="0.15"
                  />
                </filter>
              </defs>
              <image
                href={`/Profile_${visiblePathway.charAt(0).toUpperCase() + visiblePathway.slice(1)}.svg`}
                x={YOU.x - YOU_RADIUS}
                y={YOU.y - YOU_RADIUS}
                width={YOU_RADIUS * 2}
                height={YOU_RADIUS * 2}
                filter="url(#you-avatar-shadow)"
                preserveAspectRatio="xMidYMid meet"
              />
            </g>

            {/* Third layer text moved to HTML overlays */}
          </svg>

          {/* ---------- HTML text overlays (pixel-accurate, matching auth) ---------- */}

          {/* Name label above YOU */}
          {(() => {
            const youRadius = getYouSvgRadius();
            const { left, top } = toClient(YOU.x, YOU.y - youRadius - 12);
            return (
              <div
                style={{
                  position: "absolute",
                  left: left - 60,
                  top: top - 45,
                  width: 120,
                  height: 45,
                }}
              >
                <div className="flex flex-col justify-end w-full h-full text-text-primary text-center text-sm leading-normal font-body font-semibold">
                  You
                </div>
              </div>
            );
          })()}

          {/* Current Role label below YOU */}
          {(() => {
            const youRadius = getYouSvgRadius();
            const { left, top } = toClient(YOU.x, YOU.y + youRadius + 12);
            return (
              <div
                style={{
                  position: "absolute",
                  left: left - 60,
                  top: top,
                  width: 120,
                  height: 45,
                }}
              >
                <div className="flex flex-col justify-start w-full h-full text-text-primary text-center text-sm leading-normal font-body font-bold tracking-tight">
                  {roleCareerPath.currentRole}
                </div>
              </div>
            );
          })()}

          {/* First layer labels for all colors */}
          {(["green", "blue", "orange"] as Color[]).map((color) => {
            const nodeRadius = getSvgNodeRadius();
            const center = CENTERS.first[color];
            const { left, top } = toClient(center.x, center.y + nodeRadius + 8);
            // Get label from roleCareerPath based on color
            const nodeLabels =
              color === "green"
                ? roleCareerPath.greenNodes
                : color === "blue"
                  ? roleCareerPath.blueNodes
                  : roleCareerPath.orangeNodes;
            return (
              <div
                key={`first-label-${color}`}
                style={{
                  position: "absolute",
                  left: left - 60,
                  top: top,
                  width: 120,
                  height: 45,
                }}
              >
                <div
                  className={`w-full h-full text-center text-sm leading-normal flex items-start justify-center font-body tracking-tight break-words ${color === visiblePathway ? "text-text-primary font-bold" : "text-text-tertiary font-medium"} ${color === visiblePathway ? "opacity-100" : "opacity-80"}`}
                >
                  {nodeLabels[0]}
                </div>
              </div>
            );
          })}

          {/* Second layer label */}
          {(() => {
            const nodeRadius = getSvgNodeRadius();
            const center = CENTERS.second[visiblePathway];
            const isTextAbove =
              visiblePathway === "blue" || visiblePathway === "orange";
            const { left, top } = toClient(
              center.x,
              isTextAbove
                ? center.y - nodeRadius - 8
                : center.y + nodeRadius + 8,
            );
            // Get label from roleCareerPath based on visible pathway color
            const nodeLabels =
              visiblePathway === "green"
                ? roleCareerPath.greenNodes
                : visiblePathway === "blue"
                  ? roleCareerPath.blueNodes
                  : roleCareerPath.orangeNodes;
            return (
              <div
                style={{
                  position: "absolute",
                  left: left - 60,
                  top: isTextAbove ? top - 45 : top,
                  width: 120,
                  height: 45,
                }}
              >
                <div
                  className={`w-full h-full text-text-primary text-center text-sm leading-normal flex font-body font-bold tracking-tight break-words ${isTextAbove ? "items-end" : "items-start"} justify-center`}
                >
                  {nodeLabels[1]}
                </div>
              </div>
            );
          })()}

          {/* Third layer label */}
          {(() => {
            const nodeRadius = getSvgNodeRadius();
            const center = CENTERS.third.final;
            const { left, top } = toClient(center.x + nodeRadius + 8, center.y);
            // Get label from roleCareerPath based on visible pathway color
            const nodeLabels =
              visiblePathway === "green"
                ? roleCareerPath.greenNodes
                : visiblePathway === "blue"
                  ? roleCareerPath.blueNodes
                  : roleCareerPath.orangeNodes;
            return (
              <div
                style={{
                  position: "absolute",
                  left: left,
                  top: top - 22.5,
                  width: 120,
                  height: 45,
                }}
              >
                <div className="flex items-center w-full h-full text-text-primary text-left text-sm leading-normal font-body font-bold tracking-tight break-words">
                  {nodeLabels[2]}
                </div>
              </div>
            );
          })()}

          {/* All button overlays - first layer for all colors */}
          {(["green", "blue", "orange"] as Color[]).map((color) => (
            <NodeButtonOverlay
              key={`btn-first-${color}`}
              layer="first"
              color={color}
            />
          ))}
          {/* Second and third layer only for visible pathway */}
          <NodeButtonOverlay
            key={`btn-second-${visiblePathway}`}
            layer="second"
            color={visiblePathway}
          />
          <NodeButtonOverlay layer="third" color={visiblePathway} />

          {exploreBox}

          {activeCard && !moving && (
            <RoleCardOverlay
              layer={activeCard.layer}
              color={activeCard.color}
            />
          )}
        </div>
      </div>

      {/* Prompt Flow Section - Normal placement at bottom */}
      <div
        style={{
          position: "fixed",
          bottom: "36px",
          left: "0",
          right: "0",
          display: "flex",
          justifyContent: "center",
          zIndex: expanded ? 1200 : 30,
          pointerEvents: "none",
        }}
      >
        <div style={{ pointerEvents: "auto" }}>
          <PromptFlow size="compact" />
        </div>
      </div>

      {/* Expanded modal with prompt bar */}
      {expanded && !moving && (
        <div className="fixed inset-0 z-[1100]" role="dialog" aria-modal="true">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setExpanded(null)}
            aria-hidden
          />

          <div
            className="pointer-events-none absolute inset-x-0 flex justify-center"
            style={{
              top: (() => {
                // Use smaller variant if height < 1024px, regardless of width
                const useSmallVariant = isSmallHeight;
                // Use actual calculated height from RoleCard, fallback to ideal heights
                const actualCardHeight =
                  cardHeight ?? (useSmallVariant ? 648 : isDesktop ? 792 : 648);
                // Prompt bar heights - use smaller if height < 1024px
                const promptBarHeight = useSmallVariant
                  ? 144
                  : window.innerWidth >= 1475
                    ? 172
                    : 144;
                const promptBarBottom = 36; // bottom spacing
                const cardTopSpacing = 36; // top spacing
                const gap = 36; // gap between card and prompt bar

                // Determine if we should center the card
                // Center ONLY if: viewport > 1080px (desktop) OR > 900px (laptop) AND card is at max height
                const viewportThreshold = isDesktop ? 1080 : 900;
                const maxCardHeight = isDesktop ? 792 : 648;
                const shouldCenter =
                  viewportHeight > viewportThreshold &&
                  actualCardHeight === maxCardHeight;

                if (shouldCenter) {
                  // Center between top of viewport and top of prompt bar
                  return (
                    (viewportHeight -
                      actualCardHeight -
                      promptBarHeight -
                      gap -
                      promptBarBottom) /
                    2
                  );
                } else {
                  // Use fixed 36px spacing
                  return cardTopSpacing;
                }
              })(),
            }}
          >
            <div
              ref={expandedRef}
              className="pointer-events-auto outline-none"
              onClick={(e) => e.stopPropagation()}
            >
              {(() => {
                // Map color to colorBar
                const colorBarMap: Record<Color, "green" | "blue" | "yellow"> =
                  {
                    green: "green",
                    blue: "blue",
                    orange: "yellow",
                  };

                // Map requirements/certifications - they're already in {text, matched}[] format
                // For education (string[]), convert to {text, matched}[]
                const mapToMatchedArray = (
                  arr:
                    | string[]
                    | { text: string; matched: boolean }[]
                    | undefined,
                ): { text: string; matched: boolean }[] => {
                  if (!arr) return [];
                  if (arr.length === 0) return [];
                  // Check if it's already in the correct format
                  if (typeof arr[0] === "object" && "text" in arr[0]) {
                    return arr as { text: string; matched: boolean }[];
                  }
                  // Convert string[] to {text, matched}[]
                  return (arr as string[]).map((item) => ({
                    text: item,
                    matched: true,
                  }));
                };

                // Use smaller variant if height < 1024px, regardless of width
                const expandedVariant = isSmallHeight
                  ? "laptop-expanded"
                  : isDesktop
                    ? "desktop-expanded"
                    : "laptop-expanded";

                // Get compare roles data based on expanded role's jobId
                const expandedJob = currentJob(
                  expanded.layer,
                  expanded.data.color,
                );
                const expandedJobId = expandedJob?.jobId ?? "";

                // Get compare roles data based on roleId
                let compareRolesData:
                  | {
                      currentRole: { title: string; salary: string };
                      compareRoles: Array<{
                        title: string;
                        salary: string;
                        timeToRole: string;
                        color: "green" | "yellow" | "blue";
                      }>;
                    }
                  | undefined = undefined;

                if (roleId === "physician-assistant") {
                  const compareRoles =
                    PHYSICIAN_ASSISTANT_COMPARE_ROLES[expandedJobId];
                  if (compareRoles) {
                    compareRolesData = {
                      currentRole: PHYSICIAN_ASSISTANT_CURRENT_ROLE,
                      compareRoles,
                    };
                  }
                } else if (roleId === "aesthetic-nurse") {
                  const compareRoles =
                    AESTHETIC_NURSE_COMPARE_ROLES[expandedJobId];
                  if (compareRoles) {
                    compareRolesData = {
                      currentRole: AESTHETIC_NURSE_CURRENT_ROLE,
                      compareRoles,
                    };
                  }
                } else if (roleId === "nurse-practitioner") {
                  const compareRoles =
                    NURSE_PRACTITIONER_COMPARE_ROLES[expandedJobId];
                  if (compareRoles) {
                    compareRolesData = {
                      currentRole: NURSE_PRACTITIONER_CURRENT_ROLE,
                      compareRoles,
                    };
                  }
                } else if (roleId === "registered-nurse") {
                  const compareRoles =
                    REGISTERED_NURSE_COMPARE_ROLES[expandedJobId];
                  if (compareRoles) {
                    compareRolesData = {
                      currentRole: REGISTERED_NURSE_CURRENT_ROLE,
                      compareRoles,
                    };
                  }
                } else if (roleId === "icu-rn") {
                  const compareRoles = ICU_RN_COMPARE_ROLES[expandedJobId];
                  if (compareRoles) {
                    compareRolesData = {
                      currentRole: ICU_RN_CURRENT_ROLE,
                      compareRoles,
                    };
                  }
                } else if (roleId === "staff-rn") {
                  const compareRoles = STAFF_RN_COMPARE_ROLES[expandedJobId];
                  if (compareRoles) {
                    compareRolesData = {
                      currentRole: STAFF_RN_CURRENT_ROLE,
                      compareRoles,
                    };
                  }
                }

                return (
                  <RoleCard
                    variant={expandedVariant}
                    roleTitle={expanded.data.roleTitle}
                    salary={expanded.data.salaryAmount}
                    matchPercent={expanded.data.matchPercent}
                    timeToRole={
                      expanded.data.totalYears != null &&
                      expanded.data.totalYears > 0
                        ? formatTimeToRole(expanded.data.totalYears, false)
                        : "—"
                    }
                    certificate={expanded.data.certificate}
                    colorBar={colorBarMap[expanded.data.color]}
                    blurSensitiveData={true}
                    timeToRoleTagGray={true}
                    description={expanded.data.description}
                    requirements={expanded.data.requirements ?? []}
                    education={mapToMatchedArray(expanded.data.education)}
                    certifications={expanded.data.certifications ?? []}
                    keySkills={
                      metaCache[expandedJobId]?.extras?.keySkillsMatch ?? []
                    }
                    avgTimeToRole={expanded.data.avgTimeToNextRole}
                    careerProgression={[
                      {
                        roleTitle: nav.current?.youTitle ?? "Current Role",
                        isCurrent: true,
                        timeToNext:
                          expanded.data.totalYears != null &&
                          expanded.data.totalYears > 0
                            ? formatTimeToRole(expanded.data.totalYears, true)
                            : undefined,
                      },
                      {
                        roleTitle: expanded.data.roleTitle,
                        isCompleted: false,
                      },
                    ]}
                    currentRole={compareRolesData?.currentRole}
                    compareRoles={compareRolesData?.compareRoles}
                    onHeightCalculated={setCardHeight}
                    onCompare={() => {
                      const ok = guarded("gated", () => {});
                      if (!ok) setExpanded(null);
                    }}
                    onExplore={() => {
                      const ok = guarded("gated", () => {});
                      if (!ok) setExpanded(null);
                    }}
                    onSeeDetails={() => {
                      const ok = guarded("gated", () => {});
                      if (!ok) setExpanded(null);
                    }}
                  />
                );
              })()}
            </div>
          </div>

          {/* Prompt bar below expanded card */}
          <div
            style={{
              position: "fixed",
              bottom: "36px",
              left: "0",
              right: "0",
              display: "flex",
              justifyContent: "center",
              zIndex: expanded ? 1200 : 30,
              pointerEvents: "none",
            }}
          >
            <div style={{ pointerEvents: "auto" }}>
              <PromptFlow size="compact" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
