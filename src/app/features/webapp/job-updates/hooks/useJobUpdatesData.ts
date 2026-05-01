/**
 * Custom hook for managing job updates data fetching
 * Consolidates all API calls and state management for job updates feature
 */

import { useState, useEffect } from "react";
import { jobUpdatesAPI } from "../services/job-updates-api";
import type {
  JobSmallCard,
  SavedMatchedJobSmallCard,
  SavedMatchedJobExpandedCard,
  JobExpandedCard,
  JobUpdatesMetricsResponse,
} from "../types";

type ActiveTab = "applied" | "saved" | "matches";

export function useJobUpdatesData(
  userId: string,
  activeTab: ActiveTab,
  selectedJobId: string | null,
  expandedSavedJobId: string | null,
  expandedMatchJobId: string | null,
) {
  // API Data State
  const [appliedJobs, setAppliedJobs] = useState<JobSmallCard[]>([]);
  const [savedJobs, setSavedJobs] = useState<SavedMatchedJobSmallCard[]>([]);
  const [matchTuningJobs, setMatchTuningJobs] = useState<
    (SavedMatchedJobSmallCard | SavedMatchedJobExpandedCard)[]
  >([]);
  const [metrics, setMetrics] = useState<JobUpdatesMetricsResponse | null>(
    null,
  );
  const [selectedJobDetails, setSelectedJobDetails] =
    useState<JobExpandedCard | null>(null);
  const [expandedSavedJobDetails, setExpandedSavedJobDetails] =
    useState<SavedMatchedJobExpandedCard | null>(null);
  const [expandedMatchJobDetails, setExpandedMatchJobDetails] =
    useState<SavedMatchedJobExpandedCard | null>(null);

  // Loading and Error States
  const [isLoadingApplied, setIsLoadingApplied] = useState(false);
  const [isLoadingSaved, setIsLoadingSaved] = useState(false);
  const [isLoadingMatches, setIsLoadingMatches] = useState(false);
  const [isLoadingMetrics, setIsLoadingMetrics] = useState(false);
  const [isLoadingJobDetails, setIsLoadingJobDetails] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch all data on mount: metrics, applied jobs, saved jobs, and matches
  useEffect(() => {
    if (!userId) return;

    const fetchAllData = async () => {
      // Set all loading states to true at the start
      setIsLoadingMetrics(true);
      setIsLoadingApplied(true);
      setIsLoadingSaved(true);
      setIsLoadingMatches(true);
      setError(null);

      // Fetch all APIs in parallel for better performance
      const [metricsData, appliedResponse, savedResponse, matchTuningResponse] =
        await Promise.allSettled([
          jobUpdatesAPI.getMetrics(userId),
          jobUpdatesAPI.getAppliedJobs(userId),
          jobUpdatesAPI.getSavedJobs(userId),
          jobUpdatesAPI.getMatchTuning(userId),
        ]);

      // Handle metrics
      if (metricsData.status === "fulfilled") {
        setMetrics(metricsData.value);
      } else {
        console.error("Failed to fetch metrics:", metricsData.reason);
        setError("Failed to load metrics");
      }
      setIsLoadingMetrics(false);

      // Handle applied jobs
      if (appliedResponse.status === "fulfilled") {
        setAppliedJobs(appliedResponse.value.jobs);
      } else {
        console.error("Failed to fetch applied jobs:", appliedResponse.reason);
        setError("Failed to load applied jobs");
        setAppliedJobs([]);
      }
      setIsLoadingApplied(false);

      // Handle saved jobs
      if (savedResponse.status === "fulfilled") {
        setSavedJobs(savedResponse.value.jobs);
      } else {
        console.error("Failed to fetch saved jobs:", savedResponse.reason);
        setError("Failed to load saved jobs");
        setSavedJobs([]);
      }
      setIsLoadingSaved(false);

      // Handle match-tuning jobs
      if (matchTuningResponse.status === "fulfilled") {
        setMatchTuningJobs(matchTuningResponse.value);
      } else {
        console.error(
          "Failed to fetch match-tuning jobs:",
          matchTuningResponse.reason,
        );
        setError("Failed to load match-tuning jobs");
        setMatchTuningJobs([]);
      }
      setIsLoadingMatches(false);
    };

    fetchAllData();
  }, [userId]);

  // Fetch selected applied job details when selectedJobId changes
  useEffect(() => {
    if (!userId || !selectedJobId || activeTab !== "applied") return;

    const fetchJobDetails = async () => {
      setIsLoadingJobDetails(true);
      try {
        const jobDetails = await jobUpdatesAPI.getAppliedJobDetails(
          selectedJobId,
          userId,
        );
        setSelectedJobDetails(jobDetails);
      } catch (err) {
        console.error("Failed to fetch job details:", err);
        setError("Failed to load job details");
        setSelectedJobDetails(null);
      } finally {
        setIsLoadingJobDetails(false);
      }
    };

    fetchJobDetails();
  }, [userId, selectedJobId, activeTab]);

  // Fetch expanded saved job details when expandedSavedJobId changes
  useEffect(() => {
    if (!userId || !expandedSavedJobId || activeTab !== "saved") return;

    const fetchSavedJobDetails = async () => {
      try {
        const jobDetails = await jobUpdatesAPI.getSavedJobDetails(
          expandedSavedJobId,
          userId,
        );
        setExpandedSavedJobDetails(jobDetails);
      } catch (err) {
        console.error("Failed to fetch saved job details:", err);
        setError("Failed to load saved job details");
        setExpandedSavedJobDetails(null);
      }
    };

    fetchSavedJobDetails();
  }, [userId, expandedSavedJobId, activeTab]);

  // Fetch expanded match job details when expandedMatchJobId changes
  useEffect(() => {
    if (!userId || !expandedMatchJobId || activeTab !== "matches") return;

    const fetchMatchJobDetails = async () => {
      try {
        // Find the job in matchTuningJobs to get its match_id
        const job = matchTuningJobs.find(
          (j) => "job_id" in j && j.job_id === expandedMatchJobId,
        );

        if (job && "job_id" in job) {
          // This is a small card, we need to fetch full details
          const jobDetails = await jobUpdatesAPI.getSavedJobDetails(
            expandedMatchJobId,
            userId,
          );
          setExpandedMatchJobDetails(jobDetails);
        }
      } catch (err) {
        console.error("Failed to fetch match job details:", err);
        setError("Failed to load match job details");
        setExpandedMatchJobDetails(null);
      }
    };

    fetchMatchJobDetails();
  }, [userId, expandedMatchJobId, activeTab, matchTuningJobs]);

  return {
    // Data
    appliedJobs,
    savedJobs,
    matchTuningJobs,
    metrics,
    selectedJobDetails,
    expandedSavedJobDetails,
    expandedMatchJobDetails,
    // Loading states
    isLoadingApplied,
    isLoadingSaved,
    isLoadingMatches,
    isLoadingMetrics,
    isLoadingJobDetails,
    error,
    // Setters for manual updates
    setAppliedJobs,
    setSavedJobs,
    setMatchTuningJobs,
    setSelectedJobDetails,
    setExpandedSavedJobDetails,
    setExpandedMatchJobDetails,
    setError,
    setIsLoadingJobDetails,
  };
}
