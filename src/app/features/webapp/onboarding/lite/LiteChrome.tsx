"use client";

import { ArrowLeft } from "lucide-react";
import { PivotorLogo } from "../components/shared/PivotorLogo";

export function LiteChrome({
  showBack,
  onBack,
}: {
  showBack: boolean;
  onBack?: () => void;
}) {
  return (
    <header className="lite-onboarding-chrome flex w-full max-w-[832px] flex-col items-center gap-4 px-3 pt-[max(1rem,env(safe-area-inset-top,0px))] min-[400px]:px-4 sm:gap-5 sm:px-6 sm:pt-[max(1.25rem,env(safe-area-inset-top,0px))]">
      <div className="lite-onboarding-header-row relative h-10 w-full">
        {showBack && onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="lite-onboarding-back-button absolute left-0 top-0 flex min-h-11 min-w-11 touch-manipulation items-center gap-1 rounded-md py-2 pr-2 font-body text-xs font-medium leading-[1.4] text-[#001a32] transition-colors hover:text-[#002a4d] sm:min-h-0 sm:min-w-0 sm:py-1"
          >
            <ArrowLeft
              className="h-[30px] w-6 shrink-0"
              strokeWidth={2}
              aria-hidden
            />
            <span className="lite-onboarding-back-label">Back</span>
          </button>
        ) : null}
        <div className="lite-onboarding-logo-slot absolute left-1/2 top-0 flex h-10 -translate-x-1/2 items-center justify-center">
          <PivotorLogo />
        </div>
      </div>
    </header>
  );
}
