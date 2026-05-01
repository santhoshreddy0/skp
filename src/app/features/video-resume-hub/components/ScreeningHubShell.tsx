"use client";

import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@lib/utils";
import { VrAiDurationBadge } from "./VrAiDurationBadge";

export type ScreeningHubShellProps = {
  roleTitle: string;
  titleId?: string;
  durationBadgeLabel: string;
  questionCountBadgeLabel: string;
  topicLede: string;
  onClose: () => void;
  closeAriaLabel: string;
  children: React.ReactNode;
  footer: React.ReactNode;
  className?: string;
};

export function ScreeningHubShell({
  roleTitle,
  titleId,
  durationBadgeLabel,
  questionCountBadgeLabel,
  topicLede,
  onClose,
  closeAriaLabel,
  children,
  footer,
  className,
}: ScreeningHubShellProps) {
  return (
    <div
      className={cn(
        "relative flex w-full min-w-0 max-w-[min(1064px,100%)] flex-col gap-8 overflow-x-hidden overflow-y-auto rounded-[24px] bg-white p-6 shadow-[0px_8px_32px_rgba(0,0,0,0.16)] sm:p-8 lg:gap-[43px] lg:p-[40px]",
        className,
      )}
      onMouseDown={(e) => e.stopPropagation()}
      data-node-id="16178:130616"
    >
      <header
        className="relative z-[1] flex min-w-0 shrink-0 items-start justify-between gap-4 bg-white"
        data-node-id="screening-hub-header"
      >
        <div className="flex min-w-0 max-w-[840px] flex-col gap-[10px]">
          <div className="flex flex-wrap items-center gap-[15px]">
            <h2
              id={titleId}
              className="min-w-0 font-[family-name:var(--font-lexend)] text-2xl font-semibold leading-[1.2] text-text-primary"
            >
              {roleTitle}
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <VrAiDurationBadge
                variant="duration"
                label={durationBadgeLabel}
              />
              <VrAiDurationBadge
                variant="questions"
                label={questionCountBadgeLabel}
              />
            </div>
          </div>
          <p className="w-full font-[family-name:var(--font-be-vietnam-pro)] text-sm font-light italic leading-[1.4] tracking-[0] text-text-tertiary">
            {topicLede}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="flex size-[29px] shrink-0 items-center justify-center rounded-full text-text-primary hover:bg-background-subtle"
          aria-label={closeAriaLabel}
        >
          <X className="size-[22px]" strokeWidth={2} aria-hidden />
        </button>
      </header>

      <div className="relative z-0 min-w-0 flex-1">{children}</div>

      <footer
        className="relative z-[1] flex min-w-0 shrink-0 flex-col flex-wrap items-stretch gap-8 bg-white lg:flex-row lg:items-end lg:justify-between lg:gap-6"
        data-node-id="screening-hub-footer"
      >
        {footer}
      </footer>
    </div>
  );
}
