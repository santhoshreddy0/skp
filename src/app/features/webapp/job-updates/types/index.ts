/**
 * TypeScript types for job-updates feature
 * These types match the backend schemas in app/schemas/job_updates.py
 */

/**
 * DetailsItem - used in requirements, education, certifications, licenses, experience, key_skills
 */
export interface DetailsItem {
  title: string;
  value: boolean;
}

/**
 * Progress bar schema for job application status
 */
export interface ProgressBar {
  current_step: number;
  total_steps: number;
  next_step_description?: string | null;
}

/**
 * Small card view of a job (for applied jobs with applied_ago fields)
 */
export interface JobSmallCard {
  job_id: string;
  title: string;
  progression_type: string;
  salary: number;
  salary_type?: string | null;
  match_percentage: number;
  employer_name: string;
  location_city: string;
  location_state: string;
  applied_ago_int?: number | null; // Only for applied jobs
  applied_ago_type?: string | null; // Only for applied jobs: "hours", "days", "weeks", "months", "years"
}

/**
 * Small card view of a job (for saved/match-tuning jobs without applied_ago fields)
 */
export interface SavedMatchedJobSmallCard {
  job_id: string;
  title: string;
  progression_type: string;
  salary: number;
  salary_type?: string | null;
  match_percentage: number;
  employer_name: string;
  location_city: string;
  location_state: string;
}

/**
 * Expanded card view with full job details (includes progress bar for applied jobs)
 */
export interface JobExpandedCard {
  job_id: string;
  title: string;
  employer_name: string;
  progression_type: string;
  salary: number;
  salary_type?: string | null;
  match_percentage: number;
  location_city: string;
  location_state: string;
  shift_type: string;
  shift_permanence: string;
  start_date: string;
  applicants_count: number;
  org_icon?: string | null;
  hospital_name?: string | null;
  description: string[];
  requirements: DetailsItem[];
  education: DetailsItem[];
  certifications: DetailsItem[];
  licenses?: DetailsItem[] | null;
  experience?: DetailsItem[] | null;
  key_skills: DetailsItem[];
  progress_bar?: ProgressBar | null; // Progress bar from hiring side perspective
}

/**
 * Expanded card view with full job details (without progress bar for saved/match-tuning jobs)
 */
export interface SavedMatchedJobExpandedCard {
  job_id: string;
  title: string;
  progression_type: string;
  employer_name: string;
  salary: number;
  salary_type?: string | null;
  match_percentage: number;
  location_city: string;
  location_state: string;
  shift_type: string;
  shift_permanence: string;
  start_date: string;
  applicants_count: number;
  org_icon?: string | null;
  hospital_name?: string | null;
  description: string[];
  requirements: DetailsItem[];
  education: DetailsItem[];
  certifications: DetailsItem[];
  licenses?: DetailsItem[] | null;
  experience?: DetailsItem[] | null;
  key_skills: DetailsItem[];
}

/**
 * Response for applied jobs list endpoint
 */
export interface AppliedJobsResponse {
  jobs: JobSmallCard[];
}

/**
 * Response for saved jobs list endpoint
 */
export interface SavedJobsResponse {
  jobs: SavedMatchedJobSmallCard[];
}

/**
 * Response for remove job endpoint
 */
export interface RemoveJobResponse {
  message: string;
  removed_job_id: string;
}

/**
 * Interview acceptance metrics
 */
export interface InterviewAcceptance {
  total_interviews: number;
  accepted_interviews: number;
  acceptance_rate: number;
}

/**
 * Applications per role type metrics
 */
export interface ApplicationsPerRoleType {
  role_type: string;
  application_count: number;
}

/**
 * Interview success metrics
 */
export interface InterviewSuccess {
  total_interviews: number;
  successful_interviews: number;
  success_rate: number;
}

/**
 * Response rate metrics
 */
export interface ResponseRate {
  total_applications: number;
  responses_received: number;
  response_rate: number;
}

/**
 * Response for job updates metrics endpoint
 */
export interface JobUpdatesMetricsResponse {
  interview_acceptance?: InterviewAcceptance | null;
  applications_per_role_type?: ApplicationsPerRoleType[] | null;
  interview_success?: InterviewSuccess | null;
  response_rate?: ResponseRate | null;
}

/**
 * Response for saving match-tuning response
 */
export interface MessageResponse {
  message: string;
}

/**
 * Response for match-tuning dropdown options
 */
export interface MatchTuningDropdownResponse {
  options: string[];
}

/**
 * Request body for saving match-tuning response
 */
export interface SaveMatchTuningRequest {
  match_id: string;
  option_id: string;
  user_id: string;
}

/**
 * Request body for applying to a job (from job_matches API)
 */
export interface ApplyJobRequest {
  job_id: string;
}

/**
 * Response for apply job endpoint
 */
export interface ApplyJobResponse {
  applied_job_id: string;
  message: string;
}
