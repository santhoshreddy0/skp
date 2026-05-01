"use client";

import { cn } from "@lib/utils";
import type { DirectionRoleOption } from "../../types";

export interface DirectionRoleCardGridProps {
  options: DirectionRoleOption[];
  selectedIds: string[];
  onToggle: (id: string) => void;
  readOnly?: boolean;
}

export function DirectionRoleCardGrid({
  options,
  selectedIds,
  onToggle,
  readOnly = false,
}: DirectionRoleCardGridProps) {
  const set = new Set(selectedIds);
  return (
    <div className="onboarding-direction-grid" role="group">
      {options.map((opt) => {
        const className = cn(
          "onboarding-direction-role-card",
          set.has(opt.id) && "onboarding-direction-role-card--selected",
          readOnly && "cursor-default",
        );
        const inner = (
          <>
            <span className="onboarding-direction-role-card__title block">
              {opt.title}
            </span>
            <span className="onboarding-direction-role-card__subtitle block">
              {opt.subtitle}
            </span>
            <span className="onboarding-direction-role-card__tag block">
              {opt.tag}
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
