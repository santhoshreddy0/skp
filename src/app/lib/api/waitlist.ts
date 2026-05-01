import { apiClient } from "./client";

export interface WaitlistSignupRequest {
  first_name: string;
  last_name: string;
  email: string;
  current_role: string;
  dream_role: string;
  source?: string;
}

export interface WaitlistSignupResponse {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  current_job_role: string;
  dream_role: string;
  source: string;
  device_type: string | null;
  user_agent: string | null;
  created_at: string;
  updated_at: string;
}

export async function submitWaitlistSignup(
  data: WaitlistSignupRequest,
): Promise<WaitlistSignupResponse> {
  const response = await apiClient.post<WaitlistSignupResponse>(
    "/waitlist",
    data,
  );
  return response.data;
}
