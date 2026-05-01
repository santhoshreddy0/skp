"use client";

import { ONBOARDING_MESSAGES } from "../../constants/messages";

export function AskNameHeading() {
  const { lead, question } = ONBOARDING_MESSAGES.questions.name;

  return (
    <h1 className="onboarding-ask-name__heading text-center font-[family-name:var(--font-lexend)] text-lg font-normal leading-[1.2] tracking-[-0.02em] text-[#001a32] laptop:text-xl">
      <span className="onboarding-ask-name__lead block font-semibold">
        {lead}
      </span>
      <span className="onboarding-ask-name__question block font-normal">
        {question}
      </span>
    </h1>
  );
}
