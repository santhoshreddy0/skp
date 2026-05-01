"use client";

import { useAuth } from "@app/lib/hooks/useAuth";
import { useAppSelector } from "@app/lib/redux/hooks";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function UnauthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, isLoading } = useAuth();
  const hasCompletedOnboarding = useAppSelector(
    (state) => state.auth.hasCompletedOnboarding,
  );
  const router = useRouter();

  useEffect(() => {
    // Only redirect if authenticated AND onboarding complete
    if (!isLoading && isAuthenticated && hasCompletedOnboarding) {
      router.push("/career");
    }
  }, [isAuthenticated, hasCompletedOnboarding, isLoading, router]);

  return <>{children}</>;
}
