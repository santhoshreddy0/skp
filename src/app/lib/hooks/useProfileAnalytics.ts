import { useState, useEffect } from "react";
import { apiClient } from "@app/lib/api/client";
import type { ProfileAnalytics } from "@app/types/auth";

interface UseProfileAnalyticsResult {
  analytics: ProfileAnalytics | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useProfileAnalytics(): UseProfileAnalyticsResult {
  const [analytics, setAnalytics] = useState<ProfileAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const placeholderAnalytics: ProfileAnalytics = {
    top_performer: 0,
    present_title: "",
    market_rate_percentage: 0,
    hospital_matches_percentage: 0,
    clinician_demand_percentage: 0,
    _id: "",
    user_id: "",
    created_at: "",
    updated_at: "",
  };

  const fetchAnalytics = async () => {
    setIsLoading(true);
    setError(null);
    try {
      // Backend GET /profile/analytics/me returns 410 (removed); placeholder until replaced.
      // Uncomment below if the endpoint is restored.
      // const response = await apiClient.get<ProfileAnalytics>(
      //   "/profile/analytics/me",
      // );
      // setAnalytics(response.data);
      setAnalytics(placeholderAnalytics);
    } catch (err) {
      console.error("[useProfileAnalytics] Error:", err);
      setAnalytics(placeholderAnalytics);
      setError(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  return {
    analytics,
    isLoading,
    error,
    refetch: fetchAnalytics,
  };
}
