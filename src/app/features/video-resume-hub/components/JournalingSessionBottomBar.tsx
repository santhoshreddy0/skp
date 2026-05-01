"use client";

import { Ban } from "lucide-react";
import { cn } from "@lib/utils";
import {
  JOURNALING_AUDIO_UI,
  formatJournalingSessionTime,
} from "../constants/journaling-audio-session.constants";
import { JournalingSessionRecordIcon } from "./JournalingSessionRecordIcon";

export type JournalingSessionBottomBarProps = {
  elapsedSeconds: number;
  maxSeconds?: number;
  onEndCall: () => void;
  className?: string;
  sessionModeLabel?: string;
};

export function JournalingSessionBottomBar({
  elapsedSeconds,
  maxSeconds = JOURNALING_AUDIO_UI.MAX_DURATION_SECONDS,
  onEndCall,
  className,
  sessionModeLabel = JOURNALING_AUDIO_UI.SESSION_MODE_LABEL,
}: JournalingSessionBottomBarProps) {
  const line = `${sessionModeLabel}   |   ${formatJournalingSessionTime(elapsedSeconds)} / ${formatJournalingSessionTime(maxSeconds)}`;

  return (
    <div className={cn("w-full pt-0", className)}>
      <div className="relative flex min-h-[52px] w-full flex-col items-center gap-4 sm:min-h-[44px] sm:flex-row sm:items-center sm:justify-center sm:gap-0">
        <div className="flex w-full shrink-0 items-center justify-start gap-1 text-text-primary sm:absolute sm:left-0 sm:top-1/2 sm:z-[1] sm:w-auto sm:-translate-y-1/2 sm:justify-start">
          <JournalingSessionRecordIcon />
          <span className="min-w-0 font-[family-name:var(--font-lexend)] text-xs font-normal leading-[1.2] tracking-[-0.48px] whitespace-pre">
            {line}
          </span>
        </div>
        <button
          type="button"
          onClick={onEndCall}
          className="flex h-11 w-full max-w-[280px] shrink-0 items-center justify-center gap-2 rounded-full bg-[#001A32] px-5 text-white hover:bg-[#001a32]/90 sm:h-[44px] sm:w-[180px] sm:max-w-none"
        >
          <Ban className="size-5 shrink-0 stroke-2" aria-hidden />
          <span className="font-[family-name:var(--font-lexend)] text-sm font-medium leading-[1.2]">
            {JOURNALING_AUDIO_UI.END_CALL_CTA}
          </span>
        </button>
      </div>
    </div>
  );
}
