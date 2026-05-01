import { TALENTIX_ONBOARDING_PATH } from "@app/lib/talentix-onboarding-path";

export type TalentOnboardingMode = "max" | "lite";

/** Legacy session key — no longer written; kept for one-off cleanup if present. */
export const SCREENING_SIGNUP_STORAGE_KEY = "screening_signup_context";

/** Full screening JSON from email link — slug, token, branding (authPage + verify-email / video-resume). */
export const SCREENING_CTX_STORAGE_KEY = "screening_ctx";

/**
 * NOTE (temporary for dev rollout):
 * Mode fallback must NOT be controlled via env. We keep onboarding mode
 * URL/storage-driven so tenant-based signup/login behaves consistently by link.
 *
 * TODO: Re-enable env fallback only if product requirements need global default
 * mode per deployment again.
 */
// const RAW = process.env.NEXT_PUBLIC_TALENT_ONBOARDING_MODE?.toLowerCase();

export function getTalentOnboardingMode(): TalentOnboardingMode {
  // NOTE: Env-based lite/max fallback intentionally disabled.
  // if (RAW === "lite") return "lite";
  return "max";
}

function hasScreeningCtxSlugInLocalStorage(): boolean {
  try {
    const raw = window.localStorage.getItem(SCREENING_CTX_STORAGE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as { slug?: string };
    return typeof parsed?.slug === "string" && Boolean(parsed.slug.trim());
  } catch {
    return false;
  }
}

/** True when screening email payload is stored (lite onboarding path). */
export function hasScreeningSignupContextInStorage(): boolean {
  if (typeof window === "undefined") return false;
  return hasScreeningCtxSlugInLocalStorage();
}

/** Redirect target after auth when screening context exists — forces lite resolution without env flags. */
export function onboardingHrefWhenScreeningStorage(): string {
  return hasScreeningSignupContextInStorage()
    ? `${TALENTIX_ONBOARDING_PATH}?talentOnboarding=lite`
    : TALENTIX_ONBOARDING_PATH;
}

/** Screening: onboarding complete → hub with screening preflight auto-open. */
export const screeningReturningCandidatePath =
  "/video-resume/hub?openScreening=1" as const;

/** Max onboarding complete → video-resume hub (primary app landing). */
export const videoResumeHubPath = "/video-resume/hub" as const;

/** Context-aware video resume entry after onboarding/auth completion. */
export function contextVideoResumeEntryPath(): string {
  return hasScreeningSignupContextInStorage()
    ? screeningReturningCandidatePath
    : videoResumeHubPath;
}

/**
 * After session is established: incomplete onboarding → onboarding (lite when screening storage);
 * screening + onboarding complete → `/video-resume/hub?openScreening=1`; otherwise → `/video-resume/hub`.
 */
export function postAuthRedirectPath(hasCompletedOnboarding: boolean): string {
  if (!hasCompletedOnboarding) {
    return onboardingHrefWhenScreeningStorage();
  }
  return contextVideoResumeEntryPath();
}

/** Client-only: resolves lite vs max for the onboarding route. */
export function resolveTalentOnboardingMode(
  searchParams: Pick<URLSearchParams, "get"> | null | undefined,
): TalentOnboardingMode {
  const modeParam = searchParams?.get("mode")?.toLowerCase();
  if (
    modeParam === "screening_signup" ||
    modeParam === "screening_login" ||
    modeParam === "screening"
  ) {
    return "lite";
  }

  const screeningFlag =
    searchParams?.get("screening") === "1" ||
    searchParams?.get("screening")?.toLowerCase() === "true" ||
    searchParams?.get("talentScreening")?.toLowerCase() === "true";

  if (screeningFlag) return "lite";

  // Hiring-manager / shared screening query hints
  const managerEntry =
    searchParams?.get("entry")?.toLowerCase() === "manager" ||
    searchParams?.get("source")?.toLowerCase() === "hiring_manager" ||
    searchParams?.get("videoResumeScreening")?.toLowerCase() === "true";
  if (managerEntry) return "lite";

  // Auth flow strips query params on /auth and then redirects to /onboarding.
  // Stored screening_ctx (slug) → lite.
  if (typeof window !== "undefined") {
    try {
      if (hasScreeningCtxSlugInLocalStorage()) {
        return "lite";
      }
    } catch {
      // Ignore malformed storage payload and continue with normal resolution.
    }
  }

  const override = searchParams?.get("talentOnboarding")?.toLowerCase();
  if (override === "lite") return "lite";
  if (override === "max") return "max";

  return getTalentOnboardingMode();
}
