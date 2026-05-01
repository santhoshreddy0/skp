"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@lib/utils";

export type JournalingHubVideoResumeDeviceColumnProps = {
  icon: React.ReactNode;
  statusLabel: string;
  actionLabel: string;
  onActionPress?: () => void;
  onOpenDeviceMenu?: () => void;
  className?: string;
};

export function JournalingHubVideoResumeDeviceColumn({
  icon,
  statusLabel,
  actionLabel,
  onActionPress,
  onOpenDeviceMenu,
  className,
}: JournalingHubVideoResumeDeviceColumnProps) {
  return (
    <div
      className={cn(
        "flex w-full min-w-0 flex-col gap-1 text-[length:var(--typography-font-size-sm,12px)]",
        className,
      )}
    >
      <span className="flex shrink-0 text-[var(--color-text-tertiary)] [&_svg]:size-[18px] [&_svg]:shrink-0">
        {icon}
      </span>
      <div className="flex w-full min-w-0 items-center justify-between gap-1">
        <p
          className="min-w-0 truncate font-[family-name:var(--font-lexend)] font-bold leading-[1.2] tracking-[-0.24px] text-[var(--color-text-primary)]"
          title={statusLabel}
        >
          {statusLabel}
        </p>
        <button
          type="button"
          onClick={onOpenDeviceMenu}
          className="relative flex size-[14px] shrink-0 items-center justify-center rounded-sm border-0 bg-transparent text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-text-primary)] focus-visible:ring-offset-1"
          aria-label={`Choose device: ${statusLabel}`}
        >
          <ChevronDown className="size-3.5" strokeWidth={2} aria-hidden />
        </button>
      </div>
      <button
        type="button"
        onClick={onActionPress}
        className="w-fit whitespace-nowrap text-left font-[family-name:var(--font-lexend)] font-normal leading-[1.2] tracking-[-0.48px] text-[var(--color-text-tertiary)] underline decoration-solid underline-offset-2 hover:text-[var(--color-text-primary)]"
      >
        {actionLabel}
      </button>
    </div>
  );
}
