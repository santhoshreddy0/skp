/**
 * Matches Section Component - Modular with form factoring
 */

import Image from "next/image";
import { JobUpdateCard } from "@components/ui/JobUpdateCards";
import { formatSalary, formatLocation } from "../utils/formatters";
import type { SavedMatchedJobSmallCard } from "../types";

interface MatchesSectionProps {
  matchTuningJobs: SavedMatchedJobSmallCard[];
  screenSize: "laptop" | "desktop";
  isLoading: boolean;
  appliedJobIds: Set<string>;
  onApply: (jobId: string) => Promise<void>;
  onExpand: (jobId: string) => void;
  onDropdownSelect: (jobId: string, option: string) => void;
}

export function MatchesSection({
  matchTuningJobs,
  screenSize,
  isLoading,
  appliedJobIds,
  onApply,
  onExpand,
  onDropdownSelect,
}: MatchesSectionProps) {
  return (
    <div className="bg-[#fbfbfb] border border-[#d9d9d9] border-solid rounded-tl-[30px] rounded-tr-[30px] mt-4 laptop:mt-6 desktop:mt-[32px] flex flex-col overflow-hidden shrink-0 min-h-[400px] laptop:min-h-[500px] desktop:h-[575px] w-full desktop:w-[1280px] max-w-full pl-4 pr-4 pt-4 pb-4 laptop:pl-6 laptop:pr-6 laptop:pt-6 laptop:pb-6 desktop:pl-[36px] desktop:pr-[36px] desktop:pt-[32px] desktop:pb-[32px] 2k:h-[648px] 2k:w-[1711px] 2k:pl-[48px] 2k:pr-[48px] 2k:pt-[36px] 2k:pb-0">
      {/* Header Section */}
      <div className="flex flex-col laptop:flex-row items-start laptop:items-center justify-between shrink-0 mb-3 laptop:mb-4 desktop:mb-[12px] w-full gap-4 laptop:gap-0 2k:mb-[24px] 2k:w-[1613px] 2k:h-[62px]">
        <div className="flex flex-col items-start gap-[4px] w-[904px] 2k:gap-[8px]">
          <p
            className="font-bold text-[#001a32] leading-normal text-[20px] 2k:text-[24px] 2k:h-[33px]"
            style={{ fontFamily: "var(--font-lexend), sans-serif" }}
          >
            We don&apos;t always get the Matches right - you help us improve
          </p>
          <p
            className="font-medium text-[#001a32] leading-normal text-[14px] 2k:text-[16px] 2k:h-[21px]"
            style={{ fontFamily: "var(--font-be-vietnam-pro), sans-serif" }}
          >
            Let us know what hits the mark, we&apos;ll do better next round.
          </p>
        </div>
        <button
          className="flex items-center justify-center gap-[10px] h-[44px] w-[202px] px-[18px] rounded-[27.391px] border-[1.5px] border-[#8c72ff] bg-[#e8e3ff] text-[#8c72ff] text-[14px] font-medium hover:bg-[#ddd6ff] transition-colors shrink-0"
          style={{ fontFamily: "var(--font-lexend), sans-serif" }}
        >
          <Image
            src="/Talena-AI-Icon.svg"
            alt="Talena AI"
            width={24}
            height={24}
            className="flex-shrink-0"
            unoptimized
          />
          My Preferences
        </button>
      </div>

      {/* Matches Cards Container */}
      <div
        className="flex-1 overflow-y-auto overflow-x-visible flex flex-col gap-4 laptop:gap-6 desktop:gap-[20px] min-h-0 w-full desktop:w-[1208px] 2k:w-[1615px] [&::-webkit-scrollbar]:w-[12px] [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-[#cbcbcb] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:border-2 [&::-webkit-scrollbar-thumb]:border-solid [&::-webkit-scrollbar-thumb]:border-[#fbfbfb] [&::-webkit-scrollbar-thumb]:hover:bg-[#a0a0a0]"
        style={{
          scrollbarWidth: "thin",
          scrollbarColor: "#cbcbcb transparent",
        }}
      >
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-[#001a32]">Loading match-tuning jobs...</p>
          </div>
        ) : matchTuningJobs.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-[#001a32]">No match-tuning jobs found</p>
          </div>
        ) : (
          matchTuningJobs.map((job) => {
            if ("progress_bar" in job) return null;
            const isApplied = appliedJobIds.has(job.job_id);
            return (
              <div key={job.job_id} className="shrink-0">
                <JobUpdateCard
                  variant="match"
                  size={screenSize}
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
                  onUpdateAction={() => onApply(job.job_id)}
                  onExpand={() => onExpand(job.job_id)}
                  onDropdownSelect={(option) => {
                    console.log(
                      "MatchesSection: onDropdownSelect called with jobId:",
                      job.job_id,
                      "option:",
                      option,
                    );
                    onDropdownSelect(job.job_id, option);
                  }}
                />
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
