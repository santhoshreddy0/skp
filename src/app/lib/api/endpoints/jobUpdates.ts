import { apiClient } from "../client";
import type {
  AppliedJobsResponse,
  SavedJobsResponse,
  JobExpandedCard,
  SavedMatchedJobExpandedCard,
  JobUpdatesMetricsResponse,
  RemoveJobResponse,
  MatchTuningDropdownResponse,
  MessageResponse,
  SaveMatchTuningRequest,
  ApplyJobRequest,
  ApplyJobResponse,
  SavedMatchedJobSmallCard,
} from "@app/features/webapp/job-updates/types";

/**
 * Job Updates API
 *
 * Handles all API interactions for the job-updates feature.
 * Uses Axios client with automatic CSRF token handling and 401 error handling.
 *
 * All methods return the data directly. Errors are thrown and handled by
 * the Axios interceptors in the apiClient.
 */
export const jobUpdatesAPI = {
  /**
   * Get applied jobs for a user
   * Returns small cards with title, applied_ago, salary, match%, location
   * GET /jobupdates/applied?user_id={userId}
   */
  getAppliedJobs: async (userId: string): Promise<AppliedJobsResponse> => {
    const { data } = await apiClient.get<AppliedJobsResponse>(
      "/jobupdates/applied",
      {
        params: { user_id: userId },
      },
    );
    return data;
  },

  /**
   * Get expanded details for a specific applied job
   * Returns expanded card with full job details including progress bar
   * GET /jobupdates/applied/{jobId}?user_id={userId}
   */
  getAppliedJobDetails: async (
    jobId: string,
    userId: string,
  ): Promise<JobExpandedCard> => {
    const { data } = await apiClient.get<JobExpandedCard>(
      `/jobupdates/applied/${encodeURIComponent(jobId)}`,
      {
        params: { user_id: userId },
      },
    );
    return data;
  },

  /**
   * Get saved jobs for a user
   * Returns small cards with title, salary, match%, location
   * GET /jobupdates/saved-jobs?user_id={userId}
   */
  getSavedJobs: async (userId: string): Promise<SavedJobsResponse> => {
    const { data } = await apiClient.get<SavedJobsResponse>(
      "/jobupdates/saved-jobs",
      {
        params: { user_id: userId },
      },
    );
    return data;
  },

  /**
   * Get expanded details for a specific saved job
   * Returns expanded card with full job details (without progress bar)
   * GET /jobupdates/saved-jobs/{jobId}?user_id={userId}
   */
  getSavedJobDetails: async (
    jobId: string,
    userId: string,
  ): Promise<SavedMatchedJobExpandedCard> => {
    const { data } = await apiClient.get<SavedMatchedJobExpandedCard>(
      `/jobupdates/saved-jobs/${encodeURIComponent(jobId)}`,
      {
        params: { user_id: userId },
      },
    );
    return data;
  },

  /**
   * Remove a job from the user's saved jobs list
   * DELETE /jobupdates/remove?job_id={jobId}&user_id={userId}
   */
  removeSavedJob: async (
    jobId: string,
    userId: string,
  ): Promise<RemoveJobResponse> => {
    const { data } = await apiClient.delete<RemoveJobResponse>(
      "/jobupdates/remove",
      {
        params: {
          job_id: jobId,
          user_id: userId,
        },
      },
    );
    return data;
  },

  /**
   * Get job updates metrics
   * Returns metrics including interview acceptance, applications per role type,
   * interview success, and response rate
   * GET /jobupdates/metrics?user_id={userId}
   */
  getMetrics: async (userId: string): Promise<JobUpdatesMetricsResponse> => {
    const { data } = await apiClient.get<JobUpdatesMetricsResponse>(
      "/jobupdates/metrics",
      {
        params: { user_id: userId },
      },
    );
    return data;
  },

  /**
   * Get all match-tuning matches for a user
   * Returns a flattened list of all jobs from all matches (small cards)
   * GET /jobupdates/match-tuning?user_id={userId}
   */
  getMatchTuning: async (
    userId: string,
  ): Promise<(SavedMatchedJobSmallCard | SavedMatchedJobExpandedCard)[]> => {
    const { data } = await apiClient.get<
      (SavedMatchedJobSmallCard | SavedMatchedJobExpandedCard)[]
    >("/jobupdates/match-tuning", {
      params: { user_id: userId },
    });
    return data;
  },

  /**
   * Get expanded details for a specific match-tuning match
   * Returns list of expanded cards with full job details for all jobs in that match
   * GET /jobupdates/match-tuning/{matchId}?user_id={userId}
   */
  getMatchTuningDetails: async (
    matchId: string,
    userId: string,
  ): Promise<SavedMatchedJobExpandedCard[]> => {
    const { data } = await apiClient.get<SavedMatchedJobExpandedCard[]>(
      `/jobupdates/match-tuning/${encodeURIComponent(matchId)}`,
      {
        params: { user_id: userId },
      },
    );
    return data;
  },

  /**
   * Get match-tuning dropdown options
   * Returns all current match jobs and feedback options for dropdown selection
   * GET /jobupdates/match-tuning/dropdown
   */
  getMatchTuningDropdown: async (): Promise<MatchTuningDropdownResponse> => {
    const { data } = await apiClient.get<MatchTuningDropdownResponse>(
      "/jobupdates/match-tuning/dropdown",
    );
    return data;
  },

  /**
   * Save match-tuning response
   * Saves the user's response to a match-tuning dropdown selection and triggers better matches recommendation
   * POST /jobupdates/match-tuning/response
   */
  saveMatchTuningResponse: async (
    request: SaveMatchTuningRequest,
  ): Promise<MessageResponse> => {
    const { data } = await apiClient.post<MessageResponse>(
      "/jobupdates/match-tuning/response",
      request,
    );
    return data;
  },

  /**
   * Apply to a job (from job_matches API)
   * This endpoint is used when applying to a saved job from the job-updates screen
   * POST /jobmatches/apply
   */
  applyToJob: async (request: ApplyJobRequest): Promise<ApplyJobResponse> => {
    const { data } = await apiClient.post<ApplyJobResponse>(
      "/jobmatches/apply",
      request,
    );
    return data;
  },
};
