"use client";

import Image from "next/image";
import { cn } from "@lib/utils";
import { JOURNALING_AUDIO_UI } from "../constants/journaling-audio-session.constants";
import { NisaAiVoiceWaveIcon } from "./NisaAiVoiceWaveIcon";

export type NisaAiChatHeaderProps = {
  className?: string;
  showVoiceMeter?: boolean;
  voiceWaveAnimating?: boolean;
};

export function NisaAiChatHeader({
  className,
  showVoiceMeter = false,
  voiceWaveAnimating = false,
}: NisaAiChatHeaderProps) {
  return (
    <div className={cn("flex w-full shrink-0 items-center gap-2.5", className)}>
      <div className="flex min-w-0 items-center gap-1">
        <span className="relative size-5 shrink-0" aria-hidden>
          <Image
            alt=""
            src="/Talena-AI-Icon.svg"
            width={20}
            height={20}
            className="block size-full"
            draggable={false}
          />
        </span>
        <span className="font-[family-name:var(--font-be-vietnam-pro)] text-lg font-medium leading-[1.2] tracking-[-0.36px] text-text-primary">
          {JOURNALING_AUDIO_UI.AI_ASSISTANT_NAME}
        </span>
      </div>
      {showVoiceMeter ? (
        <>
          {voiceWaveAnimating ? (
            <span className="sr-only">
              {JOURNALING_AUDIO_UI.AI_SPEAKING_STATUS}
            </span>
          ) : null}
          <div
            className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-[32px] shadow-[0_0_14px_rgba(140,114,255,0.45)]"
            style={{
              backgroundColor: "var(--color-background-ai-subtle, #ede9ff)",
            }}
            aria-hidden
          >
            <NisaAiVoiceWaveIcon
              className="size-full"
              animated={voiceWaveAnimating}
            />
          </div>
        </>
      ) : null}
    </div>
  );
}
