import { useState, useEffect } from "react";
import { apiClient } from "@app/lib/api/client";
import type { UserProfile } from "@app/types/auth";
import { useAuth } from "@app/lib/hooks/useAuth";

interface UseUserProfileResult {
  profile: UserProfile | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

function placeholderProfile(fullName: string, email: string): UserProfile {
  return {
    user_id: "",
    full_name: fullName,
    profile_picture: "",
    is_verified: false,
    current_role_title: null,
    location_city: "",
    location_zip: "",
    phone_number: "",
    email,
    linkedin_url: "",
    instagram: "",
  };
}

// Cache so nav and other components get name immediately when profile was already fetched
let cachedProfile: UserProfile | null = null;

// Dedupe: one in-flight request shared by all useUserProfile() callers (NavBar, CareerMap, etc.)
let profileFetchPromise: Promise<UserProfile | null> | null = null;

export function useUserProfile(): UseUserProfileResult {
  const { user, isAuthenticated } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(
    () => cachedProfile,
  );
  const [isLoading, setIsLoading] = useState(!cachedProfile);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = async () => {
    if (!isAuthenticated) {
      setIsLoading(false);
      setError(null);
      setProfile(cachedProfile);
      return;
    }

    if (profileFetchPromise) {
      try {
        const data = await profileFetchPromise;
        setProfile(data);
      } catch {
        setProfile(cachedProfile);
      } finally {
        setIsLoading(false);
      }
      return;
    }

    if (!cachedProfile) setIsLoading(true);
    setError(null);
    profileFetchPromise = (async (): Promise<UserProfile | null> => {
      try {
        console.log("[useUserProfile] Fetching profile...");
        const response = await apiClient.get<UserProfile>("/user/profile");
        console.log("[useUserProfile] Success:", response.data);
        cachedProfile = response.data;
        setProfile(cachedProfile);
        return cachedProfile;
      } catch (err) {
        console.error("[useUserProfile] Error:", err);
        const status =
          err && typeof err === "object" && "response" in err
            ? (err as { response?: { status?: number } }).response?.status
            : 0;
        if (status === 401) {
          // Not authenticated yet (or session expired) is handled by auth flows,
          // so avoid surfacing this as a hard profile error.
          cachedProfile = null;
          setProfile(null);
          setError(null);
          return null;
        }
        // 404 = no profile yet (e.g. new user); use placeholder so UI does not break
        const fallback = placeholderProfile(
          user?.full_name ?? "",
          user?.email_id ?? "",
        );
        cachedProfile = fallback;
        setProfile(fallback);
        setError(null);
        return fallback;
      } finally {
        profileFetchPromise = null;
        setIsLoading(false);
      }
    })();
  };

  useEffect(() => {
    void fetchProfile();
  }, [isAuthenticated]);

  const refetch = () => {
    profileFetchPromise = null;
    return fetchProfile();
  };

  return {
    profile,
    isLoading,
    error,
    refetch,
  };
}
