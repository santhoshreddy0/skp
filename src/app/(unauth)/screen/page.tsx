"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  type ScreeningSignupPayload,
  type ScreeningSignupBranding,
} from "@app/features/webapp/onboarding/config/screening-signup-payload";
import { SCREENING_CTX_STORAGE_KEY } from "@app/features/webapp/onboarding/config/talent-onboarding-mode";
import { screeningsAPI } from "@app/lib/api/endpoints/screenings";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function toBase64(base64Url: string): string {
  const b64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
  return b64 + "=".repeat((4 - (b64.length % 4)) % 4);
}

function decodeJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const middle = toBase64(parts[1] ?? "");
    return JSON.parse(atob(middle)) as Record<string, unknown>;
  } catch {
    return null;
  }
}

function asTrimmedString(v: unknown): string {
  return typeof v === "string" ? v.trim() : "";
}

function buildBaseBranding(
  payload: Record<string, unknown>,
): ScreeningSignupBranding {
  const rawBranding =
    payload.branding && typeof payload.branding === "object"
      ? (payload.branding as Record<string, unknown>)
      : {};
  const companyDisplayName =
    asTrimmedString(rawBranding.company_display_name) ||
    asTrimmedString(payload.org) ||
    "Pivotor";
  const logoUrl =
    asTrimmedString(rawBranding.logo_url) || "/Institution_Logo.svg";
  return {
    company_display_name: companyDisplayName,
    logo_url: logoUrl,
    favicon_url: asTrimmedString(rawBranding.favicon_url) || null,
    primary_color: asTrimmedString(rawBranding.primary_color) || "#001A32",
    secondary_color: asTrimmedString(rawBranding.secondary_color) || null,
    custom_font_url: asTrimmedString(rawBranding.custom_font_url) || null,
  };
}

export default function ScreeningEntryPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  React.useEffect(() => {
    const ctx = asTrimmedString(searchParams.get("ctx"));
    const token = asTrimmedString(searchParams.get("t"));
    if (!ctx || !token) {
      router.replace("/auth?error=invalid");
      return;
    }

    const payload = decodeJwtPayload(token);
    if (!payload) {
      router.replace("/auth?error=invalid");
      return;
    }

    const exp = Number(payload.exp ?? 0);
    if (exp && Date.now() >= exp * 1000) {
      router.replace("/auth?error=expired");
      return;
    }

    const email =
      asTrimmedString(payload.email) || asTrimmedString(payload.tid);
    if (!email) {
      router.replace("/auth?error=invalid");
      return;
    }

    const tenantId =
      asTrimmedString(payload.tenant_id) || asTrimmedString(payload.tenantId);
    const roleTitle =
      asTrimmedString(payload.role_title) || asTrimmedString(payload.role);
    const baseBranding = buildBaseBranding(payload);
    const screeningHeader =
      asTrimmedString(payload.screening_header) ||
      (roleTitle ? `Screening for ${roleTitle}` : "Screening");
    const expiresAt =
      asTrimmedString(payload.expires_at) ||
      (exp ? new Date(exp * 1000).toISOString() : "");

    const screeningCtx: ScreeningSignupPayload = {
      slug: asTrimmedString(payload.slug) || ctx,
      email,
      tenant_id: tenantId || null,
      screening_header: screeningHeader,
      branding: baseBranding,
      video_resume_mode: asTrimmedString(payload.video_resume_mode) || "video",
      expires_at: expiresAt,
      token,
    };

    // Per directive: pre-auth, the JWT + screening context live in
    // sessionStorage (tab-scoped). They are promoted to localStorage only
    // after authentication + email verification, by
    // resolveAndPersistScreeningRequestId() in lib/screening/screening-storage.
    // Legacy line that wrote to localStorage pre-auth:
    //   localStorage.setItem(SCREENING_CTX_STORAGE_KEY, JSON.stringify(finalCtx));
    const persistAndRedirect = async (finalCtx: ScreeningSignupPayload) => {
      sessionStorage.setItem(
        SCREENING_CTX_STORAGE_KEY,
        JSON.stringify(finalCtx),
      );

      // Strict signup gate (Issue 3): pre-resolve via backend so we know
      // whether the email already has an account, then route accordingly.
      // Existing → /auth?mode=screening_login. New → screening_signup.
      // Resolve failure / 422 (e.g. token without screening_request_id)
      // falls back to signup so the flow doesn't dead-end.
      try {
        const resolved = await screeningsAPI.resolveScreening({
          short_code: finalCtx.slug,
          token: finalCtx.token,
        });
        if (resolved?.account_exists === true) {
          router.replace("/auth?mode=screening_login");
          return;
        }
      } catch (err) {
        console.warn(
          "[screen] resolve pre-check failed; routing to signup",
          err,
        );
      }
      router.replace("/auth?mode=screening_signup");
    };

    if (tenantId && UUID_RE.test(tenantId)) {
      void screeningsAPI
        .getTenantBranding(tenantId)
        .then((branding) => {
          void persistAndRedirect({
            ...screeningCtx,
            // Precedence: role/org from payload, logo from DB.
            branding: {
              ...screeningCtx.branding,
              logo_url: branding.logo_url || screeningCtx.branding.logo_url,
            },
          });
        })
        .catch(() => {
          void persistAndRedirect(screeningCtx);
        });
      return;
    }

    void persistAndRedirect(screeningCtx);
  }, [router, searchParams]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-white px-4">
      <p className="text-sm font-[family-name:var(--font-be-vietnam-pro)] text-[#001A32]">
        Preparing your screening...
      </p>
    </div>
  );
}
