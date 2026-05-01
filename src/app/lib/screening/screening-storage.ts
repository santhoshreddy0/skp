import { SCREENING_CTX_STORAGE_KEY } from "@app/features/webapp/onboarding/config/talent-onboarding-mode";
import {
  screeningsAPI,
  type ResolveScreeningResponse,
} from "@app/lib/api/endpoints/screenings";

export const SCREENING_REQUEST_ID_STORAGE_KEY = "sr_id";

/** localStorage holds the encrypted JWT once the user has authenticated +
 * verified email. Pre-auth, the JWT lives in `sessionStorage` only (set by
 * /screen page) and is promoted here by the post-auth resolve helper. */
export const SCREENING_JWT_STORAGE_KEY = "screening_jwt";

/** localStorage holds the full backend-decoded payload from /screenings/resolve
 * once the user has authenticated. Lets the video-resume hub preflight pick up
 * screening_request_id, role_title, video_resume_mode, etc. without a second
 * round-trip. */
export const SCREENING_RESOLVED_STORAGE_KEY = "screening_resolved";

export function readScreeningRequestIdFromStorage(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const direct = localStorage
      .getItem(SCREENING_REQUEST_ID_STORAGE_KEY)
      ?.trim();
    if (direct) return direct;
    const raw = localStorage.getItem(SCREENING_CTX_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { screening_id?: string };
    const sid =
      typeof parsed.screening_id === "string" ? parsed.screening_id.trim() : "";
    return sid || null;
  } catch {
    return null;
  }
}

/** Helper: read the screening_ctx from either sessionStorage (pre-auth) or
 * localStorage (post-auth fallback for older sessions). Pre-auth /screen
 * writes to sessionStorage; older code wrote to localStorage, so this
 * checks both for compatibility. */
function readScreeningCtxFromAnyStorage(): {
  raw: string | null;
  parsed: Record<string, unknown> | null;
  origin: "session" | "local" | null;
} {
  if (typeof window === "undefined") {
    return { raw: null, parsed: null, origin: null };
  }
  try {
    const fromSession = sessionStorage.getItem(SCREENING_CTX_STORAGE_KEY);
    if (fromSession) {
      return {
        raw: fromSession,
        parsed: JSON.parse(fromSession) as Record<string, unknown>,
        origin: "session",
      };
    }
  } catch {
    /* fall through */
  }
  try {
    const fromLocal = localStorage.getItem(SCREENING_CTX_STORAGE_KEY);
    if (fromLocal) {
      return {
        raw: fromLocal,
        parsed: JSON.parse(fromLocal) as Record<string, unknown>,
        origin: "local",
      };
    }
  } catch {
    /* fall through */
  }
  return { raw: null, parsed: null, origin: null };
}

/**
 * Resolve the screening_request_id (and full decoded payload) from a stored
 * `screening_ctx` (slug + token) by calling `POST /screenings/resolve`, then
 * persist:
 *   - sr_id (screening_request_id) → localStorage
 *   - encrypted JWT → localStorage["screening_jwt"]
 *   - full decoded payload (backend mirror) → localStorage["screening_resolved"]
 *
 * Per directive: the JWT and decoded payload only live in localStorage AFTER
 * authentication + email verification — callers gate on that.
 *
 * Returns the typed resolve response when successful, or `null` when there is
 * no screening_ctx, the resolve fails, or the response is missing critical
 * fields. Safe to call unconditionally; it no-ops without a stored ctx.
 */
export async function resolveAndPersistScreeningRequestId(): Promise<ResolveScreeningResponse | null> {
  if (typeof window === "undefined") return null;
  try {
    const ctx = readScreeningCtxFromAnyStorage();
    if (!ctx.parsed) return null;
    const shortCode =
      typeof ctx.parsed.slug === "string" ? ctx.parsed.slug.trim() : "";
    const token =
      typeof ctx.parsed.token === "string" ? ctx.parsed.token.trim() : "";
    if (!shortCode || !token) return null;

    // Skip the round-trip when we already have a cached resolved payload —
    // the screening_request_id alone isn't enough since the full decoded
    // payload is now expected. If only `sr_id` is cached (legacy clients),
    // fall through to a fresh resolve so the new keys get populated.
    let cachedResolved: ResolveScreeningResponse | null = null;
    try {
      const cachedRaw = localStorage.getItem(SCREENING_RESOLVED_STORAGE_KEY);
      if (cachedRaw) {
        cachedResolved = JSON.parse(cachedRaw) as ResolveScreeningResponse;
      }
    } catch {
      cachedResolved = null;
    }
    if (cachedResolved && cachedResolved.screening_request_id) {
      return cachedResolved;
    }

    const resolved = await screeningsAPI.resolveScreening({
      short_code: shortCode,
      token,
    });
    if (!resolved?.screening_request_id) return null;

    // Persist all three keys (sr_id, screening_jwt, screening_resolved).
    localStorage.setItem(
      SCREENING_REQUEST_ID_STORAGE_KEY,
      resolved.screening_request_id,
    );
    localStorage.setItem(SCREENING_JWT_STORAGE_KEY, token);
    localStorage.setItem(
      SCREENING_RESOLVED_STORAGE_KEY,
      JSON.stringify(resolved),
    );

    // Mirror the resolved screening_id back into the screening_ctx so legacy
    // code that reads it from there keeps working. Write to whichever
    // storage held the original ctx so we don't unintentionally promote a
    // pre-auth sessionStorage value into localStorage.
    try {
      const merged = JSON.stringify({
        ...ctx.parsed,
        screening_id: resolved.screening_request_id,
      });
      if (ctx.origin === "session") {
        sessionStorage.setItem(SCREENING_CTX_STORAGE_KEY, merged);
      } else {
        localStorage.setItem(SCREENING_CTX_STORAGE_KEY, merged);
      }
    } catch {
      /* ignore */
    }

    return resolved;
  } catch (err) {
    console.warn("resolveAndPersistScreeningRequestId failed", err);
    return null;
  }
}
