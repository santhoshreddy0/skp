"use client";

import { cn } from "@lib/utils";
import type { WhereAtOption } from "../../types";
import { WHERE_AT_HOSPITAL_ICON_SRC } from "../../constants/where-at-assets";

export interface WhereAtCardGridProps {
  options: readonly WhereAtOption[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  readOnly?: boolean;
}

export function WhereAtCardGrid({
  options,
  selectedId,
  onSelect,
  readOnly = false,
}: WhereAtCardGridProps) {
  return (
    <div className="onboarding-where-at-grid" role="group">
      {options.map((opt) => {
        const selected = opt.id === selectedId;
        const className = cn(
          "onboarding-direction-icon-card",
          selected && "onboarding-direction-icon-card--selected",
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
            onClick={() => onSelect(opt.id)}
            className={className}
          >
            {inner}
          </button>
        );
      })}
    </div>
  );
}
