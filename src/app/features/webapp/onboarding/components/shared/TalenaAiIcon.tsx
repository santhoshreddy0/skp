"use client";

import { cn } from "@lib/utils";

export function TalenaAiIcon({ className }: { className?: string }) {
  return (
    <span
      className={cn("relative inline-block size-6 shrink-0", className)}
      aria-hidden
    >
      <span className="absolute inset-[4.17%_1.49%_4.09%_4.17%]">
        <span className="absolute inset-[14.72%_15.33%]">
          <img
            alt=""
            src="/onboarding/talena-ai-star-main.svg"
            className="block size-full max-w-none select-none"
            draggable={false}
          />
        </span>
      </span>
      <span className="absolute inset-[4.17%_62.26%_60.97%_1.89%]">
        <span className="absolute inset-[19.37%_20.17%]">
          <img
            alt=""
            src="/onboarding/talena-ai-star-sm-tl.svg"
            className="block size-full max-w-none select-none"
            draggable={false}
          />
        </span>
      </span>
      <span className="absolute inset-[54.13%_4.17%_24.77%_74.14%]">
        <span className="absolute inset-[19.2%_20%]">
          <img
            alt=""
            src="/onboarding/talena-ai-star-sm-br.svg"
            className="block size-full max-w-none select-none"
            draggable={false}
          />
        </span>
      </span>
    </span>
  );
}
