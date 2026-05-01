import { useState, useEffect } from "react";
import { apiClient } from "@app/lib/api/client";
import type { UserResume } from "@app/types/auth";

interface UseUserResumeResult {
  resume: UserResume | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useUserResume(): UseUserResumeResult {
  const [resume, setResume] = useState<UserResume | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchResume = async () => {
    setIsLoading(true);
    setError(null);
    try {
      console.log("[useUserResume] Fetching resume...");
      const response = await apiClient.get<UserResume>("/user/resume");
      console.log("[useUserResume] Success:", response.data);
      setResume(response.data);
    } catch (err) {
      console.error("[useUserResume] Error:", err);
      const errorMessage =
        err && typeof err === "object" && "response" in err
          ? (err as { response?: { data?: { detail?: string } } }).response
              ?.data?.detail || "Failed to fetch resume"
          : "Failed to fetch resume";
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchResume();
  }, []);

  return {
    resume,
    isLoading,
    error,
    refetch: fetchResume,
  };
}
