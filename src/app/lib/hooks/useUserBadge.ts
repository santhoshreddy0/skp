import { useState, useEffect } from "react";
import { apiClient } from "@app/lib/api/client";
import type { UserBadge } from "@app/types/auth";

interface UseUserBadgeResult {
  badge: UserBadge | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useUserBadge(): UseUserBadgeResult {
  const [badge, setBadge] = useState<UserBadge | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBadge = async () => {
    setIsLoading(true);
    setError(null);
    try {
      console.log("[useUserBadge] Fetching badge...");
      const response = await apiClient.get<UserBadge>("/user/badge");
      console.log("[useUserBadge] Success:", response.data);
      setBadge(response.data);
    } catch (err) {
      console.error("[useUserBadge] Error:", err);
      const errorMessage =
        err && typeof err === "object" && "response" in err
          ? (err as { response?: { data?: { detail?: string } } }).response
              ?.data?.detail || "Failed to fetch badge"
          : "Failed to fetch badge";
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBadge();
  }, []);

  return {
    badge,
    isLoading,
    error,
    refetch: fetchBadge,
  };
}
