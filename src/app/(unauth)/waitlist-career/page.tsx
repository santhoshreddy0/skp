"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { NavigationBarWaitlist } from "../../features/webapp/components/nav-waitlist";
import CareerMapWaitlist from "../../features/webapp/components/career-waitlist";
import {
  WaitlistProvider,
  WaitlistRoot,
  useWaitlist,
} from "../../features/webapp/components/waitlistModal";
import {
  pathTypeToColor,
  ROLE_ID_TO_DEFAULT_PATH_TYPE,
} from "../../features/Campaigns/constants/pathMapping";

const PROMPT_H_COMPACT = 118;
const PROMPT_GAP = 16;

function WaitlistCareerPageInner() {
  const { open } = useWaitlist();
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
      <NavigationBarWaitlist />

      <main className="relative h-screen" style={{ marginLeft: "80px" }}>
        <div
          className="h-full flex items-center justify-center"
          style={{ paddingBottom: PROMPT_H_COMPACT + PROMPT_GAP }}
        >
          <CareerMapWaitlist
            maxFreeInteractions={4}
            onOpenWaitlist={() => open({ source: "career-map" })}
            roleId={roleId}
            visiblePathway={visiblePathway}
          />
        </div>
      </main>
    </div>
  );
}

export default function WaitlistCareerPage() {
  return (
    <WaitlistProvider>
      <React.Suspense fallback={<div className="h-screen bg-[#FCFCFC]" />}>
        <WaitlistCareerPageInner />
      </React.Suspense>
      <WaitlistRoot />
    </WaitlistProvider>
  );
}
