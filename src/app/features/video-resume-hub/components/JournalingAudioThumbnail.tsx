"use client";

import * as React from "react";
import Image from "next/image";
import { cn } from "@lib/utils";

export const JOURNALING_AUDIO_WAVEFORM_SRC =
  "/journaling-audio-waveform-vector.svg" as const;

export type JournalingAudioThumbnailProps = {
  profilePictureUrl?: string | null;
  firstName: string;
  className?: string;
};

export function JournalingAudioThumbnail({
  profilePictureUrl,
  firstName,
  className,
}: JournalingAudioThumbnailProps) {
  const initial = firstName.trim().slice(0, 1).toUpperCase() || "?";
  const picture = profilePictureUrl?.trim();

  return (
    <div
      className={cn(
        "flex w-full max-w-[403px] flex-col items-stretch",
        className,
      )}
    >
      <div className="relative flex h-[108px] w-full shrink-0 items-center justify-center">
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 w-[min(100%,356px)] -translate-x-1/2 -translate-y-1/2 px-1"
          aria-hidden
        >
          <Image
            src={JOURNALING_AUDIO_WAVEFORM_SRC}
            alt=""
            width={358}
            height={52}
            className="h-[52px] w-full object-contain"
            draggable={false}
            priority={false}
          />
        </div>
        <div className="relative z-[1] size-[60px] shrink-0 overflow-hidden rounded-full border-[2.5px] border-white shadow-[0px_2px_8px_rgba(0,0,0,0.12)]">
          {picture ? (
            <Image
              src={picture}
              alt=""
              fill
              className="object-cover"
              sizes="60px"
            />
          ) : (
            <div className="flex size-full items-center justify-center bg-white">
              <span className="font-[family-name:var(--font-lexend)] text-sm font-medium text-text-tertiary">
                {initial}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
