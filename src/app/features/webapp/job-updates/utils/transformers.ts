/**
 * Transformer utilities for job updates feature
 * Transforms API data structures into component-compatible formats
 */

import type { JobExpandedCard } from "../types";
import { formatSalary } from "./formatters";

export type TransformedJobExpandedCard = {
  jobTitle: string;
  hospitalName: string;
  applicantsCount: number;
  hospitalLogo: string;
  aboutTheRole: string;
  requirements: Array<{ title: string; items: string[] }>;
  keySkills: Array<{ name: string; matched: boolean }>;
  matchPercentage: number;
  startDate: string;
  shiftType: string;
  shiftSchedule: string;
  locationName: string;
  locationAddress: string;
  salary: string;
  postedTime: string;
  currentStep: number;
  totalSteps: number;
  nextStep: string;
};

/**
 * Transform JobExpandedCard to component format for AppliedJobExpandedCard
 */
export function transformJobExpandedCard(
  job: JobExpandedCard,
  isLaptop: boolean,
): TransformedJobExpandedCard {
  // Transform requirements - API format has DetailsItem[] with title and value (boolean)
  // Component expects { title: string, items: string[] }[]
  // For now, we'll create items from the title if value is true
  const requirements = job.requirements.map((req) => ({
    title: req.title,
    items: req.value ? [req.title] : [],
  }));

  // Transform key_skills from DetailsItem[] to { name, matched }[]
  // Sort so that matched: true comes first, matched: false comes last
  const keySkills = job.key_skills
    .map((skill) => ({
      name: skill.title,
      matched: skill.value,
    }))
    .sort((a, b) => {
      // true values come first (return -1), false values come last (return 1)
      if (a.matched && !b.matched) return -1;
      if (!a.matched && b.matched) return 1;
      return 0; // Keep original order for items with same matched value
    });

  return {
    jobTitle: job.title,
    hospitalName: job.hospital_name || job.employer_name,
    applicantsCount: job.applicants_count,
    hospitalLogo: job.org_icon || "/stanford-health-care-logo.png",
    aboutTheRole: job.description.join(" "),
    requirements,
    keySkills,
    matchPercentage: job.match_percentage,
    startDate: job.start_date,
    shiftType: job.shift_type,
    shiftSchedule: job.shift_permanence,
    locationName: job.location_city,
    locationAddress: `${job.location_city}, ${job.location_state}`,
    salary: formatSalary(job.salary, job.salary_type),
    postedTime: "Recently",
    currentStep: job.progress_bar?.current_step || 1,
    totalSteps: job.progress_bar?.total_steps || 6,
    nextStep:
      job.progress_bar?.next_step_description ||
      (isLaptop ? "Under review by hiring manager" : "Application submitted"),
  };
}
