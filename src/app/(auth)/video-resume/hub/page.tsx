"use client";

import * as React from "react";
import { Suspense } from "react";
import { NavigationBar } from "../../../features/webapp/components/nav-bar";
import { VideoResumeHubLanding } from "../../../features/video-resume-hub/components/VideoResumeHubLanding";
import { useLaptopDesktop, useResponsive } from "@app/lib/hooks/useResponsive";

export default function VideoResumeHubPage() {
  const { isDesktop } = useLaptopDesktop();
  const { isMobile } = useResponsive();

  const mainLayout = isMobile
    ? "pl-[72px] pr-4 pt-6 pb-8"
    : isDesktop
      ? "pl-[182px] pr-8 pt-16 pb-10"
      : "pl-[136px] pr-6 pt-9 pb-10 sm:pr-8";

  return (
    <div className="min-h-screen w-full min-w-0 overflow-x-hidden bg-background-default">
      <NavigationBar />
      <main
        className={[
          "w-full min-w-0 max-w-none overflow-x-hidden",
          mainLayout,
        ].join(" ")}
      >
        <Suspense fallback={null}>
          <VideoResumeHubLanding />
        </Suspense>
      </main>
    </div>
  );
}
