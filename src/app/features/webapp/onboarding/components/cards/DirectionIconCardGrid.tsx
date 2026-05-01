"use client";

import { cn } from "@lib/utils";
import type { CardOption } from "../../types";
import { WHERE_AT_HOSPITAL_ICON_SRC } from "../../constants/where-at-assets";

export interface DirectionIconCardGridProps {
  options: CardOption[];
  selectedIds: string[];
  onToggle: (id: string) => void;
  variant: "exploring" | "work_setup";
  readOnly?: boolean;
}

export function DirectionIconCardGrid({
  options,
  selectedIds,
  onToggle,
  variant,
  readOnly = false,
}: DirectionIconCardGridProps) {
  const set = new Set(selectedIds);
  return (
    <div
      className="onboarding-direction-grid"
      role="group"
      data-onboarding-direction-variant={variant}
    >
      {options.map((opt) => {
        const className = cn(
          "onboarding-direction-icon-card",
          set.has(opt.id) && "onboarding-direction-icon-card--selected",
          readOnly && "cursor-default",
        );
        const inner = (
          <>
            <span className="onboarding-direction-icon-card__icon relative block h-[35px] w-[35px] shrink-0 overflow-hidden">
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
              <span className="onboarding-direction-icon-card__title block">
                {opt.title}
              </span>
              <span className="onboarding-direction-icon-card__subtitle block">
                {opt.subtitle}
              </span>
            </span>
          </>
        );
        return readOnly ? (
          <div key={opt.id} className={className}>
            {inner}
          </div>
        ) : (
          <button
            key={opt.id}
            type="button"
            onClick={() => onToggle(opt.id)}
            className={className}
          >
            {inner}
          </button>
        );
      })}
    </div>
  );
}
