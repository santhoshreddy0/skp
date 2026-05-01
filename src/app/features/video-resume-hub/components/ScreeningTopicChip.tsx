"use client";

import * as React from "react";
import { cn } from "@lib/utils";
import { SCREENING_MODE_SESSION_PREVIEW_COLORS } from "../constants/screening-mode-session-preview.constants";
import type { ScreeningTopicChipVariant } from "../types/screening-hub.types";

const VARIANT_STYLES: Record<
  ScreeningTopicChipVariant,
  { bg: string; fg: string }
> = {
  mint: {
    bg: SCREENING_MODE_SESSION_PREVIEW_COLORS.CHIP_MINT_BG,
    fg: SCREENING_MODE_SESSION_PREVIEW_COLORS.CHIP_MINT_TEXT,
  },
  peach: {
    bg: SCREENING_MODE_SESSION_PREVIEW_COLORS.CHIP_PEACH_BG,
    fg: SCREENING_MODE_SESSION_PREVIEW_COLORS.CHIP_PEACH_TEXT,
  },
  amber: {
    bg: SCREENING_MODE_SESSION_PREVIEW_COLORS.CHIP_AMBER_BG,
    fg: SCREENING_MODE_SESSION_PREVIEW_COLORS.CHIP_AMBER_TEXT,
  },
  rose: {
    bg: SCREENING_MODE_SESSION_PREVIEW_COLORS.CHIP_ROSE_BG,
    fg: SCREENING_MODE_SESSION_PREVIEW_COLORS.CHIP_ROSE_TEXT,
  },
};

export type ScreeningTopicChipProps = {
  label: string;
  variant: ScreeningTopicChipVariant;
  className?: string;
};

export function ScreeningTopicChip({
  label,
  variant,
  className,
}: ScreeningTopicChipProps) {
  const { bg, fg } = VARIANT_STYLES[variant];
  return (
    <span
      className={cn(
        "inline-flex h-6 max-w-full shrink-0 items-center justify-center rounded-lg px-3",
        "font-[family-name:var(--font-lexend)] text-xs font-normal leading-[1.2] tracking-[-0.48px]",
        className,
      )}
      style={{
        backgroundColor: bg,
        color: fg,
      }}
    >
      <span className="whitespace-nowrap">{label}</span>
    </span>
  );
}
