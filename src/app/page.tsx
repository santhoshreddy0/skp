"use client";

import { useAuth } from "@app/lib/hooks/useAuth";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

// In waitlist-only mode, redirect to waitlist pages
const isWaitlistOnly = process.env.NEXT_PUBLIC_APP_MODE === "production";

export default function HomePage() {
  const router = useRouter();

  // Always call useAuth (hooks must be called unconditionally)
  const auth = useAuth();

  // Use auth values only in full app mode
  const isAuthenticated = isWaitlistOnly ? false : auth.isAuthenticated;
  const isLoading = isWaitlistOnly ? false : auth.isLoading;

  useEffect(() => {
    if (isWaitlistOnly) {
      // In waitlist mode, immediately redirect without auth check
      router.push("/waitlist-campaign");
    } else if (!isLoading) {
      // In full app mode, redirect based on auth status
      if (isAuthenticated) {
        router.push("/career");
      } else {
        router.push("/campaign");
      }
    }
  }, [isAuthenticated, isLoading, router]);

  return (
    <div className="flex h-screen items-center justify-center">
      <div className="text-lg">Loading...</div>
    </div>
  );
}
