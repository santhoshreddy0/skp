"use client";

import Image from "next/image";
import * as React from "react";
import { Video } from "lucide-react";
import { cn } from "@lib/utils";
import { JOURNALING_HUB_VIDEO_RESUME_DEFAULT_FRAME_IMAGE_URL } from "../constants/journaling-hub-video-resume.constants";

export type JournalingHubMediaPreviewPanelProps = {
  variant: "circle" | "video";
  profilePictureUrl?: string | null;
  frameImageUrl?: string | null;
  className?: string;
  videoPreviewRef?: React.RefObject<HTMLDivElement | null>;
};

export function JournalingHubMediaPreviewPanel({
  variant,
  profilePictureUrl,
  frameImageUrl,
  className,
  videoPreviewRef,
}: JournalingHubMediaPreviewPanelProps) {
  const picture = profilePictureUrl?.trim();
  const frameOverride = frameImageUrl?.trim();

  if (variant === "circle") {
    return (
      <div
        className={cn(
          "relative flex min-h-[240px] w-full min-w-0 items-center justify-center overflow-hidden rounded-[15px] sm:min-h-[300px]",
          "bg-gradient-to-b from-[#ecebff] to-[#e5f1ff] lg:h-[377px] lg:max-h-[377px] lg:min-h-[377px] lg:flex-1 lg:max-w-[550px]",
          className,
        )}
      >
        {picture ? (
          <div className="relative size-36 overflow-hidden rounded-full border-4 border-white shadow-md sm:size-40">
            <Image
              src={picture}
              alt=""
              fill
              className="object-cover"
              sizes="160px"
            />
          </div>
        ) : (
          <div className="flex size-36 items-center justify-center rounded-full border-4 border-white bg-white/80 shadow-md sm:size-40">
            <Video
              className="size-14 text-navy-900/40"
              strokeWidth={1.5}
              aria-hidden
            />
          </div>
        )}
      </div>
    );
  }

  const resolvedSrc =
    picture ??
    frameOverride ??
    JOURNALING_HUB_VIDEO_RESUME_DEFAULT_FRAME_IMAGE_URL;

  return (
    <div
      ref={videoPreviewRef}
      className={cn(
        "relative isolate aspect-[580/374] w-full min-w-0 max-w-full overflow-hidden rounded-[15px] lg:max-w-[580px]",
        className,
      )}
      data-node-id="15894:2898"
    >
      <Image
        src={resolvedSrc}
        alt=""
        fill
        className="object-cover object-center [min-height:100%] [min-width:100%]"
        sizes="(max-width: 1024px) 100vw, 720px"
        priority={false}
      />
    </div>
  );
}
