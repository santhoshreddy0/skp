"use client";

import { cn } from "@lib/utils";

export function JournalingSessionRecordIcon({
  className,
}: {
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-block size-[14px] shrink-0 rounded-full bg-red-500",
        className,
      )}
      aria-hidden
    />
  );
}
