import { SCREENING_CTX_STORAGE_KEY } from "@app/features/webapp/onboarding/config/talent-onboarding-mode";
import type { UserProfile } from "@app/types/auth";

export function firstNameFromProfileFullName(
  fullName: string | null | undefined,
): string {
  const t = (fullName ?? "").trim();
  if (!t) return "there";
  const w = t.split(/\s+/)[0] ?? t;
  if (!w) return "there";
  return w.charAt(0).toUpperCase() + w.slice(1);
}

/**
 * Role line for screening preflight client: profile title, else parsed screening_ctx header.
 */
export function resolveScreeningPreflightRoleTitle(
  profile: UserProfile | null | undefined,
): string {
  const fromProfile = profile?.current_role_title?.trim();
  if (fromProfile) return fromProfile;
  if (typeof window === "undefined") return "Your role";
  try {
    const raw = window.localStorage.getItem(SCREENING_CTX_STORAGE_KEY);
    if (!raw) return "Your role";
    const p = JSON.parse(raw) as { screening_header?: string };
    const h =
      typeof p.screening_header === "string" ? p.screening_header.trim() : "";
    const m = /^screening for (.+)$/i.exec(h);
    if (m?.[1]?.trim()) return m[1].trim();
    if (h) return h;
  } catch {
    // ignore malformed storage
  }
  return "Your role";
}
