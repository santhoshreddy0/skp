"use client";

import * as React from "react";
import { cn } from "@lib/utils";

export type JournalingUserPrimaryTranscriptBubbleProps = {
  transcript: string | null;
};

export function JournalingUserPrimaryTranscriptBubble({
  transcript,
}: JournalingUserPrimaryTranscriptBubbleProps) {
  const hasText = Boolean(transcript?.trim());

  return (
    <div
      className="flex w-full shrink-0 flex-col items-end pl-3"
      data-node-id="16589:1601"
      data-name="Julia Chat 1 Frame"
    >
      <div
        className="flex w-full items-center justify-center rounded-bl-[16px] rounded-tl-[16px] rounded-tr-[16px] p-[12px]"
        style={{
          backgroundColor: "var(--color-background-soft, #f4f4f4)",
        }}
        data-node-id="16589:1602"
        data-name="Julia Chat 1"
      >
        <div
          className={cn(
            "relative mx-auto w-full max-w-[204px] overflow-hidden",
            hasText ? "min-h-0" : "h-[320px] min-h-[320px]",
          )}
          data-node-id="16589:1603"
          data-name="Transcript viewport"
        >
          {hasText ? (
            <p
              className="text-left font-be-vietnam-pro text-sm font-light italic leading-[1.4] tracking-[0]"
              style={{ color: "var(--color-text-primary, #001a32)" }}
            >
              {transcript}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
