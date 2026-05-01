import { apiClient } from "../client";

export type TenantBrandingResponse = {
  company_display_name: string;
  logo_url: string;
  favicon_url: string | null;
  primary_color: string;
  secondary_color: string | null;
  custom_font_url: string | null;
};

export type ResolveScreeningRequest = {
  short_code: string;
  token: string;
};

export type ResolveScreeningResponse = {
  screening_request_id: string;
  role_title?: string | null;
  question_count?: number | null;
  // Account-existence + verification flags surfaced from
  // user_authentication via the backend. Drives the "strict existing email
  // must not enter signup" gate at /screen and as a defense-in-depth check
  // inside the signup form.
  account_exists?: boolean;
  account_email_verified?: boolean | null;
  // Decoded JWT context — backend mirror of what the SPA used to derive
  // locally. Lets the SPA reuse a single source of truth for screening
  // state and skip a second round-trip.
  candidate_email?: string | null;
  tenant_id?: string | null;
  video_resume_mode?: string | null;
  expires_at?: string | null;
};

export const screeningsAPI = {
  resolveScreening: async (
    payload: ResolveScreeningRequest,
  ): Promise<ResolveScreeningResponse> => {
    const { data } = await apiClient.post("/screenings/resolve", payload);
    return data as ResolveScreeningResponse;
  },
  getTenantBranding: async (
    tenantId: string,
  ): Promise<TenantBrandingResponse> => {
    const { data } = await apiClient.get(
      `/screenings/tenant-branding/${encodeURIComponent(tenantId)}`,
    );
    return data as TenantBrandingResponse;
  },
};
