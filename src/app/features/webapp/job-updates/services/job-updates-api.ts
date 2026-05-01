/**
 * Re-export of jobUpdatesAPI from app/lib/api/endpoints
 *
 * This file provides a convenient import path for components in the job-updates feature.
 * The actual implementation is in app/lib/api/endpoints/jobUpdates.ts
 *
 * Usage in components:
 * ```typescript
 * import { jobUpdatesAPI } from "./services/job-updates-api";
 *
 * const jobs = await jobUpdatesAPI.getAppliedJobs(userId);
 * ```
 */

export { jobUpdatesAPI } from "@app/lib/api/endpoints/jobUpdates";
