import {
  ONBOARDING_WORKSPACE_SESSION_STORAGE_KEY,
  talentIntakeAPI,
} from "@app/lib/api/endpoints/talentIntake";

export type PrepareWorkspaceResult =
  | { ok: true; workspace_session_id: string; reused: boolean }
  | { ok: false; error: string };

/**
 * Ensures a workspace session id exists for downstream API calls.
 *
 * Per directive: workspace creation runs after EVERY successful session-login
 * (organic + screening, lite + max, fresh + returning). Never skipped.
 *
 * Returns a typed result instead of throwing, so callers can branch on
 * `ok=false` to surface a user-visible warning while still letting the auth
 * redirect proceed (workspace failure must not block authentication itself).
 */
export async function prepareOnboardingWorkspaceSession(): Promise<PrepareWorkspaceResult> {
  if (typeof window === "undefined") {
    return { ok: false, error: "window unavailable (SSR)" };
  }
  const existing = sessionStorage.getItem(
    ONBOARDING_WORKSPACE_SESSION_STORAGE_KEY,
  );
  if (existing && existing.trim()) {
    return { ok: true, workspace_session_id: existing.trim(), reused: true };
  }
  let lastError: unknown = null;
  const maxAttempts = 3;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      const init = await talentIntakeAPI.initWorkspaceSession();
      sessionStorage.setItem(
        ONBOARDING_WORKSPACE_SESSION_STORAGE_KEY,
        init.workspace_session_id,
      );
      return {
        ok: true,
        workspace_session_id: init.workspace_session_id,
        reused: false,
      };
    } catch (err) {
      lastError = err;
      if (attempt < maxAttempts) {
        const delayMs = 250 * attempt;
        await new Promise((resolve) => window.setTimeout(resolve, delayMs));
      }
    }
  }
  const message =
    lastError instanceof Error
      ? lastError.message
      : typeof lastError === "string"
        ? lastError
        : "Failed to initialize workspace session";
  return { ok: false, error: message };
}
