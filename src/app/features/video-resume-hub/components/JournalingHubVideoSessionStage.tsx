"use client";

import * as React from "react";
import { cn } from "@lib/utils";
import { JournalingHubMediaPreviewPanel } from "./JournalingHubMediaPreviewPanel";
import { HubVideoSessionGlassVoiceMeter } from "./HubVideoSessionGlassVoiceMeter";

export type JournalingHubVideoSessionStageProps = {
  profilePictureUrl?: string | null;
  frameImageUrl?: string | null;
  videoPreviewRef?: React.RefObject<HTMLDivElement | null>;
  className?: string;
};

export function JournalingHubVideoSessionStage({
  profilePictureUrl,
  frameImageUrl,
  videoPreviewRef,
  className,
}: JournalingHubVideoSessionStageProps) {
  return (
    <div
      className={cn(
        "flex w-full shrink-0 flex-col lg:w-[720px] lg:max-w-[720px] lg:min-h-[495px]",
        className,
      )}
      data-node-id="16297:66687-video-stage"
    >
      <div
        className={cn(
          "relative flex min-h-[220px] w-full flex-1 flex-col overflow-hidden rounded-[15px] border border-border-default bg-neutral-200 shadow-[4px_4px_16.5px_0px_rgba(0,0,0,0.05)]",
          "lg:min-h-0 lg:h-full",
        )}
      >
        <div className="relative isolate h-full min-h-[220px] w-full min-w-0 flex-1 overflow-hidden lg:min-h-0">
          <JournalingHubMediaPreviewPanel
            variant="video"
            profilePictureUrl={profilePictureUrl}
            frameImageUrl={frameImageUrl}
            videoPreviewRef={videoPreviewRef}
            className={cn(
              "absolute inset-0 aspect-auto h-full min-h-[220px] w-full max-w-none rounded-none lg:max-w-none",
            )}
          />
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center pb-3 pt-6 sm:pb-4"
            aria-hidden
          >
            <HubVideoSessionGlassVoiceMeter />
          </div>
        </div>
      </div>
    </div>
  );
}
