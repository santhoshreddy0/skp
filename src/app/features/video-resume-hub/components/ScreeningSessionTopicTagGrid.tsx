"use client";

import * as React from "react";
import { cn } from "@lib/utils";
import { SCREENING_MODE_SESSION_PREVIEW_LAYOUT } from "../constants/screening-mode-session-preview.constants";
import type { ScreeningSessionTopicTag } from "../types/screening-hub.types";
import { ScreeningTopicChip } from "./ScreeningTopicChip";

export type ScreeningSessionTopicTagGridProps = {
  tags: readonly ScreeningSessionTopicTag[];
  className?: string;
};

export function ScreeningSessionTopicTagGrid({
  tags,
  className,
}: ScreeningSessionTopicTagGridProps) {
  return (
    <div
      className={cn("mx-auto w-full max-w-[586px] px-6 py-4", className)}
      style={{
        borderRadius:
          SCREENING_MODE_SESSION_PREVIEW_LAYOUT.TOPICS_KIT_RADIUS_PX,
      }}
      data-node-id="16366:1226"
    >
      <div
        className="flex flex-wrap content-start items-start justify-center gap-2"
        data-node-id="16366:1228"
      >
        {tags.map((tag) => (
          <ScreeningTopicChip
            key={tag.id}
            label={tag.label}
            variant={tag.variant}
          />
        ))}
      </div>
    </div>
  );
}
