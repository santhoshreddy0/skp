/**
 * Saved Jobs Section Component - Modular with form factoring
 */

import { JobUpdateCard } from "@components/ui/JobUpdateCards";
import { formatSalary, formatLocation } from "../utils/formatters";
import type { SavedMatchedJobSmallCard } from "../types";

interface SavedJobsSectionProps {
  savedJobs: SavedMatchedJobSmallCard[];
  screenSize: "laptop" | "desktop";
  isLoading: boolean;
  appliedJobIds: Set<string>;
  onRemove: (jobId: string) => Promise<void>;
  onApply: (jobId: string) => Promise<void>;
  onExpand: (jobId: string) => void;
}

export function SavedJobsSection({
  savedJobs,
  screenSize,
  isLoading,
  appliedJobIds,
  onRemove,
  onApply,
  onExpand,
}: SavedJobsSectionProps) {
  const bannerTones: ("green" | "blue" | "yellow")[] = [
    "green",
    "yellow",
    "blue",
  ];

  return (
    <div className="bg-[#fbfbfb] border border-[#d9d9d9] border-solid overflow-hidden rounded-tl-[30px] rounded-tr-[30px] mt-4 laptop:mt-6 desktop:mt-[32px] flex flex-col shrink-0 min-h-[400px] laptop:min-h-[500px] desktop:h-[575px] w-full desktop:w-[1280px] max-w-full 2k:h-[648px] 2k:w-[1712px]">
      {/* Header Section */}
      <div className="flex flex-col gap-2 laptop:gap-2 items-start shrink-0 pt-4 laptop:pt-6 desktop:pt-8 px-4 laptop:px-6 desktop:px-9 2k:pt-9 2k:px-12">
        <p
          className="font-bold text-[#001a32] leading-normal text-[20px] 2k:text-[24px]"
          style={{ fontFamily: "var(--font-lexend), sans-serif" }}
        >
          Your personal picks, all in one place.
        </p>
        <p
          className="font-medium text-[#001a32] leading-normal h-[21px] text-[14px] 2k:text-[16px]"
          style={{ fontFamily: "var(--font-be-vietnam-pro), sans-serif" }}
        >
          Whether you saved them to think — they&apos;re all here, waiting for
          your next move.
        </p>
      </div>

      {/* Saved Job Cards Container */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden pb-0 mt-4 laptop:mt-6 desktop:mt-[24px] min-h-0 px-4 laptop:px-6 desktop:px-[36px] 2k:px-[48px]">
        <div
          className="grid gap-y-4 laptop:gap-y-6 desktop:gap-y-[20px] grid-cols-1 laptop:grid-cols-2 gap-x-4 laptop:gap-x-6 desktop:gap-x-[20px] 2k:grid-cols-[801px_801px]"
          style={{ width: "100%", maxWidth: "100%" }}
        >
          {isLoading ? (
            <div className="flex items-center justify-center h-full col-span-2">
              <p className="text-[#001a32]">Loading saved jobs...</p>
            </div>
          ) : savedJobs.length === 0 ? (
            <div className="flex items-center justify-center h-full col-span-2">
              <p className="text-[#001a32]">No saved jobs found</p>
            </div>
          ) : (
            savedJobs.map((job, index) => {
              const bannerTone = bannerTones[index % bannerTones.length];
              const isApplied = appliedJobIds.has(job.job_id);

              return (
                <JobUpdateCard
                  key={job.job_id}
                  variant="saved"
                  size={screenSize}
                  bannerTone={bannerTone}
                  updateTitle={job.title}
                  updateSalary={`${formatSalary(job.salary, job.salary_type)}`}
                  updateMatch={job.match_percentage}
                  updateLocation={formatLocation(
                    job.location_city,
                    job.location_state,
                    job.employer_name,
                  )}
                  updateActionLabel={isApplied ? "Applied" : "Apply"}
                  isApplied={isApplied}
                  onRemove={() => onRemove(job.job_id)}
                  onUpdateAction={() => onApply(job.job_id)}
                  onExpand={() => onExpand(job.job_id)}
                />
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
