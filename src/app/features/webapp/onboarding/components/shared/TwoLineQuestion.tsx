"use client";

import { cn } from "@lib/utils";

export interface TwoLineQuestionProps {
  heading: string;
  subheading: string;
  className?: string;
}

export function TwoLineQuestion({
  heading,
  subheading,
  className,
}: TwoLineQuestionProps) {
  return (
    <div
      className={cn(
        "flex w-full max-w-[832px] flex-col items-center gap-6 text-center px-2",
        className,
      )}
    >
      <h1 className="font-[family-name:var(--font-lexend)] text-lg font-semibold leading-snug tracking-[-0.02em] text-[#001a32] laptop:text-xl">
        {heading}
      </h1>
      <p className="font-[family-name:var(--font-lexend)] text-base font-semibold leading-snug tracking-[-0.02em] text-[#001a32] laptop:text-lg">
        {subheading}
      </p>
    </div>
  );
}
