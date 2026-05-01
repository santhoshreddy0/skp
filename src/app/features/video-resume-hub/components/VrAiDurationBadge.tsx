"use client";

import { cn } from "@lib/utils";

export type VrAiStatPillVariant = "duration" | "questions";

export type VrAiDurationBadgeProps = {
  label: string;
  className?: string;
  variant?: VrAiStatPillVariant;
};

const HUB_STAT_PILL_CLASS =
  "border border-[#8c72ff] bg-[#ede9ff] font-[family-name:var(--font-lexend)] text-xs font-medium leading-[1.2] tracking-[-0.48px] text-[#4e3aa6]";

export function VrAiDurationBadge({
  label,
  className,
  variant = "duration",
}: VrAiDurationBadgeProps) {
  return (
    <span
      data-stat-pill={variant}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full px-3 py-1",
        HUB_STAT_PILL_CLASS,
        className,
      )}
    >
      {label}
    </span>
  );
}
