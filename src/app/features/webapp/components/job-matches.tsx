"use client";

import * as React from "react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { JobCard } from "@components/ui/job-cards";
import { Icon } from "@components/ui/Icon";
import { cn } from "@lib/utils";
import type { JSX } from "react";
import ActivatePathway from "./activate";
import { videoResumeHubPath } from "../onboarding/config/talent-onboarding-mode";
import { useLaptopDesktop } from "@app/lib/hooks/useResponsive";
import { useCustomScrollbar } from "../hooks/useCustomScrollbar";
import {
  fetchJobMatches,
  fetchJobDetails,
  saveJob,
  applyJob,
  type JobCard as ApiJobCard,
  type JobDetail as ApiJobDetail,
  type DetailsItem,
} from "../../../lib/api/endpoints/jobMatches";

type RoleColor = "green" | "blue" | "orange";
type BannerTone = "purple" | "green" | "blue" | "yellow";

type Job = {
  id: string;
  order: number;
  roleColor?: RoleColor;

  jobTitle: string;
  company: string;
  companyLogoUrl?: string;
  applicants: string;
  matchPercentage: number;
  location: string;
  shift: string;
  shiftPermanence?: string;
  startDate: string;
  salary: string;
  postedTime: string;
  isBestMatch?: boolean;

  bannerLabel?: string;
  bannerTone?: BannerTone;

  roleTitle: string;
  salaryAmount: string;
  matchPercent: number;
  certificate?: string;
  completedYears: number;
  totalYears: number;
  certifications?: { text: string; matched: boolean }[];
  description?: string;
  requirements?: { text: string; matched: boolean }[];
  education?: { text: string; matched: boolean }[];
  avgTimeToNextRole?: string;
  keySkillsMatch?: { label: string; matched: boolean }[];
  licenses?: { text: string; matched: boolean }[];
  matchLabels?: string[];
  preferenceMatch?: { matched: number; total: number };
  skillsMatch?: { matched: number; total: number };
  requirementsMet?: { matched: number; total: number };
  employmentType?: string;
  weekends?: string;
  distance?: string;
  compensation?: string;
  matchedPreferences?: string[];
};

/* Lock/unlock page scroll (vertical) */
function usePageYScrollLocked(locked: boolean) {
  useEffect(() => {
    const prev = document.documentElement.style.overflowY;
    if (locked) document.documentElement.style.overflowY = "hidden";
    return () => {
      document.documentElement.style.overflowY = prev;
    };
  }, [locked]);
}

