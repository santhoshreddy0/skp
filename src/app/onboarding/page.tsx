"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@app/lib/hooks/useAuth";
import { ChatNotificationProvider } from "@context/ChatNotificationContext";
import {
  LiteOnboardingFlow,
  OnboardingFlow,
  resolveTalentOnboardingMode,
} from "@app/features/webapp/onboarding";

function OnboardingPageContent() {
  const isDev = process.env.NODE_ENV === "development";
  const searchParams = useSearchParams();
  const onboardingMode = useMemo(
    () => resolveTalentOnboardingMode(searchParams),
    [searchParams],
  );
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const allowCheckRef = useRef(false);

  useEffect(() => {
    const t = setTimeout(() => {
      allowCheckRef.current = true;
    }, 1);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (isDev) return;
    if (onboardingMode === "lite") return;
    if (allowCheckRef.current && !isLoading && !isAuthenticated) {
      router.push("/career-unauth");
    }
  }, [isDev, onboardingMode, isLoading, isAuthenticated, router]);

  if (isDev) {
    return onboardingMode === "lite" ? (
      <LiteOnboardingFlow />
    ) : (
      <OnboardingFlow />
    );
  }

  if (onboardingMode === "lite") {
    return <LiteOnboardingFlow />;
  }

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <ChatNotificationProvider>
      <OnboardingFlow />
    </ChatNotificationProvider>
  );
}

export default function OnboardingPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center">
          <div className="text-lg">Loading...</div>
        </div>
      }
    >
      <OnboardingPageContent />
    </Suspense>
  );
}
