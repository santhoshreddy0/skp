"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { NavigationBar } from "../../features/webapp/components/nav-unauth";
import CareerMapPreSignup from "../../features/webapp/components/career-unauth";
import {
  pathTypeToColor,
  ROLE_ID_TO_DEFAULT_PATH_TYPE,
} from "../../features/Campaigns/constants/pathMapping";
// import { PromptFlow } from "../../features/webapp/components/prompt-unauth";
import {
  SignupProvider,
  SignupRoot,
  SignupUrlHandler,
  useSignup,
} from "../../features/webapp/components/signupModal";

const PROMPT_H_COMPACT = 118; // ~ compact bar height in px
const PROMPT_GAP = 16; // distance from viewport bottom in px

// Keep your original layout, but pull the hook from inside the provider.
function CareerPageInner() {
  const { open } = useSignup();
  const searchParams = useSearchParams();
  const roleId = searchParams.get("roleId") || "registered-nurse";
  const pathTypeParam = searchParams.get("pathType");

  // Determine pathType: from URL, or derive from roleId, or default
  const pathType: "vertical" | "lateral" | "alternate" =
    pathTypeParam === "vertical" ||
    pathTypeParam === "lateral" ||
    pathTypeParam === "alternate"
      ? pathTypeParam
      : ROLE_ID_TO_DEFAULT_PATH_TYPE[roleId] || "vertical";

  // Map pathType to visiblePathway color
  const visiblePathway = pathTypeToColor(pathType);

  return (
    <div className="h-screen bg-[#FCFCFC] overflow-hidden">
      <NavigationBar />

      {/* Main content area - positioned to the right of navbar (matching auth layout) */}
      <main
        className="relative h-screen"
        style={{ marginLeft: "80px" }} // navbar width (matching auth)
      >
        {/* Career Map container - centered in main area */}
        <div
          className="h-full flex items-center justify-center"
          style={{ paddingBottom: PROMPT_H_COMPACT + PROMPT_GAP }}
        >
          {/* Wire career map to open the shared signup */}
          <CareerMapPreSignup
            maxFreeInteractions={4}
            onOpenSignup={() => open({ source: "career-map" })}
            roleId={roleId}
            visiblePathway={visiblePathway}
          />
        </div>

        {/* Fixed, centered prompt — unchanged.
            If/when you modularize PromptFlow, pass onRequireAuth={() => open({ source: "prompt" })} */}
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
    </div>
  );
}

export default function CareerPage() {
  return (
    <SignupProvider>
      <SignupUrlHandler />
      <React.Suspense fallback={<div className="h-screen bg-[#FCFCFC]" />}>
        <CareerPageInner />
      </React.Suspense>
      {/* Renders the shared modal/portal once, usable from anywhere via useSignup().open */}
      <SignupRoot />
    </SignupProvider>
  );
}
