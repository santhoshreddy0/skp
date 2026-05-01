"use client";

import { cn } from "@lib/utils";
import type { WhereAtOption } from "../../types";
import { WHERE_AT_HOSPITAL_ICON_SRC } from "../../constants/where-at-assets";

export interface DrivingChangeCardGridProps {
  options: readonly WhereAtOption[];
  variant: "compact" | "tall";
  mode: "multi" | "single";
  selectedIds: string[];
  selectedIdSingle: string | null;
  onToggle: (id: string) => void;
  readOnly?: boolean;
  gridLayout?: "three" | "two";
}

export function DrivingChangeCardGrid({
  options,
  variant,
  mode,
  selectedIds,
  selectedIdSingle,
  onToggle,
  readOnly = false,
  gridLayout = "three",
}: DrivingChangeCardGridProps) {
  const multiSet = new Set(selectedIds);

  const isSelected = (id: string) =>
    mode === "multi" ? multiSet.has(id) : selectedIdSingle === id;

  return (
    <div
      className={cn(
        "onboarding-driving-change-grid",
        gridLayout === "two" && "onboarding-driving-change-grid--two",
      )}
      role="group"
    >
      {options.map((opt) => {
        const selected = isSelected(opt.id);
        const className = cn(
          "onboarding-driving-change-card",
          variant === "tall" && "onboarding-driving-change-card--tall",
          selected && "onboarding-driving-change-card--selected",
          readOnly && "onboarding-driving-change-card--readonly",
        );
        const inner = (
          <>
            <span className="relative block h-[35px] w-[35px] shrink-0 overflow-hidden">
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
              <span className="onboarding-driving-change-card__title block">
                {opt.title}
              </span>
              {opt.subtitle ? (
                <span className="onboarding-driving-change-card__subtitle block">
                  {opt.subtitle}
                </span>
              ) : null}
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
