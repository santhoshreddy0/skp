"use client";

/**
 * Responsive Test Page for Job Updates Component
 *
 * This page tests the JobUpdates component with proper responsive design:
 * - Laptop-first approach (base styles for < 1920px, then 2k: for >= 1920px)
 * - No fixed positioning or absolute positioning
 * - Container-based layouts with max-width constraints
 * - Proper use of flexbox (1D) and grid (2D) layouts
 *
 * Once this is working properly, it can be moved to the authenticated folder
 * as the main Job Updates page.
 */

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
import { jobUpdatesAPI } from "@app/features/webapp/job-updates/services/job-updates-api";
import { formatSalary } from "@app/features/webapp/job-updates/utils/formatters";
import { useJobUpdatesData } from "@app/features/webapp/job-updates/hooks/useJobUpdatesData";
import { useJobUpdatesScrollbar } from "@app/features/webapp/job-updates/hooks/useJobUpdatesScrollbar";
import { useJobUpdatesSelection } from "@app/features/webapp/job-updates/hooks/useJobUpdatesSelection";
import { JobUpdatesZeroState } from "@app/features/webapp/job-updates/components/JobUpdatesZeroState";
import { StatisticsSection } from "@app/features/webapp/job-updates/components/StatisticsSection";
import { AppliedJobsSection } from "@app/features/webapp/job-updates/components/AppliedJobsSection";
import { SavedJobsSection } from "@app/features/webapp/job-updates/components/SavedJobsSection";
import { MatchesSection } from "@app/features/webapp/job-updates/components/MatchesSection";
import { NavigationBar } from "@app/features/webapp/components/nav-bar";
import type {
  JobSmallCard,
  SavedMatchedJobSmallCard,
  JobExpandedCard,
  SavedMatchedJobExpandedCard,
} from "@app/features/webapp/job-updates/types";

/**
 * Responsive Job Updates Component
 *
 * Refactored to follow laptop-first responsive design principles:
 * - Base styles target laptop screens (< 1920px)
 * - Desktop styles (>= 1920px) use 2k: breakpoint
 * - Container-based layouts with max-width constraints
 * - No fixed positioning or absolute positioning
 */
