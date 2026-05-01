/** Decoded JSON from screening email link `payload` query (base64url). */

export type ScreeningSignupBranding = {
  company_display_name: string;
  logo_url: string;
  favicon_url: string | null;
  primary_color: string;
  secondary_color: string | null;
  custom_font_url: string | null;
};

export type ScreeningSignupPayload = {
  slug: string;
  email: string;
  tenant_id: string | null;
  screening_header: string;
  branding: ScreeningSignupBranding;
  video_resume_mode: string;
  expires_at: string;
  token: string;
};

/**
 * Decode `payload` query value: base64url → JSON.
 * Returns null on malformed input or missing required fields.
 */
export function decodeScreeningPayloadFromSearchParam(
  raw: string,
): ScreeningSignupPayload | null {
  try {
    const trimmed = raw.trim();
    if (!trimmed) return null;
    const base64 = trimmed.replace(/-/g, "+").replace(/_/g, "/");
    const pad = base64.length % 4;
    const padded = pad ? base64 + "=".repeat(4 - pad) : base64;
    const json = atob(padded);
    const parsed = JSON.parse(json) as unknown;
    if (!parsed || typeof parsed !== "object") return null;
    const o = parsed as Record<string, unknown>;
    if (typeof o.slug !== "string" || !o.slug.trim()) return null;
    if (typeof o.email !== "string") return null;
    const branding = o.branding;
    if (!branding || typeof branding !== "object") return null;
    const b = branding as Record<string, unknown>;
    if (typeof b.logo_url !== "string" || !b.logo_url.trim()) return null;
    if (typeof b.company_display_name !== "string") return null;
    return parsed as ScreeningSignupPayload;
  } catch {
    return null;
  }
}
