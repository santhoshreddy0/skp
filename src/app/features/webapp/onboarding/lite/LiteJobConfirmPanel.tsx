"use client";

import type { ReactNode } from "react";
import {
  LITE_JOB_LOCATION_ICON_SRC,
  LITE_JOB_ORG_LOGO_SRC,
} from "./lite-confirm-assets";
import { LITE_CONFIRM_JOB } from "./constants";

function AiTag({ children }: { children: ReactNode }) {
  return (
    <span className="lite-job-confirm-panel__tag inline-flex shrink-0 items-center justify-center rounded-[1000px] border border-[#8c72ff] bg-[#ede9ff] px-2.5 py-1 font-display text-[11px] font-normal leading-[1.2] tracking-[-0.48px] text-[#4e3aa6] sm:px-3 sm:text-xs">
      {children}
    </span>
  );
}

export function LiteJobConfirmPanel() {
  return (
    <div className="lite-job-confirm-panel flex w-full max-w-[832px] flex-col justify-center rounded-[10px] bg-[#f4f4f4] px-4 py-3 sm:h-[120px] sm:px-6 sm:py-2.5">
      <div className="lite-job-confirm-panel__row flex w-full min-w-0 flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:gap-[15px]">
        <div className="relative size-11 shrink-0 overflow-hidden rounded-[38.4px] shadow-[2.743px_2.743px_9.6px_2.743px_rgba(191,191,191,0.25)] sm:size-12">
          <img
            src={LITE_JOB_ORG_LOGO_SRC}
            alt=""
            width={48}
            height={48}
            className="size-full object-cover"
            draggable={false}
          />
        </div>
        <div className="lite-job-confirm-panel__info flex min-w-0 flex-1 flex-col gap-2.5 sm:gap-3">
          <div className="lite-job-confirm-panel__top flex w-full min-w-0 flex-col items-start gap-2 sm:h-auto sm:flex-row sm:items-center sm:gap-2.5">
            <p className="lite-job-confirm-panel__title w-full min-w-0 font-display text-base font-semibold leading-[1.2] tracking-[-0.36px] text-[#001a32] sm:flex-1 sm:truncate sm:text-lg">
              {LITE_CONFIRM_JOB.title}
            </p>
            <div className="lite-job-confirm-panel__tags flex w-full flex-wrap items-center gap-2 sm:w-auto sm:shrink-0">
              <AiTag>{LITE_CONFIRM_JOB.durationTag}</AiTag>
              <AiTag>{LITE_CONFIRM_JOB.questionsTag}</AiTag>
            </div>
          </div>
          <div className="lite-job-confirm-panel__location inline-flex min-h-[26px] max-w-full items-center gap-1 self-start rounded-[4px] border-[0.5px] border-solid border-[#cbcbcb] px-1.5 py-1">
            <span className="relative size-[18px] shrink-0">
              <img
                src={LITE_JOB_LOCATION_ICON_SRC}
                alt=""
                width={18}
                height={18}
                className="size-full object-contain"
                draggable={false}
              />
            </span>
            <span className="min-w-0 font-display text-[11px] font-normal leading-[1.2] tracking-[-0.48px] text-[#4a4a4a] sm:text-xs">
              {LITE_CONFIRM_JOB.locationLabel}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
