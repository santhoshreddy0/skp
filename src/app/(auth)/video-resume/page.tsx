"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { NavigationBar } from "../../features/webapp/components/nav-bar";
import { ScreeningPreflightLiveShell } from "../../features/webapp/onboarding/lite/ScreeningPreflightLiveShell";
import {
  hasScreeningSignupContextInStorage,
  videoResumeHubPath,
} from "../../features/webapp/onboarding/config/talent-onboarding-mode";
import { useUserProfile } from "@app/lib/hooks/useUserProfile";
import {
  firstNameFromProfileFullName,
  resolveScreeningPreflightRoleTitle,
} from "@app/lib/screening/screening-preflight-identity";
import { useLaptopDesktop, useResponsive } from "@app/lib/hooks/useResponsive";

export default function VideoResumePage() {
  const router = useRouter();
  const { profile } = useUserProfile();
  const { isDesktop } = useLaptopDesktop();
  const { isMobile } = useResponsive();

  const [preflightOpen, setPreflightOpen] = React.useState(true);

  const mainLayout = isMobile
    ? "pl-[72px] pr-4 pt-6 pb-8"
    : isDesktop
      ? "pl-[182px] pr-8 pt-16 pb-10"
      : "pl-[136px] pr-6 pt-9 pb-10 sm:pr-8";

  const firstName = React.useMemo(
    () => firstNameFromProfileFullName(profile?.full_name),
    [profile?.full_name],
  );
  const roleTitle = React.useMemo(
    () => resolveScreeningPreflightRoleTitle(profile),
    [profile],
  );

  const goHub = React.useCallback(() => {
    router.push(videoResumeHubPath);
  }, [router]);

  React.useEffect(() => {
    if (hasScreeningSignupContextInStorage()) return;
    router.replace(videoResumeHubPath);
  }, [router]);

  return (
    <div className="min-h-screen w-full min-w-0 overflow-x-hidden bg-background-default">
      <NavigationBar />
      <main
        className={[
          "w-full min-w-0 max-w-none overflow-x-hidden",
          mainLayout,
        ].join(" ")}
        aria-hidden
      />
      <ScreeningPreflightLiveShell
        preflightOpen={preflightOpen}
        setPreflightOpen={setPreflightOpen}
        roleTitle={roleTitle}
        firstName={firstName}
        onExitPreflight={goHub}
        onExitLiveSession={goHub}
        onNavigateAfterSummary={goHub}
        screeningHubModalClassNames={{
          backdropClassName: "!bg-white !p-0",
          shellClassName:
            "!w-[1092px] !h-[655px] !max-w-[calc(100vw-48px)] !max-h-[calc(100dvh-48px)] !rounded-[24px] !bg-white !p-[40px] !gap-[43px] !shadow-none",
          instructionDescriptionClassName:
            "font-lexend text-xs font-normal leading-tight tracking-[-0.48px] text-[#001a32]",
        }}
      />
    </div>
  );
}
