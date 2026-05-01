"use client";

import * as React from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useAuth } from "@app/lib/hooks/useAuth";
import { NavigationBar } from "../../features/webapp/components/nav-bar";
import { CareerMap } from "../../features/webapp/components/career-map";
import { InternalMobilityToggle } from "../../features/webapp/components/internal-mobility-toggle";
import StartJourneyPopup from "../../features/webapp/components/StartJourneyPopup";
// import { PromptFlow } from "../../features/webapp/components/prompt-flow";

const PROMPT_H_COMPACT = 118;
const PROMPT_GAP = 16;

export default function CareerPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const _searchParams = useSearchParams();
  const _router = useRouter();
  const [showWelcomeModal, setShowWelcomeModal] = React.useState(false);

  // Check for welcome parameter on mount - use window.location for reliability
  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("welcome") === "true") {
        setShowWelcomeModal(true);
        // Remove the query parameter from URL without triggering navigation
        window.history.replaceState({}, "", "/career");
      }
    }
  }, []);

  const handleCloseWelcomeModal = () => {
    setShowWelcomeModal(false);
  };

  // Debug logging removed for production

  // Show loading state while checking auth
  if (isLoading) {
    return (
      <div className="h-screen bg-[#FCFCFC] flex items-center justify-center">
        <div className="text-lg">Checking authentication...</div>
      </div>
    );
  }

  // Show not authenticated state (should be caught by layout, but just in case)
  if (!isAuthenticated) {
    return (
      <div className="h-screen bg-[#FCFCFC] flex items-center justify-center">
        <div className="text-lg">Not authenticated. Redirecting...</div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-[#FCFCFC] overflow-hidden">
      <NavigationBar />

      {/* Main content area - positioned to the right of navbar (64px laptop, 80px desktop 2xl) */}
      <main className="relative h-screen w-full min-w-0 ml-16 2k:ml-20">
        {/* Toggle - centered in main area */}
        <div className="absolute top-10 left-0 right-0 z-10">
          <div className="flex items-center justify-center">
            <InternalMobilityToggle />
          </div>
        </div>

        {/* Career Map container - centered in main area, responsive padding */}
        <div
          className="h-full min-h-0 w-full flex items-center justify-center overflow-auto"
          style={{ paddingBottom: PROMPT_H_COMPACT + PROMPT_GAP }}
        >
          <CareerMap />
        </div>

        {/* <div
          className="fixed z-30"
          style={{
            left: 96,
            right: 32,
            bottom: PROMPT_GAP,
          }}
        >
          <div className="mx-auto" style={{ maxWidth: 880 }}>
            <PromptFlow size="compact" />
          </div>
        </div> */}
      </main>

      {/* Welcome Modal */}
      {showWelcomeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-2xl overflow-hidden shadow-2xl w-[480px] h-[520px] 2k:w-[720px] 2k:h-[780px]">
            <StartJourneyPopup
              userName={user?.full_name?.split(" ")[0] || "there"}
              onClose={handleCloseWelcomeModal}
              onStartJourney={handleCloseWelcomeModal}
            />
          </div>
        </div>
      )}
    </div>
  );
}
