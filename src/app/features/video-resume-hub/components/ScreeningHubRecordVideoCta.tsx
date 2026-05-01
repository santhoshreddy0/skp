"use client";

import { Video } from "lucide-react";
import { cn } from "@lib/utils";

export type ScreeningHubRecordVideoCtaProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  className?: string;
};

export function ScreeningHubRecordVideoCta({
  label,
  onPress,
  disabled,
  className,
}: ScreeningHubRecordVideoCtaProps) {
  return (
    <button
      type="button"
      onClick={onPress}
      disabled={disabled}
      className={cn(
        "flex h-11 w-full items-center justify-center gap-2 rounded-[9999px] sm:h-[44px] sm:w-[180px] sm:shrink-0",
        "bg-[var(--color-action-primary-default,#001a32)] text-white",
        "font-[family-name:var(--font-lexend)] text-sm font-medium leading-[1.2]",
        "hover:opacity-95 enabled:cursor-pointer disabled:cursor-wait disabled:opacity-80",
        className,
      )}
      data-node-id="screening-hub-record-video"
    >
      <Video
        className="size-5 shrink-0 text-white"
        strokeWidth={2}
        aria-hidden
      />
      {label}
    </button>
  );
}
