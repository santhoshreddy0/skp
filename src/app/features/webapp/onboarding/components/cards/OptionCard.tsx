"use client";

import { cn } from "@lib/utils";
import type { CardOption } from "../../types";
import { WHERE_AT_HOSPITAL_ICON_SRC } from "../../constants/where-at-assets";

export interface OptionCardProps {
  option: CardOption;
  selected: boolean;
  onToggle: (id: string) => void;
}

export function OptionCard({ option, selected, onToggle }: OptionCardProps) {
  return (
    <button
      type="button"
      onClick={() => onToggle(option.id)}
      className={cn(
        "onboarding-option-card",
        selected && "onboarding-option-card--selected",
      )}
    >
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
      <span className="min-w-0 flex-1">
        <span className="onboarding-option-card__title block">
          {option.title}
        </span>
        <span className="onboarding-option-card__subtitle block">
          {option.subtitle}
        </span>
      </span>
    </button>
  );
}
