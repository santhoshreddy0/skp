"use client";

import * as React from "react";
import { useState, useEffect } from "react";
import Image from "next/image";
import {
  JobUpdateCard,
  SavedMatchesExpandedCard,
  AppliedJobExpandedCard,
  JobUpdatesTabs,
} from "@components/ui/JobUpdateCards";
import { cn } from "@lib/utils";
import { useRouter } from "next/navigation";
import { useAuth } from "@app/lib/hooks/useAuth";
import { useLaptopDesktop } from "@app/lib/hooks/useResponsive";
import { jobUpdatesAPI } from "./services/job-updates-api";
import { formatSalary } from "./utils/formatters";
import {
  markJobAsAppliedForDemo,
  isJobAppliedForDemo,
} from "./utils/demo-applied-jobs";
import { useJobUpdatesData } from "./hooks/useJobUpdatesData";
import { useJobUpdatesScrollbar } from "./hooks/useJobUpdatesScrollbar";
import { useJobUpdatesSelection } from "./hooks/useJobUpdatesSelection";
import { JobUpdatesZeroState } from "./components/JobUpdatesZeroState";
import { StatisticsSection } from "./components/StatisticsSection";
import { AppliedJobsSection } from "./components/AppliedJobsSection";
import { SavedJobsSection } from "./components/SavedJobsSection";
import { MatchesSection } from "./components/MatchesSection";
import { SystemFeedbackToast } from "./components/SystemFeedbackToast";
import type { BetterMatchOption } from "@components/ui/JobUpdateCards";
import type {
  JobSmallCard,
  SavedMatchedJobSmallCard,
  JobExpandedCard,
  SavedMatchedJobExpandedCard,
} from "./types";

/**
 * Job Updates Component
 *
 * Displays job updates for the authenticated user with statistics and job listings.
 * Based on Figma design:
 * - Desktop: node-id=10542-19210
 * - Laptop: node-id=10139-6728
 *
 * Uses reusable UI primitives from @components/ui:
 * - JobUpdateCard for applied jobs list
 * - SavedMatchesExpandedCard for job details
 * - AppliedJobExpandedCard for applied job details
 */
