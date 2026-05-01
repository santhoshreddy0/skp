"use client";

import { useCallback } from "react";

interface AnalyticsPayload {
  [key: string]: unknown;
}

export function usePromptBarAnalytics() {
  const track = useCallback((event: string, payload: AnalyticsPayload = {}) => {
    // Only send real analytics when enabled
    if (process.env.NEXT_PUBLIC_ENABLE_ANALYTICS === "1") {
      // Google Tag Manager
      if (
        typeof window !== "undefined" &&
        (window as unknown as { dataLayer?: unknown[] }).dataLayer
      ) {
        (window as unknown as { dataLayer: unknown[] }).dataLayer.push({
          event,
          ...payload,
        });
      }

      // Google Analytics
      if (
        typeof window !== "undefined" &&
        (
          window as unknown as {
            gtag?: (event: string, name: string, payload: unknown) => void;
          }
        ).gtag
      ) {
        (
          window as unknown as {
            gtag: (event: string, name: string, payload: unknown) => void;
          }
        ).gtag("event", event, payload);
      }
    }
  }, []);

  return { track };
}
