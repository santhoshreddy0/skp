"use client";

import { ONBOARDING_MESSAGES } from "../../constants/messages";
import { TalenaAiIcon } from "../shared/TalenaAiIcon";

export interface WelcomeScreenProps {
  onContinue: () => void;
}

export function WelcomeScreen({ onContinue }: WelcomeScreenProps) {
  return (
    <div className="onboarding-welcome flex w-full max-w-[832px] flex-col items-center px-6">
      <div className="onboarding-welcome__stack flex flex-col items-center gap-6 text-center laptop:gap-8">
        <div className="onboarding-welcome__hello-row flex items-center gap-2">
          <span className="font-[family-name:var(--font-lexend)] text-lg font-semibold text-[#001a32] laptop:text-xl">
            {ONBOARDING_MESSAGES.welcome.greeting}
          </span>
          <TalenaAiIcon />
        </div>
        <p className="onboarding-welcome__body max-w-[788px] font-[family-name:var(--font-be-vietnam-pro)] text-sm font-normal leading-relaxed text-[#001a32] laptop:text-base">
          {ONBOARDING_MESSAGES.welcome.body}
        </p>
        <button
          type="button"
          onClick={onContinue}
          className="onboarding-welcome__cta rounded-full bg-[#001a32] px-8 py-2.5 font-[family-name:var(--font-lexend)] text-xs font-medium text-white transition-colors hover:bg-[#002a4d] laptop:px-10 laptop:text-sm"
        >
          {ONBOARDING_MESSAGES.welcome.cta}
        </button>
      </div>
    </div>
  );
}
