/**
 * Applied Jobs Section Component - Modular with form factoring
 *
 * Handles the applied jobs tab content with left cards list and right details
 */

import { useRef } from "react";
import {
  JobUpdateCard,
  AppliedJobExpandedCard,
} from "@components/ui/JobUpdateCards";
import { cn } from "@lib/utils";
import {
  formatAppliedTime,
  formatSalary,
  formatLocation,
} from "../utils/formatters";
import { transformJobExpandedCard } from "../utils/transformers";
import type { JobSmallCard, JobExpandedCard } from "../types";

interface AppliedJobsSectionProps {
  appliedJobs: JobSmallCard[];
  selectedJobId: string | null;
  selectedJobDetails: JobExpandedCard | null;
  hoveredJobId: string | null;
  screenSize: "laptop" | "desktop";
  isLoadingApplied: boolean;
  isLoadingJobDetails: boolean;
  onJobSelect: (jobId: string) => void;
  onJobHover: (jobId: string | null) => void;
  scrollbarState?: {
    hasScrollableContent: boolean;
    thumbHeight: number;
    thumbTop: number;
  };
  leftCardsRef?: React.RefObject<HTMLDivElement>;
  scrollbarRef?: React.RefObject<HTMLDivElement>;
}

export function AppliedJobsSection({
  appliedJobs,
  selectedJobId,
  selectedJobDetails,
  hoveredJobId,
  screenSize,
  isLoadingApplied,
  isLoadingJobDetails,
  onJobSelect,
  onJobHover,
  scrollbarState,
  leftCardsRef,
  scrollbarRef,
}: AppliedJobsSectionProps) {
  const transformedJobDetails = selectedJobDetails
    ? transformJobExpandedCard(selectedJobDetails, screenSize === "laptop")
    : null;

  return (
    <div className="bg-[#fbfbfb] border border-[#d9d9d9] border-solid overflow-hidden rounded-tl-[30px] rounded-tr-[30px] mt-4 laptop:mt-6 desktop:mt-[32px] flex flex-col desktop:flex-row relative shrink-0 min-h-[400px] laptop:min-h-[500px] desktop:h-[575px] w-full desktop:w-[1280px] max-w-full 2k:h-[648px] 2k:w-[1712px]">
      {/* Left Side - Applied Jobs List */}
      <div
        ref={leftCardsRef}
        className="flex flex-col items-start relative desktop:absolute desktop:left-0 desktop:top-0 overflow-y-auto w-full desktop:w-[480px] h-[300px] laptop:h-[400px] desktop:h-[575px] 2k:w-[806px] 2k:h-[664px] [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
      >
        {isLoadingApplied ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-[#001a32]">Loading applied jobs...</p>
          </div>
        ) : appliedJobs.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-[#001a32]">No applied jobs found</p>
          </div>
        ) : (
          appliedJobs.map((job, index) => {
            const isSelected = selectedJobId === job.job_id;
            const isHovered = hoveredJobId === job.job_id;
            const isFirst = index === 0;
            const position = isFirst ? ("Top" as const) : ("Regular" as const);
            const state = isSelected
              ? ("Hover/Selected" as const)
              : ("Default" as const);

            return (
              <JobUpdateCard
                key={job.job_id}
                variant="applied"
                size={screenSize}
                updateTitle={job.title}
                updateSalary={formatSalary(job.salary, job.salary_type)}
                updateMatch={job.match_percentage}
                updateLocation={formatLocation(
                  job.location_city,
                  job.location_state,
                  job.employer_name,
                )}
                appliedTime={formatAppliedTime(
                  job.applied_ago_int,
                  job.applied_ago_type,
                )}
                appliedPosition={position}
                appliedState={state}
                isHovered={isHovered && !isSelected}
                onUpdateAction={() => onJobSelect(job.job_id)}
                onMouseEnter={() => onJobHover(job.job_id)}
                onMouseLeave={() => onJobHover(null)}
                className={cn(isFirst && "rounded-tl-[29px]")}
              />
            );
          })
        )}
      </div>

      {/* Scroll Bar - Only show on desktop */}
      {scrollbarState?.hasScrollableContent && (
        <div
          ref={scrollbarRef}
          className="hidden desktop:flex absolute items-start justify-center top-0 z-10 left-[481px] h-[575px] w-[16px] 2k:left-[806px] 2k:h-[664px]"
          style={{ pointerEvents: "auto" }}
        >
          <div className="absolute bg-[#f4f4f4] rounded-[3px] left-1/2 -translate-x-1/2 top-0 h-[575px] w-[10px] 2k:h-[664px]" />
          <div
            className="absolute bg-[#adadad] rounded-[3px] left-1/2 -translate-x-1/2 cursor-grab active:cursor-grabbing transition-[top] duration-100 ease-out w-[6px]"
            style={{
              height: `${scrollbarState.thumbHeight}px`,
              top: `${scrollbarState.thumbTop}px`,
            }}
          />
        </div>
      )}

      {/* Right Side - Job Details */}
      <div
        className="flex flex-col gap-4 laptop:gap-6 desktop:gap-[24px] items-start relative desktop:absolute overflow-y-auto overflow-x-hidden desktop:left-[523px] desktop:top-[32px] desktop:bottom-0 w-full desktop:w-[725px] 2k:left-[852px] 2k:top-[35px] 2k:w-[823px] desktop:right-0 h-auto desktop:h-auto"
        style={{
          maxWidth: "100%",
          minHeight: "300px",
        }}
      >
        {isLoadingJobDetails ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-[#001a32]">Loading job details...</p>
          </div>
        ) : transformedJobDetails ? (
          <AppliedJobExpandedCard
            size={screenSize}
            jobTitle={transformedJobDetails.jobTitle}
            hospitalName={transformedJobDetails.hospitalName}
            applicantsCount={transformedJobDetails.applicantsCount}
            hospitalLogo={transformedJobDetails.hospitalLogo}
            aboutTheRole={transformedJobDetails.aboutTheRole}
            requirements={transformedJobDetails.requirements}
            keySkills={transformedJobDetails.keySkills}
            matchPercentage={transformedJobDetails.matchPercentage}
            startDate={transformedJobDetails.startDate}
            shiftType={transformedJobDetails.shiftType}
            shiftSchedule={transformedJobDetails.shiftSchedule}
            locationName={transformedJobDetails.locationName}
            locationAddress={transformedJobDetails.locationAddress}
            currentStep={transformedJobDetails.currentStep}
            totalSteps={transformedJobDetails.totalSteps}
            nextStep={transformedJobDetails.nextStep}
          />
        ) : (
          <div className="flex items-center justify-center h-full">
            <p className="text-[#001a32]">Select a job to view details</p>
          </div>
        )}
      </div>
    </div>
  );
}
