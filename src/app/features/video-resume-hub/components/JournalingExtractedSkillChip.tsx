"use client";

import { Check } from "lucide-react";
import { cn } from "@lib/utils";

export type JournalingExtractedSkillChipProps = {
  label: string;
  className?: string;
};

export function JournalingExtractedSkillChip({
  label,
  className,
}: JournalingExtractedSkillChipProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-2.5 rounded px-2.5 py-2",
        className,
      )}
      style={{ backgroundColor: "var(--color-background-ai-subtle, #ede9ff)" }}
      data-node-id="16084:2038"
    >
      <span className="min-w-0 break-words text-left font-be-vietnam-pro text-xs font-semibold leading-[1.2] tracking-[0] text-text-ai-dark">
        {label}
      </span>
      <span
        className="flex size-4 shrink-0 items-center justify-center rounded-[72px]"
        style={{ backgroundColor: "var(--color-icon-ai, #8c72ff)" }}
        aria-hidden
      >
        <Check
          className="size-2.5 text-white"
          strokeWidth={2.5}
          strokeLinecap="round"
        />
      </span>
    </div>
  );
}
