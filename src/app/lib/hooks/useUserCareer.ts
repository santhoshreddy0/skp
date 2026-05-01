import { useState, useEffect } from "react";
import { apiClient } from "@app/lib/api/client";
import type { UserCareer } from "@app/types/auth";

interface UseUserCareerResult {
  career: UserCareer | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useUserCareer(): UseUserCareerResult {
  const [career, setCareer] = useState<UserCareer | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCareer = async () => {
    setIsLoading(true);
    setError(null);
    try {
      console.log("[useUserCareer] Fetching career...");
      const response = await apiClient.get<UserCareer>("/user/career");
      console.log("[useUserCareer] Success:", response.data);
      setCareer(response.data);
    } catch (err) {
      console.error("[useUserCareer] Error:", err);
      const status =
        err && typeof err === "object" && "response" in err
          ? (err as { response?: { status?: number } }).response?.status
          : 0;
      // Backend returns 404 when no career history; treat as empty data and let UI show empty state
      if (status === 404) {
        setCareer({
          email: "",
          career_history: { completed: [], present: [] },
          activated_career_paths: [],
        });
        setError(null);
      } else {
        const errorMessage =
          err && typeof err === "object" && "response" in err
            ? (err as { response?: { data?: { detail?: string } } }).response
                ?.data?.detail || "Failed to fetch career"
            : "Failed to fetch career";
        setError(errorMessage);
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCareer();
  }, []);

  return {
    career,
    isLoading,
    error,
    refetch: fetchCareer,
  };
}