export default function JobUpdates() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();

  const [activeTab, setActiveTab] = useState<"applied" | "saved" | "matches">(
    "applied",
  );

  // Store bannerTone for each saved job to match small card with expanded card
  const [savedJobBannerTones, setSavedJobBannerTones] = useState<
    Map<string, "green" | "blue" | "yellow">
  >(new Map());

  // Use selection hook for managing selected/hovered/expanded job IDs
  const {
    selectedJobId,
    setSelectedJobId,
    hoveredJobId,
    setHoveredJobId,
    expandedSavedJobId,
    setExpandedSavedJobId,
    expandedMatchJobId,
    setExpandedMatchJobId,
  } = useJobUpdatesSelection();

  // Use shared responsive hook only for passing screenSize to child components
  // Styling is handled via Tailwind breakpoint classes (2k: for >= 1920px)
  const { screenSize } = useLaptopDesktop();

  // State for system feedback toast
  const [showToast, setShowToast] = useState(false);
  const [dismissedJobIds, setDismissedJobIds] = useState<Set<string>>(
    new Set(),
  );
  const [undoJobId, setUndoJobId] = useState<string | null>(null);
  const [undoOption, setUndoOption] = useState<BetterMatchOption | null>(null);
  const [undoJobData, setUndoJobData] =
    useState<SavedMatchedJobSmallCard | null>(null);

  // Use authenticated user ID; guard when not signed in
  const userId = user?.user_id ?? "";

  // Use data fetching hook
  const {
    appliedJobs,
    savedJobs,
    matchTuningJobs,
    metrics,
    selectedJobDetails,
    expandedSavedJobDetails,
    expandedMatchJobDetails,
    isLoadingApplied,
    isLoadingSaved,
    isLoadingMatches,
    isLoadingMetrics,
    isLoadingJobDetails,
    error,
    setAppliedJobs,
    setSavedJobs,
    setMatchTuningJobs,
    setSelectedJobDetails,
    setExpandedSavedJobDetails,
    setExpandedMatchJobDetails,
    setError,
    setIsLoadingJobDetails,
  } = useJobUpdatesData(
    userId,
    activeTab,
    selectedJobId,
    expandedSavedJobId,
    expandedMatchJobId,
  );

  // Use scrollbar hook - pass screenSize instead of isLaptop
  const { leftCardsRef, scrollbarRef, scrollbarState } = useJobUpdatesScrollbar(
    {
      isLaptop: screenSize === "laptop",
      appliedJobsCount: appliedJobs.length,
      activeTab,
    },
  );

  // Clear expanded states when tab changes
  useEffect(() => {
    setExpandedSavedJobId(null);
    setExpandedMatchJobId(null);
  }, [activeTab, setExpandedSavedJobId, setExpandedMatchJobId]);

  // Auto-select first job if available and none selected (only for applied tab)
  useEffect(() => {
    if (
      activeTab === "applied" &&
      appliedJobs.length > 0 &&
      !selectedJobId &&
      appliedJobs[0]
    ) {
      setSelectedJobId(appliedJobs[0].job_id);
    }
  }, [activeTab, appliedJobs, selectedJobId, setSelectedJobId]);

  // Check if we should show zero state (no data from backend)
  // Show zero state when: on applied tab with no applied jobs, or on saved tab with no saved jobs
  // Don't show zero state while loading or on matches tab
  const showZeroState =
    !isLoadingApplied &&
    !isLoadingSaved &&
    activeTab !== "matches" &&
    ((activeTab === "applied" && appliedJobs.length === 0) ||
      (activeTab === "saved" && savedJobs.length === 0));

  // Form Factoring: Check viewport first, adapt layout
  // Mobile/Tablet: Full width, relative positioning, padding
  // Laptop: Fixed positioning with constraints
  // Desktop: Enhanced positioning and width
  const containerClasses = cn(
    // Mobile/Tablet: Full width with padding
    "relative w-full px-4 py-6",
    "laptop:px-6 laptop:py-8",
    // Laptop: Fixed positioning (default for >= 1024px)
    "desktop:absolute desktop:left-[112px] desktop:top-[48px] desktop:w-[1613px] desktop:min-w-0 desktop:max-w-[calc(100vw-112px)] desktop:px-0 desktop:py-0",
    // Desktop: Enhanced positioning
    "2k:left-[128px] 2k:w-[1712px] 2k:max-w-[calc(100vw-128px)]",
  );

  // Guard: require authenticated user for job updates (backend uses auth for user_id)
  if (!userId) {
    return (
      <div className={containerClasses} suppressHydrationWarning>
        <h1
          className="font-bold leading-[normal] text-[#001a32] text-[24px]"
          style={{ fontFamily: "var(--font-lexend), sans-serif" }}
        >
          Job Updates
        </h1>
        <p className="text-[#001a32] mt-4">Sign in to view your job updates.</p>
      </div>
    );
  }

  return (
    <div className={containerClasses} suppressHydrationWarning>
      {/* Blur Layers - Applied when showing zero state */}
      {/* Using only image 75 from Figma design - exact match */}
      {/* 
        TESTING PLACEHOLDERS - Adjust these values to fine-tune blur effect:
        - backdrop-blur-[15px] -> Change blur amount (e.g., 10px, 20px, 25px)
        - bg-[rgba(255,255,255,0.05)] -> Change overlay opacity (e.g., 0.02, 0.1, 0.15)
        - filter: "blur(20px)" -> Change content blur (e.g., "blur(10px)", "blur(30px)")
        - opacity: 0.3 -> Change content visibility (e.g., 0.2, 0.4, 0.5) - add to style if needed
      */}
      {showZeroState && (
        <>
          {/* Background Image Layer - Additional blur overlay (image 75) - matches Figma exactly */}
          <div
            className="absolute backdrop-blur-[15px] backdrop-filter bg-[rgba(255,255,255,0.05)] h-full left-0 top-0 w-full"
            style={{ zIndex: 4 }}
          />
        </>
      )}

      {/* Blur the JobUpdates content when showing zero state */}
      {/* The content should be visible but blurred - apply filter blur and opacity to content */}
      {/* Based on Figma: image 74 has opacity-20, so content should be at 20% opacity and blurred */}
      {/* Main container: vertical layout with gap */}
      <div
        className={cn(
          "relative w-full min-w-0 flex flex-col gap-[24px] 2k:gap-[32px]",
          showZeroState && "pointer-events-none",
        )}
        style={
          showZeroState ? { filter: "blur(20px)", opacity: 0.1 } : undefined
        }
      >
        {/* Title */}
        <h1
          className="font-bold leading-[normal] text-[#001a32] shrink-0 text-[24px]"
          style={{
            fontFamily: "var(--font-lexend), sans-serif",
            fontWeight: 700,
          }}
        >
          Job Updates
        </h1>

        {/* Top Half - Statistics Cards - Modular Component */}
        <StatisticsSection metrics={metrics} isLoading={isLoadingMetrics} />

        {/* Bottom Half - Tabs and Content */}
        <div className="flex flex-col gap-0 min-w-0 shrink-0 w-full desktop:2k:pr-[32px]">
          {/* Tabs - Responsive width */}
          <div className="flex flex-col gap-[8px] items-start mb-0 w-full desktop:w-[524px] shrink-0">
            <JobUpdatesTabs
              activeTab={activeTab}
              onTabChange={setActiveTab}
              appliedCount={appliedJobs.length}
              savedCount={savedJobs.length}
              matchesCount={matchTuningJobs.length}
            />
          </div>

          {/* Content Area - Modular Components */}
          {activeTab === "applied" && (
            <AppliedJobsSection
              appliedJobs={appliedJobs}
              selectedJobId={selectedJobId}
              selectedJobDetails={selectedJobDetails}
              hoveredJobId={hoveredJobId}
              screenSize={screenSize}
              isLoadingApplied={isLoadingApplied}
              isLoadingJobDetails={isLoadingJobDetails}
              onJobSelect={setSelectedJobId}
              onJobHover={setHoveredJobId}
              scrollbarState={scrollbarState}
              leftCardsRef={leftCardsRef}
              scrollbarRef={scrollbarRef}
            />
          )}

          {/* Saved Tab Content - Modular Component */}
          {activeTab === "saved" && (
            <SavedJobsSection
              savedJobs={savedJobs}
              screenSize={screenSize}
              isLoading={isLoadingSaved}
              appliedJobIds={new Set(appliedJobs.map((job) => job.job_id))}
              onRemove={async (jobId: string) => {
                try {
                  await jobUpdatesAPI.removeSavedJob(jobId, userId);
                  const response = await jobUpdatesAPI.getSavedJobs(userId);
                  setSavedJobs(response.jobs);
                  // Remove bannerTone when job is removed
                  setSavedJobBannerTones((prev) => {
                    const next = new Map(prev);
                    next.delete(jobId);
                    return next;
                  });
                } catch (err) {
                  console.error("Failed to remove job:", err);
                  setError("Failed to remove job");
                }
              }}
              onApply={async (jobId: string) => {
                try {
                  // Demo functionality: Mark job as applied for demo when apply button is clicked
                  markJobAsAppliedForDemo(jobId);

                  // Optimistically add job to appliedJobs if not already there
                  const jobToApply = savedJobs.find(
                    (job) => job.job_id === jobId,
                  );
                  if (
                    jobToApply &&
                    !appliedJobs.some((job) => job.job_id === jobId)
                  ) {
                    // Create a temporary applied job entry
                    const tempAppliedJob = {
                      job_id: jobToApply.job_id,
                      title: jobToApply.title,
                      progression_type: jobToApply.progression_type,
                      salary: jobToApply.salary,
                      salary_type: jobToApply.salary_type,
                      match_percentage: jobToApply.match_percentage,
                      employer_name: jobToApply.employer_name,
                      location_city: jobToApply.location_city,
                      location_state: jobToApply.location_state,
                      applied_ago_int: 0,
                      applied_ago_type: "hours" as const,
                    };
                    setAppliedJobs((prev) => [...prev, tempAppliedJob]);
                  }

                  await jobUpdatesAPI.applyToJob({ job_id: jobId });
                  const [appliedResponse, savedResponse] = await Promise.all([
                    jobUpdatesAPI.getAppliedJobs(userId),
                    jobUpdatesAPI.getSavedJobs(userId),
                  ]);
                  // Merge API response with optimistic update if job not yet in response
                  const hasJobInResponse = appliedResponse.jobs.some(
                    (job) => job.job_id === jobId,
                  );
                  if (!hasJobInResponse && jobToApply) {
                    // Keep the optimistic update if API hasn't returned it yet
                    setAppliedJobs((prev) => {
                      const optimisticJob = prev.find(
                        (job) => job.job_id === jobId,
                      );
                      if (optimisticJob) {
                        return [...appliedResponse.jobs, optimisticJob];
                      }
                      return appliedResponse.jobs;
                    });
                  } else {
                    setAppliedJobs(appliedResponse.jobs);
                  }
                  setSavedJobs(savedResponse.jobs);
                } catch (err) {
                  console.error("Failed to apply to job:", err);
                  setError("Failed to apply to job");
                  // Revert optimistic update on error
                  setAppliedJobs((prev) =>
                    prev.filter((job) => job.job_id !== jobId),
                  );
                }
              }}
              onExpand={(jobId: string) => {
                // Find the job to get its index for bannerTone
                const jobIndex = savedJobs.findIndex(
                  (job) => job.job_id === jobId,
                );
                if (jobIndex !== -1) {
                  const bannerTones: ("green" | "blue" | "yellow")[] = [
                    "green",
                    "yellow",
                    "blue",
                  ];
                  const bannerTone = bannerTones[jobIndex % bannerTones.length];
                  setSavedJobBannerTones((prev) => {
                    const next = new Map(prev);
                    next.set(jobId, bannerTone as "green" | "blue" | "yellow");
                    return next;
                  });
                }
                setExpandedSavedJobId(jobId);
              }}
            />
          )}
          {/* Matches Tab Content - Modular Component */}
          {activeTab === "matches" && (
            <MatchesSection
              matchTuningJobs={matchTuningJobs.filter(
                (job) =>
                  !("progress_bar" in job) &&
                  !dismissedJobIds.has("job_id" in job ? job.job_id : ""),
              )}
              screenSize={screenSize}
              isLoading={isLoadingMatches}
              appliedJobIds={new Set(appliedJobs.map((job) => job.job_id))}
              onDropdownSelect={async (jobId: string, option: string) => {
                console.log(
                  "JobUpdates: onDropdownSelect called with jobId:",
                  jobId,
                  "option:",
                  option,
                );
                try {
                  // Find the match_id for this job (we need to get it from the match-tuning data)
                  // For now, we'll use a placeholder match_id - in real implementation, this would come from the API
                  const matchId = "match_001"; // This should be retrieved from the job data

                  console.log("Saving match-tuning response...");
                  // Save the match-tuning response
                  await jobUpdatesAPI.saveMatchTuningResponse({
                    user_id: userId,
                    match_id: matchId,
                    option_id: option as BetterMatchOption,
                  });

                  console.log("Match-tuning response saved successfully");

                  // Find the job data before removing it (for undo functionality)
                  const jobToRemove = matchTuningJobs.find(
                    (job) => "job_id" in job && job.job_id === jobId,
                  ) as SavedMatchedJobSmallCard | undefined;

                  // Store for undo functionality
                  setUndoJobId(jobId);
                  setUndoOption(option as BetterMatchOption);
                  if (jobToRemove && "job_id" in jobToRemove) {
                    setUndoJobData(jobToRemove);
                  }

                  // Remove the card from the list
                  setDismissedJobIds((prev) => new Set(prev).add(jobId));

                  // Also remove from matchTuningJobs state
                  setMatchTuningJobs((prev) =>
                    prev.filter(
                      (job) => !("job_id" in job) || job.job_id !== jobId,
                    ),
                  );

                  // Show the toast
                  setShowToast(true);
                } catch (err) {
                  console.error("Failed to save match-tuning response:", err);
                  setError("Failed to save feedback");
                }
              }}
              onApply={async (jobId: string) => {
                try {
                  // Optimistically add job to appliedJobs if not already there
                  const jobToApply = matchTuningJobs.find(
                    (job) => "job_id" in job && job.job_id === jobId,
                  );
                  if (
                    jobToApply &&
                    "job_id" in jobToApply &&
                    !appliedJobs.some((job) => job.job_id === jobId)
                  ) {
                    // Create a temporary applied job entry
                    const tempAppliedJob = {
                      job_id: jobToApply.job_id,
                      title: jobToApply.title,
                      progression_type: jobToApply.progression_type,
                      salary: jobToApply.salary,
                      salary_type: jobToApply.salary_type,
                      match_percentage: jobToApply.match_percentage,
                      employer_name: jobToApply.employer_name,
                      location_city: jobToApply.location_city,
                      location_state: jobToApply.location_state,
                      applied_ago_int: 0,
                      applied_ago_type: "hours" as const,
                    };
                    setAppliedJobs((prev) => [...prev, tempAppliedJob]);
                  }

                  await jobUpdatesAPI.applyToJob({ job_id: jobId });
                  const [appliedResponse, savedResponse] = await Promise.all([
                    jobUpdatesAPI.getAppliedJobs(userId),
                    jobUpdatesAPI.getSavedJobs(userId),
                  ]);
                  // Merge API response with optimistic update if job not yet in response
                  const hasJobInResponse = appliedResponse.jobs.some(
                    (job) => job.job_id === jobId,
                  );
                  if (
                    !hasJobInResponse &&
                    jobToApply &&
                    "job_id" in jobToApply
                  ) {
                    // Keep the optimistic update if API hasn't returned it yet
                    const optimisticJob = appliedJobs.find(
                      (job) => job.job_id === jobId,
                    );
                    if (optimisticJob) {
                      appliedResponse.jobs.push(optimisticJob);
                    }
                  }
                  setAppliedJobs(appliedResponse.jobs);
                  setSavedJobs(savedResponse.jobs);
                } catch (err) {
                  console.error("Failed to apply to job:", err);
                  setError("Failed to apply to job");
                  // Revert optimistic update on error
                  setAppliedJobs((prev) =>
                    prev.filter((job) => job.job_id !== jobId),
                  );
                }
              }}
              onExpand={setExpandedMatchJobId}
            />
          )}

          {/* Expanded Saved Job Modal */}
          {expandedSavedJobId &&
            activeTab === "saved" &&
            expandedSavedJobDetails &&
            expandedSavedJobDetails.job_id === expandedSavedJobId && (
              <div
                className="fixed inset-0 z-50 flex items-center justify-center 2k:p-6"
                role="dialog"
                aria-modal="true"
                aria-label="Saved job details"
                onClick={() => setExpandedSavedJobId(null)}
              >
                <div className="absolute inset-0 bg-black/40" />
                <div
                  className="relative max-h-[90vh] overflow-auto w-[884px] 2k:w-[1080px]"
                  onClick={(e) => e.stopPropagation()}
                >
                  <SavedMatchesExpandedCard
                    size={screenSize}
                    jobTitle={expandedSavedJobDetails.title}
                    hospitalName={
                      expandedSavedJobDetails.hospital_name ||
                      expandedSavedJobDetails.employer_name
                    }
                    matchPercentage={expandedSavedJobDetails.match_percentage}
                    locationName={expandedSavedJobDetails.location_city}
                    locationAddress={`${expandedSavedJobDetails.location_city}, ${expandedSavedJobDetails.location_state}`}
                    salary={`${formatSalary(
                      expandedSavedJobDetails.salary,
                      expandedSavedJobDetails.salary_type,
                    )}`}
                    bannerTone={
                      savedJobBannerTones.get(expandedSavedJobId) || "green"
                    }
                    aboutTheRole={expandedSavedJobDetails.description.join(" ")}
                    requirements={expandedSavedJobDetails.requirements.map(
                      (req) => ({
                        title: req.title,
                        items: req.value ? [req.title] : [],
                      }),
                    )}
                    keySkills={expandedSavedJobDetails.key_skills.map(
                      (skill) => ({
                        name: skill.title,
                        matched: skill.value,
                      }),
                    )}
                    startDate={expandedSavedJobDetails.start_date}
                    shiftType={expandedSavedJobDetails.shift_type}
                    shiftSchedule={expandedSavedJobDetails.shift_permanence}
                    postedTime="Recently"
                    isApplied={isJobAppliedForDemo(
                      expandedSavedJobDetails.job_id,
                    )}
                    onApply={async () => {
                      try {
                        const jobId = expandedSavedJobDetails.job_id;

                        // Demo functionality: Mark job as applied for demo when apply button is clicked
                        markJobAsAppliedForDemo(jobId);

                        // Optimistically add job to appliedJobs if not already there
                        if (!appliedJobs.some((job) => job.job_id === jobId)) {
                          const tempAppliedJob = {
                            job_id: expandedSavedJobDetails.job_id,
                            title: expandedSavedJobDetails.title,
                            progression_type:
                              expandedSavedJobDetails.progression_type,
                            salary: expandedSavedJobDetails.salary,
                            salary_type: expandedSavedJobDetails.salary_type,
                            match_percentage:
                              expandedSavedJobDetails.match_percentage,
                            employer_name:
                              expandedSavedJobDetails.employer_name,
                            location_city:
                              expandedSavedJobDetails.location_city,
                            location_state:
                              expandedSavedJobDetails.location_state,
                            applied_ago_int: 0,
                            applied_ago_type: "hours" as const,
                          };
                          setAppliedJobs((prev) => [...prev, tempAppliedJob]);
                        }

                        await jobUpdatesAPI.applyToJob({
                          job_id: jobId,
                        });
                        // Refresh both applied and saved jobs lists, and refetch expanded job details
                        const [
                          appliedResponse,
                          savedResponse,
                          updatedJobDetails,
                        ] = await Promise.all([
                          jobUpdatesAPI.getAppliedJobs(userId),
                          jobUpdatesAPI.getSavedJobs(userId),
                          jobUpdatesAPI.getSavedJobDetails(
                            expandedSavedJobId,
                            userId,
                          ),
                        ]);
                        // Merge API response with optimistic update if job not yet in response
                        const hasJobInResponse = appliedResponse.jobs.some(
                          (job) => job.job_id === jobId,
                        );
                        if (!hasJobInResponse) {
                          // Keep the optimistic update if API hasn't returned it yet
                          setAppliedJobs((prev) => {
                            const optimisticJob = prev.find(
                              (job) => job.job_id === jobId,
                            );
                            if (optimisticJob) {
                              return [...appliedResponse.jobs, optimisticJob];
                            }
                            return appliedResponse.jobs;
                          });
                        } else {
                          setAppliedJobs(appliedResponse.jobs);
                        }
                        setSavedJobs(savedResponse.jobs);
                        setExpandedSavedJobDetails(updatedJobDetails);
                        // Keep modal open so user can see "Applied" state
                        // Stay on the current tab (saved)
                      } catch (err) {
                        console.error("Failed to apply:", err);
                        setError("Failed to apply to job");
                        // Revert optimistic update on error
                        setAppliedJobs((prev) =>
                          prev.filter(
                            (job) =>
                              job.job_id !== expandedSavedJobDetails.job_id,
                          ),
                        );
                      }
                    }}
                  />
                </div>
              </div>
            )}

          {/* Expanded Match Job Modal */}
          {expandedMatchJobId &&
            activeTab === "matches" &&
            expandedMatchJobDetails &&
            expandedMatchJobDetails.job_id === expandedMatchJobId && (
              <div
                className="fixed inset-0 z-50 flex items-center justify-center 2k:p-6"
                role="dialog"
                aria-modal="true"
                aria-label="Match job details"
                onClick={() => setExpandedMatchJobId(null)}
              >
                <div className="absolute inset-0 bg-black/40" />
                <div
                  className="relative max-h-[90vh] overflow-auto w-[884px] 2k:w-[1080px]"
                  onClick={(e) => e.stopPropagation()}
                >
                  <SavedMatchesExpandedCard
                    size={screenSize}
                    jobTitle={expandedMatchJobDetails.title}
                    hospitalName={
                      expandedMatchJobDetails.hospital_name ||
                      expandedMatchJobDetails.employer_name
                    }
                    matchPercentage={expandedMatchJobDetails.match_percentage}
                    locationName={expandedMatchJobDetails.location_city}
                    locationAddress={`${expandedMatchJobDetails.location_city}, ${expandedMatchJobDetails.location_state}`}
                    salary={`${formatSalary(
                      expandedMatchJobDetails.salary,
                      expandedMatchJobDetails.salary_type,
                    )}`}
                    salaryType={expandedMatchJobDetails.salary_type || "yr"}
                    aboutTheRole={expandedMatchJobDetails.description.join(" ")}
                    requirements={expandedMatchJobDetails.requirements.map(
                      (req) => ({
                        title: req.title,
                        items: req.value ? [req.title] : [],
                      }),
                    )}
                    keySkills={expandedMatchJobDetails.key_skills
                      .map((skill) => ({
                        name: skill.title,
                        matched: skill.value,
                      }))
                      .sort((a, b) => {
                        // true values come first (return -1), false values come last (return 1)
                        if (a.matched && !b.matched) return -1;
                        if (!a.matched && b.matched) return 1;
                        return 0; // Keep original order for items with same matched value
                      })}
                    startDate={expandedMatchJobDetails.start_date}
                    shiftType={expandedMatchJobDetails.shift_type}
                    shiftSchedule={expandedMatchJobDetails.shift_permanence}
                    postedTime="Recently"
                    isApplied={appliedJobs.some(
                      (j) => j.job_id === expandedMatchJobDetails.job_id,
                    )}
                    onApply={async () => {
                      try {
                        const jobId = expandedMatchJobDetails.job_id;

                        // Optimistically add job to appliedJobs if not already there
                        if (!appliedJobs.some((job) => job.job_id === jobId)) {
                          const tempAppliedJob = {
                            job_id: expandedMatchJobDetails.job_id,
                            title: expandedMatchJobDetails.title,
                            progression_type:
                              expandedMatchJobDetails.progression_type,
                            salary: expandedMatchJobDetails.salary,
                            salary_type: expandedMatchJobDetails.salary_type,
                            match_percentage:
                              expandedMatchJobDetails.match_percentage,
                            employer_name:
                              expandedMatchJobDetails.employer_name,
                            location_city:
                              expandedMatchJobDetails.location_city,
                            location_state:
                              expandedMatchJobDetails.location_state,
                            applied_ago_int: 0,
                            applied_ago_type: "hours" as const,
                          };
                          setAppliedJobs((prev) => [...prev, tempAppliedJob]);
                        }

                        await jobUpdatesAPI.applyToJob({
                          job_id: jobId,
                        });
                        // Refresh applied jobs and match-tuning jobs lists, and refetch expanded job details
                        const [
                          appliedResponse,
                          matchTuningResponse,
                          updatedJobDetails,
                        ] = await Promise.all([
                          jobUpdatesAPI.getAppliedJobs(userId),
                          jobUpdatesAPI.getMatchTuning(userId),
                          jobUpdatesAPI.getSavedJobDetails(
                            expandedMatchJobId,
                            userId,
                          ),
                        ]);
                        // Merge API response with optimistic update if job not yet in response
                        const hasJobInResponse = appliedResponse.jobs.some(
                          (job) => job.job_id === jobId,
                        );
                        if (!hasJobInResponse) {
                          // Keep the optimistic update if API hasn't returned it yet
                          setAppliedJobs((prev) => {
                            const optimisticJob = prev.find(
                              (job) => job.job_id === jobId,
                            );
                            if (optimisticJob) {
                              return [...appliedResponse.jobs, optimisticJob];
                            }
                            return appliedResponse.jobs;
                          });
                        } else {
                          setAppliedJobs(appliedResponse.jobs);
                        }
                        setMatchTuningJobs(matchTuningResponse);
                        setExpandedMatchJobDetails(updatedJobDetails);
                        // Keep modal open so user can see "Applied" state
                        // Stay on the current tab (matches)
                      } catch (err) {
                        console.error("Failed to apply:", err);
                        setError("Failed to apply to job");
                        // Revert optimistic update on error
                        setAppliedJobs((prev) =>
                          prev.filter(
                            (job) =>
                              job.job_id !== expandedMatchJobDetails.job_id,
                          ),
                        );
                      }
                    }}
                  />
                </div>
              </div>
            )}
        </div>
      </div>
      {/* End of blurred content wrapper */}

      {/* Centered Zero State Modal - Shows when no data */}
      {showZeroState && (
        <JobUpdatesZeroState isLaptop={screenSize === "laptop"} />
      )}

      {/* System Feedback Toast */}
      {showToast && (
        <SystemFeedbackToast
          message="Your feedback was sent. We'll show you better Job Matches based on your feedback."
          undoLabel="Undo"
          onUndo={() => {
            if (undoJobId && undoJobData) {
              console.log("Undo: Restoring job", undoJobId);
              // Restore the card by removing it from dismissed list
              setDismissedJobIds((prev) => {
                const next = new Set(prev);
                next.delete(undoJobId);
                return next;
              });
              // Restore the job to matchTuningJobs
              setMatchTuningJobs((prev) => {
                // Check if job already exists
                const exists = prev.some(
                  (job) => "job_id" in job && job.job_id === undoJobId,
                );
                if (!exists) {
                  return [...prev, undoJobData];
                }
                return prev;
              });
              // Clear undo state
              setUndoJobId(null);
              setUndoOption(null);
              setUndoJobData(null);
            }
            setShowToast(false);
          }}
          onDismiss={() => setShowToast(false)}
          autoHideDuration={3000}
        />
      )}
    </div>
  );
}
