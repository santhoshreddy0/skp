/**
 * @deprecated Use backend applied jobs list (jobUpdatesAPI.getAppliedJobs) as the source of truth.
 * Applied state is now determined by appliedJobIds from the API; no in-memory demo set is used.
 * This file is kept for reference only and is no longer imported by the Job Updates flow.
 */

/**
 * List of job IDs that should show as "Applied" in the UI for demo purposes
 * Jobs are added to this Set when the user clicks "Apply" button
 * This Set is cleared on page refresh (in-memory only)
 */
export const DEMO_APPLIED_JOB_IDS: Set<string> = new Set([
  // Add job IDs here that should show as "Applied" for demo
  // This will be populated dynamically based on the 3rd job in the list
]);

/**
 * Mark a job as applied for demo purposes
 */
export function markJobAsAppliedForDemo(jobId: string): void {
  DEMO_APPLIED_JOB_IDS.add(jobId);
}

/**
 * Check if a job is marked as applied for demo
 */
export function isJobAppliedForDemo(jobId: string): boolean {
  return DEMO_APPLIED_JOB_IDS.has(jobId);
}

/**
 * Clear all demo applied jobs
 */
export function clearDemoAppliedJobs(): void {
  DEMO_APPLIED_JOB_IDS.clear();
}
