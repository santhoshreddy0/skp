import { apiClient } from "../client";

// ────────────────────────────────────────────────────────────────────────────────
// Types
// ────────────────────────────────────────────────────────────────────────────────

export interface DetailsItem {
  title: string;
  value: boolean;
}

export interface ExploreJobsParams {
  role_id?: string;
  limit: number;
  page: number;
}

export interface JobCard {
  job_id: string;
  title: string;
  employer: string;
  employer_logo_url?: string;
  match_percentage: number;
  location: string;
  shift_type: string;
  shift_permanence: string;
  start_date: string;
  salary: string;
  posted_date: string;
  applicants_count: number;
  match_type: "best_match" | "vertical" | "lateral" | "alternate";
  progression_type: string;
  description_snippet: string;
}

export interface JobDetail {
  job_id: string;
  title: string;
  employer: string;
  employer_logo_url?: string;
  match_percentage: number;
  location: string;
  shift_type: string;
  shift_permanence: string;
  start_date: string;
  salary: string;
  posted_date: string;
  applicants_count: number;
  description: string[];
  requirements: DetailsItem[];
  education: DetailsItem[];
  certifications: DetailsItem[];
  licenses?: DetailsItem[];
  experience?: DetailsItem[];
  key_skills: DetailsItem[];
  employment_type?: string;
  weekends?: string;
  distance?: string;
  compensation?: string;
}

export interface PaginationMetadata {
  total: number;
  total_pages: number;
  current_page: number;
  has_next: boolean;
  has_prev: boolean;
}

export interface JobExploreResponse {
  jobs: JobCard[];
  pagination: PaginationMetadata;
}

export interface JobDetailsResponse {
  jobs: JobDetail[];
}

export interface SaveJobRequest {
  job_id: string;
}

export interface SaveJobResponse {
  saved_job_id: string;
  message: string;
}

export interface ApplyJobRequest {
  job_id: string;
}

export interface ApplyJobResponse {
  applied_job_id: string;
  message: string;
}

// ────────────────────────────────────────────────────────────────────────────────
// API Functions
// ────────────────────────────────────────────────────────────────────────────────

/**
 * Fetch job matches with pagination
 * @param params - Query parameters including role_id, limit, and page
 * @returns Job explore response with jobs and pagination metadata
 */
export async function fetchJobMatches(
  params: ExploreJobsParams,
): Promise<JobExploreResponse> {
  const queryParams = new URLSearchParams();

  if (params.role_id) {
    queryParams.append("role_id", params.role_id);
  }
  queryParams.append("limit", params.limit.toString());
  queryParams.append("page", params.page.toString());

  const response = await apiClient.get<JobExploreResponse>(
    `/jobmatches/explore-jobs?${queryParams.toString()}`,
  );

  return response.data;
}

/**
 * Fetch full details for a single job
 * @param jobId - The job ID to fetch details for
 * @returns Job detail object
 */
export async function fetchJobDetails(jobId: string): Promise<JobDetail> {
  const response = await apiClient.get<JobDetailsResponse>(
    `/jobmatches/job-details?job_ids=${jobId}`,
  );

  // API returns array, but we're requesting single job
  const jobDetail = response.data.jobs[0];
  if (!jobDetail) {
    throw new Error("Job not found");
  }

  return jobDetail;
}

/**
 * Save a job for the current user
 * @param jobId - The job ID to save
 * @returns Save job response
 */
export async function saveJob(jobId: string): Promise<SaveJobResponse> {
  const response = await apiClient.post<SaveJobResponse>("/jobmatches/save", {
    job_id: jobId,
  });

  return response.data;
}

/**
 * Apply for a job
 * @param jobId - The job ID to apply for
 * @returns Apply job response
 */
export async function applyJob(jobId: string): Promise<ApplyJobResponse> {
  const response = await apiClient.post<ApplyJobResponse>("/jobmatches/apply", {
    job_id: jobId,
  });

  return response.data;
}
