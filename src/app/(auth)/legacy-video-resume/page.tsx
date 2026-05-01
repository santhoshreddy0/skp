"use client";

/**
 * Isolated legacy video resume UI (`video.legacy.tsx`).
 * Uses the same client API as live video resume (`POST /video-resume/sessions`).
 * Deepgram-era backend (`/video-resume-legacy/sessions`) is optional and not wired here.
 */
import * as React from "react";
import { useRouter } from "next/navigation";

import LegacyVideoResume from "../../features/webapp/components/video.legacy";
import { videoResumeHubPath } from "../../features/webapp/onboarding/config/talent-onboarding-mode";

/** Dev / standalone route: session create requires a screening_id when mode is screening. */
const SCREENING_ID = "44444444-4444-4444-4444-444444444401";

export default function LegacyVideoResumePage() {
  const router = useRouter();

  const handleClose = React.useCallback(() => {
    router.push(videoResumeHubPath);
  }, [router]);

  return (
    <div className="relative min-h-screen w-full bg-background-default">
      <LegacyVideoResume
        isOpen
        onClose={handleClose}
        screeningRequestIdFallback={SCREENING_ID}
      />
    </div>
  );
}
