import type { AxiosResponse } from "axios";
import { apiClient } from "../client";
import type { UserProfile, UserResume } from "@app/types/auth";

export const userProfileAPI = {
  getUserProfile: async (): Promise<UserProfile> => {
    const { data } = await apiClient.get<UserProfile>("/user/profile");
    return data;
  },

  getUserResume: async (): Promise<UserResume> => {
    const { data } = await apiClient.get<UserResume>("/user/resume");
    return data;
  },
};

/**
 * GET /user/profile without rejecting on 401 — avoids AxiosError during onboarding
 * when session/DB are still reconciling. Uses validateStatus so the response is a
 * normal resolved promise for 200 and 401.
 */
export async function fetchUserProfileForOnboarding(): Promise<
  | { ok: true; data: UserProfile }
  | { ok: false; status: number; detail?: string }
> {
  const res = (await apiClient.get<UserProfile | { detail?: string }>(
    "/user/profile",
    {
      validateStatus: (status) => status === 200 || status === 401,
    },
  )) as AxiosResponse<UserProfile | { detail?: string }>;

  if (res.status === 401) {
    const data = res.data as { detail?: string };
    return { ok: false, status: 401, detail: data?.detail };
  }
  return { ok: true, data: res.data as UserProfile };
}
