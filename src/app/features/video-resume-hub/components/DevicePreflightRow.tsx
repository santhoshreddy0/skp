"use client";

import * as React from "react";
import { cn } from "@lib/utils";

export type DevicePreflightRowProps = {
  icon: React.ReactNode;
  statusLabel: string;
  actionLabel: string;
  onActionPress?: () => void;
  className?: string;
};

export function DevicePreflightRow({
  icon,
  statusLabel,
  actionLabel,
  onActionPress,
  className,
}: DevicePreflightRowProps) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-1 flex-col gap-1 text-xs text-text-primary",
        className,
      )}
    >
      <span className="text-navy-900">{icon}</span>
      <p className="font-[family-name:var(--font-lexend)] font-bold leading-[1.2] tracking-[-0.24px]">
        {statusLabel}
      </p>
      <button
        type="button"
        onClick={onActionPress}
        className="w-fit font-[family-name:var(--font-lexend)] font-normal leading-[1.2] tracking-[-0.48px] text-text-tertiary underline decoration-solid underline-offset-2 hover:text-text-primary"
      >
        {actionLabel}
      </button>
    </div>
  );
}
