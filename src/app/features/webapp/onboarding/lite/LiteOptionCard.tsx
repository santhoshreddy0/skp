"use client";

import { cn } from "@lib/utils";
import { WHERE_AT_HOSPITAL_ICON_SRC } from "../constants/where-at-assets";
import type { LiteNotWantOption } from "./constants";

export function LiteOptionCard({
  option,
  selected,
  onToggle,
  readOnly = false,
}: {
  option: LiteNotWantOption;
  selected: boolean;
  onToggle: () => void;

  readOnly?: boolean;
}) {
  const className = cn(
    "onboarding-option-card onboarding-lite-not-want-card",
    selected && "onboarding-option-card--selected",
    readOnly && "cursor-default",
  );
  const inner = (
    <>
      <span className="onboarding-option-card__icon-wrap relative block h-[35px] w-[35px] shrink-0 overflow-hidden">
        <img
          src={WHERE_AT_HOSPITAL_ICON_SRC}
          alt=""
          width={35}
          height={35}
          className="block h-[35px] w-[35px] object-contain"
          draggable={false}
        />
      </span>
      <span className="min-w-0 flex-1 text-left">
        <span className="onboarding-option-card__title block">
          {option.title}
        </span>
        <span className="onboarding-option-card__subtitle block whitespace-pre-line">
          {option.subtitle}
        </span>
      </span>
    </>
  );
  if (readOnly) {
    return (
      <div className={className} role="group" aria-label={option.title}>
        {inner}
      </div>
    );
  }
  return (
    <button type="button" onClick={onToggle} className={className}>
      {inner}
    </button>
  );
}
