import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";

import { SIGNUP_VERIFY_PENDING_TOKEN_KEY } from "@app/lib/auth/signup-verify-storage";
import { getAuthInstance } from "@app/lib/firebase";

// API requests go through Nginx proxy at /api/* in production
// This makes requests same-origin, allowing simpler cookie handling (SameSite=Lax)
// In development, falls back to direct backend URL

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "/api";

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

// ──────────────────────────────────────────────────────────
// REQUEST INTERCEPTOR (Bearer token + CSRF)
// When NEXT_PUBLIC_API_URL points at :8000, the session cookie may not be sent
// cross-origin; FastAPI still accepts Authorization: Bearer <Firebase ID token>.
// Order matches talentIntake getAuthRequestConfig: Redux pending → sessionStorage
// (kept after session-login for email signup so /prompt-bar/.../init still gets a JWT)
// → Firebase getIdToken().
// Redux store is lazy-imported here to avoid a circular dependency:
// client → store → authSlice → authAPI → client.
// ──────────────────────────────────────────────────────────
apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    if (typeof window !== "undefined") {
      const headers = config.headers ?? {};
      const h = headers as Record<string, string>;
      const existing = h.Authorization ?? h.authorization;
      if (!existing) {
        let bearer: string | null | undefined;
        try {
          const mod = await import("@app/lib/redux/store");
          bearer = mod.store.getState().auth.pendingToken ?? null;
        } catch {
          bearer = undefined;
        }
        if (!bearer && typeof sessionStorage !== "undefined") {
          bearer = sessionStorage.getItem(SIGNUP_VERIFY_PENDING_TOKEN_KEY);
        }
        if (bearer) {
          h.Authorization = `Bearer ${bearer}`;
          config.headers = headers;
        } else {
          try {
            const auth = getAuthInstance();
            if (auth) {
              // Wait for Firebase to restore persisted session; without this,
              // early GET /auth/me runs with currentUser === null and 401s.
              await auth.authStateReady();
              const user = auth.currentUser;
              if (user) {
                const idToken = await user.getIdToken();
                h.Authorization = `Bearer ${idToken}`;
                config.headers = headers;
              }
            }
          } catch {
            /* ignore */
          }
        }
      }
    }

    // Only attach CSRF token for non-GET requests
    if (config.method !== "get") {
      const csrfToken = getCookie("csrf_token");
      if (csrfToken && config.headers) {
        config.headers["X-CSRF-Token"] = csrfToken;
      }
    }

    return config;
  },
  (error: AxiosError) => Promise.reject(error),
);

// ──────────────────────────────────────────────────────────
// RESPONSE INTERCEPTOR (handle 401 errors)
// ──────────────────────────────────────────────────────────
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Session expired - clear token
      if (typeof window !== "undefined") {
        localStorage.removeItem("auth_token");

        const currentPath = window.location.pathname;
        const currentSearch = window.location.search;

        // Public paths that don't require authentication
        const publicPaths = [
          "/campaign",
          "/career-unauth",
          "/login",
          "/signup",
          "/auth", // Email login returns 401 for bad credentials — must not session-redirect
          "/design-system", // Design system pages for testing
          "/video-resume", // Unauth video resume page
          "/onboarding", // Onboarding (dev preview or post-login; GET /auth/me may 401)
          "/onboarding-preview",
        ];
        const isPublicPath = publicPaths.some((path) =>
          currentPath.startsWith(path),
        );

        // Don't redirect if:
        // 1. We're already on the home page with session_expired=true (prevent loop)
        // 2. We're on a public path that doesn't require auth
        // 3. We're already on the home page
        const isAlreadyOnHomeWithSessionExpired =
          currentPath === "/" && currentSearch.includes("session_expired=true");
        const isAlreadyOnHome = currentPath === "/";

        if (
          !isPublicPath &&
          !isAlreadyOnHomeWithSessionExpired &&
          !isAlreadyOnHome
        ) {
          // Only redirect if we're not already on a public page or home page
          window.location.href = "/?session_expired=true";
        }
      }
    }
    return Promise.reject(error);
  },
);

// ──────────────────────────────────────────────────────────
// HELPER: Get cookie value
// ──────────────────────────────────────────────────────────
// Update getCookie function
function getCookie(name: string): string | undefined {
  if (typeof document === "undefined") return undefined;

  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);

  if (parts.length === 2) {
    const cookieValue = parts.pop()?.split(";").shift();
    return cookieValue;
  }

  return undefined;
}