function ResponsiveJobUpdates() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();

  const [activeTab, setActiveTab] = useState<"applied" | "saved" | "matches">(
    "applied",
  );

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

  // Use authenticated user ID (same pattern as main Job Updates page)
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

  // Responsive container: laptop-first with max-width constraints
  // Mobile/Tablet: Full width with padding
  // Laptop: Constrained width, centered
  // Desktop: Larger max-width
  const containerClasses = cn(
    // Base (Mobile/Tablet): Full width with padding
    "w-full px-4 py-6",
    // Laptop: Constrained width, centered, no fixed positioning
    "desktop:max-w-[1280px] desktop:mx-auto desktop:px-6",
    // Desktop: Larger max-width
    "2k:max-w-[1712px] 2k:px-8",
  );

  return (
    <div className={containerClasses} suppressHydrationWarning>
      {/* Blur Layers - Applied when showing zero state */}
      {showZeroState && (
        <>
          {/* Background Image Layer - Additional blur overlay */}
          <div
            className="absolute inset-0 backdrop-blur-[15px] backdrop-filter bg-[rgba(255,255,255,0.05)]"
            style={{ zIndex: 4 }}
          />
        </>
      )}

      {/* Main container: vertical layout with gap */}
      <div
        className={cn(
          "relative w-full min-w-0 flex flex-col gap-6 2k:gap-8",
          showZeroState && "pointer-events-none",
        )}
        style={
          showZeroState ? { filter: "blur(20px)", opacity: 0.1 } : undefined
        }
      >
        {/* Title */}
        <h1
          className="font-bold leading-[normal] text-[#001a32] shrink-0 text-xl 2k:text-2xl"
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
        <div className="flex flex-col gap-0 min-w-0 shrink-0 w-full">
          {/* Tabs - Responsive width */}
          <div className="flex flex-col gap-2 items-start mb-0 w-full desktop:w-auto shrink-0">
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
                } catch (err) {
                  console.error("Failed to remove job:", err);
                  setError("Failed to remove job");
                }
              }}
              onApply={async (jobId: string) => {
                try {
                  await jobUpdatesAPI.applyToJob({ job_id: jobId });
                  const [appliedResponse, savedResponse] = await Promise.all([
                    jobUpdatesAPI.getAppliedJobs(userId),
                    jobUpdatesAPI.getSavedJobs(userId),
                  ]);
                  setAppliedJobs(appliedResponse.jobs);
                  setSavedJobs(savedResponse.jobs);
                } catch (err) {
                  console.error("Failed to apply to job:", err);
                  setError("Failed to apply to job");
                }
              }}
              onExpand={setExpandedSavedJobId}
            />
          )}

          {/* Matches Tab Content - Modular Component */}
          {activeTab === "matches" && (
            <MatchesSection
              matchTuningJobs={matchTuningJobs}
              screenSize={screenSize}
              isLoading={isLoadingMatches}
              appliedJobIds={new Set(appliedJobs.map((job) => job.job_id))}
              onApply={async (jobId: string) => {
                try {
                  await jobUpdatesAPI.applyToJob({ job_id: jobId });
                  const [appliedResponse, savedResponse] = await Promise.all([
                    jobUpdatesAPI.getAppliedJobs(userId),
                    jobUpdatesAPI.getSavedJobs(userId),
                  ]);
                  setAppliedJobs(appliedResponse.jobs);
                  setSavedJobs(savedResponse.jobs);
                } catch (err) {
                  console.error("Failed to apply to job:", err);
                  setError("Failed to apply to job");
                }
              }}
              onExpand={setExpandedMatchJobId}
              onDropdownSelect={() => {}}
            />
          )}

          {/* Expanded Saved Job Modal */}
          {expandedSavedJobId &&
            activeTab === "saved" &&
            expandedSavedJobDetails && (
              <div
                className="fixed inset-0 z-50 flex items-center justify-center p-4 2k:p-6"
                role="dialog"
                aria-modal="true"
                aria-label="Saved job details"
                onClick={() => setExpandedSavedJobId(null)}
              >
                <div className="absolute inset-0 bg-black/40" />
                <div
                  className="relative max-h-[90vh] overflow-auto w-full max-w-[884px] 2k:max-w-[1084px]"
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
                    )}k/yr`}
                    bannerTone="green"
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
                    onApply={async () => {
                      try {
                        await jobUpdatesAPI.applyToJob({
                          job_id: expandedSavedJobDetails.job_id,
                        });
                        setExpandedSavedJobId(null);
                        // Refresh applied jobs
                        const response =
                          await jobUpdatesAPI.getAppliedJobs(userId);
                        setAppliedJobs(response.jobs);
                        setActiveTab("applied");
                      } catch (err) {
                        console.error("Failed to apply:", err);
                        setError("Failed to apply to job");
                      }
                    }}
                  />
                </div>
              </div>
            )}

          {/* Expanded Match Job Modal */}
          {expandedMatchJobId &&
            activeTab === "matches" &&
            expandedMatchJobDetails && (
              <div
                className="fixed inset-0 z-50 flex items-center justify-center p-4 2k:p-6"
                role="dialog"
                aria-modal="true"
                aria-label="Match job details"
                onClick={() => setExpandedMatchJobId(null)}
              >
                <div className="absolute inset-0 bg-black/40" />
                <div
                  className="relative max-h-[90vh] overflow-auto w-full max-w-[884px] 2k:max-w-[1084px]"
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
                    )}k/yr`}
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
                    onApply={async () => {
                      try {
                        await jobUpdatesAPI.applyToJob({
                          job_id: expandedMatchJobDetails.job_id,
                        });
                        setExpandedMatchJobId(null);
                        // Refresh applied jobs
                        const response =
                          await jobUpdatesAPI.getAppliedJobs(userId);
                        setAppliedJobs(response.jobs);
                        setActiveTab("applied");
                      } catch (err) {
                        console.error("Failed to apply:", err);
                        setError("Failed to apply to job");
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
    </div>
  );
}

/**
 * Test Page Component
 *
 * Wraps the responsive Job Updates component with navigation
 */
export default function JobUpdatesResponsiveTestPage() {
  return (
    <div className="min-h-screen bg-[#FCFCFC]">
      <NavigationBar />
      {/* Main container - responsive padding and max-width */}
      <main className="relative w-full py-6 2k:py-8">
        <ResponsiveJobUpdates />
      </main>
    </div>
  );
}
