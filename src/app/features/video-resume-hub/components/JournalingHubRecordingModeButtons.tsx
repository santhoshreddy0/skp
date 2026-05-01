"use client";

import { Mic, Video } from "lucide-react";
import { cn } from "@lib/utils";

export type JournalingHubRecordingModeButtonsProps = {
  onRecordAudio: () => void;
  onRecordVideo: () => void;
  recordAudioLabel: string;
  recordVideoLabel: string;
  isVideoBusy?: boolean;
  className?: string;
};

export function JournalingHubRecordingModeButtons({
  onRecordAudio,
  onRecordVideo,
  recordAudioLabel,
  recordVideoLabel,
  isVideoBusy,
  className,
}: JournalingHubRecordingModeButtonsProps) {
  return (
    <div
      className={cn(
        "flex w-full shrink-0 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end sm:gap-4 lg:w-auto lg:min-w-0",
        className,
      )}
      data-node-id="15894:2919"
    >
      <button
        type="button"
        onClick={onRecordAudio}
        className={cn(
          "flex h-11 w-full items-center justify-center gap-2 rounded-[9999px] sm:h-[44px] sm:w-[180px] sm:shrink-0",
          "bg-[var(--color-action-secondary-active-stroke,#f4f4f4)]",
          "font-[family-name:var(--font-lexend)] text-sm font-medium leading-[1.2] text-text-primary",
          "hover:bg-[var(--color-neutral-250,#e6e6e6)]",
        )}
        data-node-id="15894:2920"
      >
        <Mic className="size-5 shrink-0" strokeWidth={2} aria-hidden />
        {recordAudioLabel}
      </button>
      <button
        type="button"
        onClick={onRecordVideo}
        disabled={isVideoBusy}
        className={cn(
          "flex h-11 w-full items-center justify-center gap-2 rounded-[9999px] sm:h-[44px] sm:w-[180px] sm:shrink-0",
          "bg-[var(--color-action-primary-default,#001a32)] text-white",
          "font-[family-name:var(--font-lexend)] text-sm font-medium leading-[1.2]",
          "hover:opacity-95 enabled:cursor-pointer disabled:cursor-wait disabled:opacity-80",
        )}
        data-node-id="15894:2921"
      >
        <Video
          className="size-5 shrink-0 text-white"
          strokeWidth={2}
          aria-hidden
        />
        {recordVideoLabel}
      </button>
    </div>
  );
}
