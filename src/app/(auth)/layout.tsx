"use client";

import { useAuth } from "@app/lib/hooks/useAuth";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { ChatNotificationProvider } from "@context/ChatNotificationContext";
import { ONBOARDING_WORKSPACE_SESSION_STORAGE_KEY } from "@app/lib/api/endpoints/talentIntake";
import { apiClient } from "@app/lib/api/client";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const allowCheckRef = useRef(false);
  useEffect(() => {
    // Added 1ms delay before allowing redirect check
    const timeout = setTimeout(() => {
      allowCheckRef.current = true;
    }, 1);

    return () => clearTimeout(timeout);
  }, []);

  useEffect(() => {
    // If Redux says not authenticated, redirect
    if (allowCheckRef.current && !isLoading && !isAuthenticated) {
      router.push("/career-unauth");
    }
  }, [isAuthenticated, isLoading, router]);

  // Close the HTX workspace session when the user closes the tab / window
  // or navigates away from the app. We use `pagehide` (more reliable than
  // `beforeunload`, especially on mobile/iOS Safari) and dispatch via
  // `navigator.sendBeacon` — the only API guaranteed to deliver during
  // unload. We deliberately do NOT listen on `visibilitychange=hidden`
  // because that fires on benign tab switches; closing the workspace on
  // tab switch would destroy state the user is about to come back to.
  // The htx-services TTL covers the edge case where pagehide doesn't fire
  // (e.g. mobile Safari force-kill).
  useEffect(() => {
    if (typeof window === "undefined") return;
    const handlePageHide = () => {
      let workspaceSessionId: string | null = null;
      try {
        workspaceSessionId =
          sessionStorage.getItem(ONBOARDING_WORKSPACE_SESSION_STORAGE_KEY) ??
          null;
      } catch {
        return;
      }
      if (!workspaceSessionId) return;
      const base = String(apiClient.defaults.baseURL ?? "").replace(/\/$/, "");
      const url = base
        ? `${base}/api/v1/prompt-bar/sessions/close`
        : "/api/v1/prompt-bar/sessions/close";
      try {
        const blob = new Blob(
          [JSON.stringify({ workspace_session_id: workspaceSessionId })],
          { type: "application/json" },
        );
        const ok = navigator.sendBeacon(url, blob);
        if (!ok) {
          // Beacon refused (rare; browser quota). Best-effort fetch with
          // keepalive so the request survives the unload.
          void fetch(url, {
            method: "POST",
            credentials: "include",
            keepalive: true,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              workspace_session_id: workspaceSessionId,
            }),
          }).catch(() => {
            /* ignore */
          });
        }
      } catch {
        /* ignore — unload path must never throw */
      }
    };
    window.addEventListener("pagehide", handlePageHide);
    return () => {
      window.removeEventListener("pagehide", handlePageHide);
    };
  }, []);

  // Show loading state while checking auth
  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  // If not authenticated, don't render children (will redirect)
  if (!isAuthenticated) {
    return null;
  }

  // User is authenticated, render protected pages
  return <ChatNotificationProvider>{children}</ChatNotificationProvider>;
}