/* Only used when expanded */
function useScrollLock(locked: boolean) {
  useEffect(() => {
    const prev = document.body.style.overflow;
    if (locked) document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [locked]);
}

/* ---------------- Seed 8; clone to 24 (trimmed copy) ---------------- */
/* DEPRECATED: Now using API data. Keeping for reference only.
const BASE_8: Readonly<Job[]> = [
  {
    id: "1",
    order: 1,
    roleColor: "orange",
    bannerLabel: "Best Match",
    bannerTone: "purple",
    jobTitle: "Critical Care RN",
    company: "Stanford Health Care",
    applicants: "35 Applicants",
    matchPercentage: 80,
    location: "Burgess Pediatrics - Menlo Park, CA",
    shift: "Day Shift (3 x 12)",
    startDate: "July 15th, 2025",
    salary: "$160k/yr",
    postedTime: "Posted 1 hour ago",
    isBestMatch: true,
    roleTitle: "Critical Care RN",
    salaryAmount: "160",
    matchPercent: 80,
    completedYears: 3,
    totalYears: 5,
    certifications: ["ACLS", "BLS", "PALS"],
    description:
      "Provide advanced nursing care in ICU settings. Work with critically ill patients and collaborate with multidisciplinary teams.",
    requirements: [
      "CA RN license active at time of application",
      "2+ years ICU experience",
      "ACLS certification required",
      "BLS certification required",
    ],
    education: ["BSN (required)", "MSN (preferred)"],
    matchLabels: ["Salary Match", "Location Match", "Day Shift Match"],
    keySkillsMatch: [
      { label: "Ventilator Management", matched: true },
      { label: "CRRT Hours > 100", matched: true },
      { label: "IABP Familiarity", matched: false },
    ],
  },
  {
    id: "2",
    order: 2,
    roleColor: "orange",
    bannerLabel: "Best Match",
    bannerTone: "purple",
    jobTitle: "Pediatric Registered Nurse",
    company: "Stanford Health Care",
    applicants: "35 Applicants",
    matchPercentage: 80,
    location: "Burgess Pediatrics - Menlo Park, CA",
    shift: "Day Shift (3 x 12)",
    startDate: "July 15th, 2025",
    salary: "$165k/yr",
    postedTime: "Posted 1 hour ago",
    isBestMatch: true,
    roleTitle: "Pediatric Registered Nurse",
    salaryAmount: "165",
    matchPercent: 80,
    completedYears: 2,
    totalYears: 4,
    certifications: ["PALS", "BLS"],
    description:
      "Provide family-centered care to pediatric populations in an outpatient setting.",
    requirements: [
      "CA RN License",
      "1+ year pediatric experience",
      "PALS certification",
    ],
    education: ["BSN required"],
    matchLabels: ["Salary Match", "Location Match", "Day Shift Match"],
    keySkillsMatch: [
      { label: "Family Education", matched: true },
      { label: "Peds Dosage Calc", matched: true },
      { label: "Oncology Chemo Cert", matched: false },
    ],
  },
  {
    id: "3",
    order: 3,
    roleColor: "green",
    bannerLabel: "Great Match",
    bannerTone: "green",
    jobTitle: "Healthcare Program Manager – Maternal & Child Health",
    company: "Stanford Health Care",
    applicants: "35 Applicants",
    matchPercentage: 80,
    location: "Burgess Pediatrics - Menlo Park, CA",
    shift: "Day Shift (3 x 12)",
    startDate: "July 15th, 2025",
    salary: "$140k/yr",
    postedTime: "Posted 1 hour ago",
    roleTitle: "Healthcare Program Manager",
    salaryAmount: "140",
    matchPercent: 80,
    completedYears: 1,
    totalYears: 3,
    certifications: ["PMP (preferred)"],
    description:
      "Lead cross-functional programs and drive quality outcomes in maternal and child health initiatives.",
    requirements: [
      "3+ years healthcare project management",
      "Experience with EMR systems",
      "Strong stakeholder management skills",
    ],
    education: ["BS/BA required", "MPH or MHA preferred"],
    matchLabels: ["Salary Match", "Location Match", "Day Shift Match"],
    keySkillsMatch: [
      { label: "Program Ops", matched: true },
      { label: "Data Dashboards", matched: false },
      { label: "EMR Governance", matched: false },
    ],
  },
  {
    id: "4",
    order: 4,
    roleColor: "blue",
    bannerLabel: "Strong Match",
    bannerTone: "blue",
    jobTitle: "Travel Charge Nurse (RN)",
    company: "Stanford Health Care",
    applicants: "35 Applicants",
    matchPercentage: 80,
    location: "Burgess Pediatrics - Menlo Park, CA",
    shift: "Day Shift (3 x 12)",
    startDate: "July 15th, 2025",
    salary: "$150k/yr",
    postedTime: "Posted 1 hour ago",
    roleTitle: "Travel Charge Nurse",
    salaryAmount: "150",
    matchPercent: 80,
    completedYears: 4,
    totalYears: 5,
    certifications: ["BLS", "ACLS"],
    description:
      "Oversee unit operations on travel assignments across multiple facilities.",
    requirements: [
      "Charge nurse experience required",
      "Multi-state licensure preferred",
      "Travel flexibility",
    ],
    education: ["BSN required"],
    matchLabels: ["Salary Match", "Location Match"],
    keySkillsMatch: [
      { label: "Charge Leadership", matched: true },
      { label: "Float Adaptability", matched: true },
      { label: "Epic Superuser", matched: false },
    ],
  },
  {
    id: "5",
    order: 5,
    roleColor: "green",
    bannerLabel: "Match",
    bannerTone: "green",
    jobTitle: "Pediatric Oncology Charge Nurse",
    company: "Stanford Health Care",
    applicants: "35 Applicants",
    matchPercentage: 80,
    location: "Burgess Pediatrics - Menlo Park, CA",
    shift: "Day Shift (3 x 12)",
    startDate: "July 15th, 2025",
    salary: "$145k/yr",
    postedTime: "Posted 1 hour ago",
    roleTitle: "Pediatric Oncology Charge Nurse",
    salaryAmount: "145",
    matchPercent: 80,
    completedYears: 2,
    totalYears: 5,
    certifications: ["ONS"],
    description:
      "Ensure chemotherapy safety protocols and coordinate shift operations in pediatric oncology.",
    requirements: [
      "Chemo/Bio certification required",
      "2+ years pediatric oncology experience",
    ],
    education: ["BSN required"],
    matchLabels: ["Day Shift Match"],
    keySkillsMatch: [
      { label: "Chemo Safety", matched: true },
      { label: "Central Line Mgmt", matched: true },
      { label: "Clinical Research", matched: false },
    ],
  },
  {
    id: "6",
    order: 6,
    roleColor: "orange",
    bannerLabel: "Location Match",
    bannerTone: "yellow",
    jobTitle: "Registered Nurse – Neonatal Intensive Care Unit",
    company: "Stanford Health Care",
    applicants: "35 Applicants",
    matchPercentage: 80,
    location: "Burgess Pediatrics - Menlo Park, CA",
    shift: "Day Shift (3 x 12)",
    startDate: "July 15th, 2025",
    salary: "$135k/yr",
    postedTime: "Posted 1 hour ago",
    roleTitle: "NICU Registered Nurse",
    salaryAmount: "135",
    matchPercent: 80,
    completedYears: 1,
    totalYears: 4,
    certifications: ["NRP", "BLS"],
    description:
      "Provide specialized care for critically ill neonates and premature infants.",
    requirements: [
      "NICU experience preferred",
      "NRP certification required",
      "Level III NICU experience a plus",
    ],
    education: ["BSN required"],
    matchLabels: ["Location Match"],
    keySkillsMatch: [
      { label: "Vent/CPAP", matched: true },
      { label: "Family-Centered Care", matched: true },
      { label: "Transport", matched: false },
    ],
  },
  {
    id: "7",
    order: 7,
    roleColor: "blue",
    bannerLabel: "Salary Match",
    bannerTone: "blue",
    jobTitle: "Pediatric Charge Nurse",
    company: "Stanford Health Care",
    applicants: "35 Applicants",
    matchPercentage: 80,
    location: "Burgess Pediatrics - Menlo Park, CA",
    shift: "Day Shift (3 x 12)",
    startDate: "July 15th, 2025",
    salary: "$166k/yr",
    postedTime: "Posted 1 hour ago",
    roleTitle: "Pediatric Charge Nurse",
    salaryAmount: "166",
    matchPercent: 80,
    completedYears: 3,
    totalYears: 5,
    certifications: ["PALS"],
    description:
      "Coordinate pediatric unit throughput and mentor nursing staff.",
    requirements: [
      "Charge experience in pediatrics",
      "Strong leadership skills",
      "PALS certification",
    ],
    education: ["BSN required"],
    matchLabels: ["Salary Match"],
    keySkillsMatch: [
      { label: "Throughput", matched: true },
      { label: "Coaching", matched: false },
      { label: "Sedation Competency", matched: false },
    ],
  },
  {
    id: "8",
    order: 8,
    roleColor: "orange",
    bannerLabel: "Salary Match",
    bannerTone: "yellow",
    jobTitle: "Healthcare Program Manager",
    company: "Stanford Health Care",
    applicants: "35 Applicants",
    matchPercentage: 80,
    location: "Burgess Pediatrics - Menlo Park, CA",
    shift: "Day Shift (3 x 12)",
    startDate: "July 15th, 2025",
    salary: "$170k/yr",
    postedTime: "Posted 1 hour ago",
    roleTitle: "Healthcare Program Manager",
    salaryAmount: "170",
    matchPercent: 80,
    completedYears: 2,
    totalYears: 3,
    certifications: ["Lean (preferred)"],
    description:
      "Align clinical and IT strategies to improve healthcare delivery.",
    requirements: [
      "Stakeholder management experience",
      "Healthcare IT background",
      "Process improvement skills",
    ],
    education: ["Bachelor's required", "MHA/MPH preferred"],
    matchLabels: ["Salary Match"],
    keySkillsMatch: [
      { label: "Change Mgmt", matched: true },
      { label: "Budgeting", matched: false },
      { label: "Epic Governance", matched: false },
    ],
  },
] as const satisfies readonly Job[];

const JOBS: Readonly<Job[]> = [
  ...BASE_8,
  ...BASE_8.map((j, i) => ({
    ...j,
    id: `p2-${j.id}`,
    order: 8 + i + 1,
    jobTitle: `${j.jobTitle} (Peninsula)`,
    postedTime: "Posted 2 hours ago",
  })),
  ...BASE_8.map((j, i) => ({
    ...j,
    id: `p3-${j.id}`,
    order: 16 + i + 1,
    jobTitle: `${j.jobTitle} (Hybrid)`,
    postedTime: "Posted today",
  })),
];
*/

const CARD_MIN_WIDTH = 380;
const API_PAGE_SIZE_DESKTOP = 8;
const API_PAGE_SIZE_LAPTOP = 6;
const SCROLL_AREA_HEIGHT_LAPTOP = 593;
const SCROLL_AREA_HEIGHT_DESKTOP = 652;

// ────────────────────────────────────────────────────────────────────────────────
// Data Mapping Helpers
// ────────────────────────────────────────────────────────────────────────────────

function mapProgressionToColor(progression: string): RoleColor {
  switch (progression) {
    case "vertical":
      return "green";
    case "lateral":
      return "blue";
    case "alternate":
      return "orange";
    default:
      return "green";
  }
}

function mapMatchTypeToBannerTone(matchType: string): BannerTone {
  switch (matchType) {
    case "best_match":
      return "purple";
    case "vertical":
      return "green";
    case "lateral":
      return "blue";
    case "alternate":
      return "yellow";
    default:
      return "purple";
  }
}

function mapMatchTypeToBannerLabel(matchType: string): string {
  switch (matchType) {
    case "best_match":
      return "Best Match";
    case "vertical":
      return "Vertical Pathway";
    case "lateral":
      return "Lateral Pathway";
    case "alternate":
      return "Alternate Pathway";
    default:
      return "Match";
  }
}

function extractSalaryAmount(salary: string): string {
  // "$185k/yr" → "185"
  // "$155,760–180,564" → "168" (average)
  const match = salary.match(/\$(\d{1,3}(?:,\d{3})*)/g);
  if (!match) return "0";

  const amounts = match.map((m) => parseInt(m.replace(/[$,]/g, "")));
  const avg = amounts.reduce((sum, n) => sum + n, 0) / amounts.length;
  return Math.round(avg / 1000).toString();
}

function mapJobCardToJob(apiJob: ApiJobCard, order: number): Job {
  return {
    id: apiJob.job_id,
    order,
    roleColor: mapProgressionToColor(apiJob.progression_type),
    jobTitle: apiJob.title,
    company: apiJob.employer,
    companyLogoUrl: apiJob.employer_logo_url,
    applicants: `${apiJob.applicants_count} Applicants`,
    matchPercentage: apiJob.match_percentage,
    location: apiJob.location,
    shift: apiJob.shift_type, // List view: only shift_type
    startDate: apiJob.start_date,
    salary: apiJob.salary,
    postedTime: apiJob.posted_date,
    isBestMatch: apiJob.match_type === "best_match",
    bannerLabel: mapMatchTypeToBannerLabel(apiJob.match_type),
    bannerTone: mapMatchTypeToBannerTone(apiJob.match_type),
    roleTitle: apiJob.title,
    salaryAmount: extractSalaryAmount(apiJob.salary),
    matchPercent: apiJob.match_percentage,
    certificate: "",
    completedYears: 0,
    totalYears: 0,
    description: apiJob.description_snippet,
    // TODO: remove mocks once backend returns these fields on the list + detail endpoints
    employmentType: "Full-time",
    weekends: "None",
    distance: "25 mi",
    // TODO: remove mocks once backend returns breakdown fields
    preferenceMatch: { matched: 3, total: 5 },
    skillsMatch: { matched: 4, total: 5 },
    // TODO: replace with backend-provided matched_preference_keys
    // Mocking Compensation + Shift + Location as the 3 matched preferences (out of 5)
    matchedPreferences: ["Compensation", "Shift", "Location"],
  };
}

function mapDetailsItemsToTextMatched(
  items: DetailsItem[],
): { text: string; matched: boolean }[] {
  return items.map((item) => ({
    text: item.title,
    matched: item.value,
  }));
}

interface JobMatchesProps {
  roleId?: string | null;
}

export default function JobMatches({ roleId }: JobMatchesProps): JSX.Element {
  const router = useRouter();
  const [selected, setSelected] = useState<Job | null>(null);
  const [savedJobs, setSavedJobs] = useState<Set<string>>(new Set());
  const [appliedJobs, setAppliedJobs] = useState<Map<string, Date>>(new Map());
  const [showCareerPathModal, setShowCareerPathModal] = useState(false);
  const [pendingApplication, setPendingApplication] = useState<Job | null>(
    null,
  );
  const [hasActivatedPath, setHasActivatedPath] = useState(false);
  const [hasSeenVideoPrompt, setHasSeenVideoPrompt] = useState(false);
  const [appliedToast, setAppliedToast] = useState<{
    show: boolean;
    role?: string;
  }>({ show: false });
  const [lastAppliedJobId, setLastAppliedJobId] = useState<string | null>(null);

  // API state
  const [pagesCache, setPagesCache] = useState<Map<number, Job[]>>(new Map());
  const [jobDetailsCache, setJobDetailsCache] = useState<Map<string, Job>>(
    new Map(),
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalJobs, setTotalJobs] = useState(0);

  usePageYScrollLocked(true);
  useScrollLock(Boolean(selected));

  // Use the shared breakpoint hook (1920px threshold) instead of a local effect
  const { isDesktop } = useLaptopDesktop();

  const cardsPerPage = isDesktop ? API_PAGE_SIZE_DESKTOP : API_PAGE_SIZE_LAPTOP;

  // Fetch ALL pages on mount or when roleId/cardsPerPage changes
  useEffect(() => {
    setPagesCache(new Map()); // Clear cache
    setJobDetailsCache(new Map());
    setTotalJobs(0);
    // Scroll position is managed by useCustomScrollbar; reset the DOM element directly
    if (scrollContainerRef.current) scrollContainerRef.current.scrollTop = 0;

    // Fetch all pages upfront
    const fetchAllPages = async () => {
      setIsLoading(true);
      setError(null);

      try {
        // First, fetch page 1 to get total count
        const firstResponse = await fetchJobMatches({
          role_id: roleId || undefined,
          limit: cardsPerPage,
          page: 1,
        });

        const totalPages = firstResponse.pagination.total_pages;
        setTotalJobs(firstResponse.pagination.total);

        // Map first page jobs
        const firstPageJobs = firstResponse.jobs.map((job, index) =>
          mapJobCardToJob(job, index),
        );

        const newCache = new Map<number, Job[]>();
        newCache.set(1, firstPageJobs);

        // Fetch remaining pages in parallel
        const remainingPages = Array.from(
          { length: totalPages - 1 },
          (_, i) => i + 2,
        );
        const remainingPromises = remainingPages.map(async (page) => {
          const response = await fetchJobMatches({
            role_id: roleId || undefined,
            limit: cardsPerPage,
            page,
          });

          const mappedJobs = response.jobs.map((job, index) =>
            mapJobCardToJob(job, (page - 1) * cardsPerPage + index),
          );

          return { page, jobs: mappedJobs };
        });

        const results = await Promise.all(remainingPromises);
        results.forEach(({ page, jobs }) => {
          newCache.set(page, jobs);
        });

        setPagesCache(newCache);
      } catch (err) {
        console.error("Failed to fetch jobs:", err);
        setError("Failed to load jobs. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchAllPages();
  }, [roleId, cardsPerPage]);

  // Build jobs array from cached pages
  const jobs = useMemo<Job[]>(() => {
    const allJobs: Job[] = [];
    const totalPages = Math.ceil(totalJobs / cardsPerPage);

    for (let page = 1; page <= totalPages; page++) {
      const pageJobs = pagesCache.get(page);
      if (pageJobs) {
        allJobs.push(...pageJobs);
      }
    }

    return allJobs.sort((a, b) => a.order - b.order);
  }, [pagesCache, totalJobs, cardsPerPage]);

  const variant = isDesktop ? "desktop-small" : "laptop-small";
  const columnGap = isDesktop ? 40 : 48;
  const rowGap = isDesktop ? 40 : 36;
  const scrollAreaHeight = isDesktop
    ? SCROLL_AREA_HEIGHT_DESKTOP
    : SCROLL_AREA_HEIGHT_LAPTOP;

  const {
    scrollContainerRef,
    scrollbarRef,
    thumbRef,
    thumbHeight,
    isDragging,
    handleScrollbarClick,
    handleThumbMouseDown,
  } = useCustomScrollbar({
    trackHeight: scrollAreaHeight,
    deps: [jobs.length],
  });

  const closeExpanded = useCallback(() => setSelected(null), []);

  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeExpanded();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected, closeExpanded]);

  const handleApply = useCallback(
    async (job: Job) => {
      const appliedCount = appliedJobs.size;

      if (appliedCount === 0 && !hasActivatedPath) {
        setPendingApplication(job);
        setShowCareerPathModal(true);
        return;
      }

      // Actually apply to the job
      setAppliedJobs((prev) => {
        const next = new Map(prev);
        next.set(job.id, new Date());
        return next;
      });

      setLastAppliedJobId(job.id);
      setAppliedToast({ show: true, role: job.roleTitle });

      // Call API in background
      try {
        await applyJob(job.id);
      } catch (err) {
        console.error("Failed to apply to job:", err);
        // UI already updated, so we don't revert
      }

      // After 3rd application — deep-link to hub screening (only if not seen)
      if (appliedCount === 2 && !hasSeenVideoPrompt) {
        window.setTimeout(() => {
          router.push(`${videoResumeHubPath}?openScreening=1`);
        }, 2000);
        setHasSeenVideoPrompt(true);
      }
    },
    [appliedJobs, hasActivatedPath, hasSeenVideoPrompt, router],
  );

  const confirmCareerPathAndApply = useCallback(async () => {
    if (!pendingApplication) return;

    setHasActivatedPath(true); // Mark as activated

    setAppliedJobs((prev) => {
      const next = new Map(prev);
      next.set(pendingApplication.id, new Date());
      return next;
    });

    setLastAppliedJobId(pendingApplication.id);
    setAppliedToast({ show: true, role: pendingApplication.roleTitle });

    // Call API in background
    try {
      await applyJob(pendingApplication.id);
    } catch (err) {
      console.error("Failed to apply to job:", err);
    }

    setShowCareerPathModal(false);
    setPendingApplication(null);
  }, [pendingApplication]);

  const handleCardClick = useCallback(
    async (job: Job) => {
      // Set selected immediately with basic info
      setSelected(job);

      // Check if we already have full details cached
      if (jobDetailsCache.has(job.id)) {
        const cachedDetails = jobDetailsCache.get(job.id)!;
        setSelected(cachedDetails);
        return;
      }

      // Fetch full job details
      try {
        const details = await fetchJobDetails(job.id);

        const allQualItems = [
          ...details.requirements,
          ...details.education,
          ...details.certifications,
          ...(details.licenses ?? []),
        ];

        const enrichedJob: Job = {
          ...job,
          companyLogoUrl: details.employer_logo_url || job.companyLogoUrl,
          shift: details.shift_type,
          shiftPermanence: details.shift_permanence,
          description: details.description.join(" "),
          requirements: mapDetailsItemsToTextMatched(details.requirements),
          education: mapDetailsItemsToTextMatched(details.education),
          certifications: mapDetailsItemsToTextMatched(details.certifications),
          keySkillsMatch: details.key_skills.map((d) => ({
            label: d.title,
            matched: d.value,
          })),
          licenses: mapDetailsItemsToTextMatched(details.licenses ?? []),
          // TODO: remove fallback mocks once backend returns these fields
          employmentType: details.employment_type ?? "Full-time",
          weekends: details.weekends ?? "None",
          distance: details.distance ?? "25 mi",
          compensation: details.compensation,

          requirementsMet: {
            matched: allQualItems.filter((q) => q.value).length,
            total: allQualItems.length,
          },
          skillsMatch: {
            matched: details.key_skills.filter((s) => s.value).length,
            total: details.key_skills.length,
          },
          // TODO: remove fallback mock once backend returns matched_preference_keys
          preferenceMatch: job.preferenceMatch ?? { matched: 3, total: 5 },
          matchedPreferences: job.matchedPreferences ?? [
            "Compensation",
            "Shift",
            "Location",
          ],
        };

        setJobDetailsCache((prev) => new Map(prev).set(job.id, enrichedJob));
        setSelected(enrichedJob);
      } catch (err) {
        console.error("Failed to fetch job details:", err);
        // Keep showing basic info if fetch fails
      }
    },
    [jobDetailsCache],
  );

  const handleSave = useCallback(async (jobId: string) => {
    // Optimistically update UI
    setSavedJobs((prev) => {
      const next = new Set(prev);
      if (next.has(jobId)) {
        next.delete(jobId);
      } else {
        next.add(jobId);
      }
      return next;
    });

    // Call API in background
    try {
      await saveJob(jobId);
    } catch (err) {
      console.error("Failed to save job:", err);
      // UI already updated optimistically, so we don't revert
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      // Limit cache size
      if (pagesCache.size > 10) {
        const newCache = new Map();
        const entries = Array.from(pagesCache.entries());
        entries.slice(-10).forEach(([k, v]) => newCache.set(k, v));
        setPagesCache(newCache);
      }
    };
  }, [pagesCache]);

  // Loading state
  if (isLoading && jobs.length === 0) {
    return (
      <div
        className="w-full relative flex items-center justify-center"
        style={{ height: scrollAreaHeight }}
      >
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-border-brand"></div>
          <p className="mt-4 text-text-primary font-[family-name:var(--font-be-vietnam-pro)]">
            Loading job matches...
          </p>
        </div>
      </div>
    );
  }

  // Error state
  if (error && jobs.length === 0) {
    return (
      <div
        className="w-full relative flex items-center justify-center"
        style={{ height: scrollAreaHeight }}
      >
        <div className="text-center">
          <p className="text-red-600 font-[family-name:var(--font-be-vietnam-pro)] mb-4">
            {error}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-2 bg-background-brand text-white rounded-md hover:bg-teal-700 transition-colors font-[family-name:var(--font-be-vietnam-pro)]"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // Empty state
  if (!isLoading && jobs.length === 0) {
    return (
      <div
        className="w-full relative flex items-center justify-center"
        style={{ height: scrollAreaHeight }}
      >
        <div className="text-center">
          <p className="text-text-primary font-[family-name:var(--font-be-vietnam-pro)]">
            No job matches available at this time.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full relative">
      {/* Vertical scroll grid + Figma-spec custom scrollbar */}
      <div className="flex items-start">
        {/* Card grid — vertically scrollable, native scrollbar hidden */}
        <div
          ref={scrollContainerRef}
          className="flex-1 overflow-y-auto hide-scrollbar"
          style={{ height: scrollAreaHeight }}
          aria-label="Job matches"
        >
          <div
            className="grid w-full"
            style={{
              gridTemplateColumns: `repeat(auto-fill, minmax(${CARD_MIN_WIDTH}px, 1fr))`,
              rowGap: `${rowGap}px`,
              columnGap: `${columnGap}px`,
              paddingBottom: `${rowGap}px`,
            }}
          >
            {jobs.map((j) => {
              const appliedDate = appliedJobs.get(j.id);
              const isApplied = Boolean(appliedDate);

              return (
                <div
                  key={j.id}
                  role="button"
                  tabIndex={0}
                  className="cursor-pointer"
                  onClick={() => handleCardClick(j)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleCardClick(j);
                    }
                  }}
                  aria-label={`Open ${j.jobTitle}`}
                >
                  <JobCard
                    variant={variant}
                    jobTitle={j.jobTitle}
                    company={j.company}
                    employerLogoUrl={j.companyLogoUrl}
                    applicants={j.applicants}
                    matchPercentage={j.matchPercentage}
                    location={j.location}
                    shift={j.shift}
                    startDate={j.startDate}
                    salary={j.salary}
                    postedTime={j.postedTime}
                    isBestMatch={j.isBestMatch}
                    bannerTone={isApplied ? "blue" : j.bannerTone}
                    bannerLabel={j.bannerLabel}
                    onSave={() => {
                      if (isApplied) {
                        // Navigate to progress page
                      } else {
                        handleSave(j.id);
                      }
                    }}
                  />
                </div>
              );
            })}
          </div>
        </div>

        <div
          ref={scrollbarRef}
          className="flex-shrink-0 relative cursor-pointer"
          style={{
            width: 12,
            height: scrollAreaHeight,
            background: "var(--background-subtle, #FCFCFC)",
            borderLeft: "1px solid var(--border-default, #CBCBCB)",
            borderRight: "1px solid var(--border-default, #CBCBCB)",
          }}
          onClick={handleScrollbarClick}
          aria-hidden="true"
        >
          {/*
           * Thumb — position is managed via direct DOM (transform: translateY)
           * by the hook on every scroll event, bypassing React re-renders.
           * left: 3px centres 6px thumb inside 12px track (3px padding each side).
           * will-change: transform hints the browser to composite on the GPU.
           */}
          <div
            ref={thumbRef}
            className={cn(
              "absolute rounded-sm",
              isDragging ? "cursor-grabbing" : "cursor-grab",
            )}
            style={{
              left: 3,
              top: 0,
              width: 6,
              height: thumbHeight > 0 ? thumbHeight : 0,
              background: "#CBCBCB",
              willChange: "transform",
            }}
            onMouseDown={handleThumbMouseDown}
          />
        </div>
      </div>

      {/* "You applied" toast: in between job matches and text area; no layout shift (absolute, overlays gap/scrollbar); centered on boundary */}
      {appliedToast.show && (
        <div
          className="absolute left-0 right-0 bottom-0 flex justify-center items-center transition-all duration-300 z-[100] pointer-events-none"
          style={{ height: 0 }}
          aria-live="polite"
        >
          <div
            className={cn(
              "pointer-events-auto relative flex items-center gap-3 shrink-0 translate-y-[calc(-50%+20px)]",
              "rounded-lg border-2 bg-teal-100 shadow-sm",
              "border-[rgba(70,233,217,0.4)]",
              "w-max min-w-[280px] max-w-[calc(100%-2rem)]",
              "laptop:min-w-[320px] laptop:min-w-[400px]",
              "min-[1920px]:min-w-[986px] min-[1920px]:max-w-[calc(100%-2rem)]",
              "h-[56px] min-[1920px]:h-[65px]",
              "px-3 py-2 laptop:px-4 laptop:py-3",
            )}
          >
            <div className="min-w-0 pr-8 w-max">
              <p className="text-sm font-medium text-text-primary">
                <span
                  className="text-sm inline-block align-baseline leading-none"
                  aria-hidden
                >
                  🎉
                </span>{" "}
                Applied to {appliedToast.role ?? "this role"} successfully!
              </p>
              <p className="text-sm text-text-primary/80 mt-0.5">
                Now you will get update notification on your Job update!
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAppliedToast({ show: false })}
              className="absolute top-2 right-2 laptop:top-3 laptop:right-3 p-1 rounded-md text-text-primary/70 hover:text-text-primary hover:bg-background-brand/20 focus:outline-none focus:ring-2 focus:ring-background-brand focus:ring-offset-1"
              aria-label="Close"
            >
              <Icon name="x" size="sm" />
            </button>
          </div>
        </div>
      )}

      {/* Career Path Modal - Before First Application */}
      <ActivatePathway
        isOpen={showCareerPathModal}
        onClose={() => {
          setShowCareerPathModal(false);
          setPendingApplication(null);
        }}
        onActivate={() => {
          setHasActivatedPath(true);
          confirmCareerPathAndApply();
        }}
      />

      {/* Expanded overlay with jobMatchExpanded variant */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`${selected.roleTitle} details`}
        >
          <div
            className="absolute inset-0 bg-black/40"
            onClick={closeExpanded}
          />
          <div className="relative max-w-[1084px] max-h-[90vh] overflow-auto">
            <JobCard
              variant={isDesktop ? "desktop-expanded" : "laptop-expanded"}
              jobTitle={selected.jobTitle}
              company={selected.company}
              employerLogoUrl={selected.companyLogoUrl}
              applicants={selected.applicants}
              matchPercentage={selected.matchPercentage}
              location={selected.location}
              shift={selected.shift}
              shiftPermanence={selected.shiftPermanence}
              startDate={selected.startDate}
              salary={selected.salary}
              postedTime={selected.postedTime}
              bannerTone={selected.bannerTone}
              matchLabels={selected.matchLabels}
              description={selected.description}
              requirements={selected.requirements}
              education={selected.education}
              certifications={selected.certifications}
              keySkills={selected.keySkillsMatch}
              licenses={selected.licenses}
              preferenceMatch={selected.preferenceMatch}
              skillsMatch={selected.skillsMatch}
              requirementsMet={selected.requirementsMet}
              matchedPreferences={selected.matchedPreferences}
              employmentType={selected.employmentType}
              weekends={selected.weekends}
              distance={selected.distance}
              compensation={selected.compensation}
              onSave={() => {
                handleSave(selected.id);
                closeExpanded();
              }}
              onApply={() => {
                handleApply(selected);
                closeExpanded();
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
