"use client";

import { cn } from "@lib/utils";
import { NisaAiVoiceWaveIcon } from "./NisaAiVoiceWaveIcon";

export type HubVideoSessionGlassVoiceMeterProps = {
  className?: string;
  animated?: boolean;
};

export function HubVideoSessionGlassVoiceMeter({
  className,
  animated = true,
}: HubVideoSessionGlassVoiceMeterProps) {
  return (
    <div
      className={cn(
        "flex h-9 w-[100px] shrink-0 items-center justify-center rounded-full",
        className,
      )}
      style={{ backgroundColor: "rgba(252, 252, 252, 0.2)" }}
      data-node-id="16297:66687-glass-meter"
    >
      <div className="pointer-events-none h-8 w-[47px] min-w-0">
        <NisaAiVoiceWaveIcon className="h-8 w-full" animated={animated} />
      </div>
    </div>
  );
}
