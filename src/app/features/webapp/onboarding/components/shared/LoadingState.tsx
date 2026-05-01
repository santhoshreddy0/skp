"use client";

import { ONBOARDING_MESSAGES } from "../../constants/messages";

export function LoadingState() {
  return (
    <div
      className="flex flex-col items-center gap-[25px] px-4"
      role="status"
      aria-live="polite"
      aria-label={ONBOARDING_MESSAGES.loading}
    >
      <div className="h-[59px] w-full max-w-[359px] shrink-0" aria-hidden />
      <div className="relative size-12 shrink-0" aria-hidden>
        <div className="absolute inset-[-8.33%]">
          <div className="onboarding-figma-loader-ring onboarding-figma-loader-spin size-full max-w-none" />
        </div>
      </div>
      <p className="max-w-[min(100%,296px)] text-center font-[family-name:var(--font-lexend)] text-lg font-semibold leading-[1.2] tracking-[-0.02em] text-[#001a32]">
        {ONBOARDING_MESSAGES.loading}
      </p>
    </div>
  );
}
