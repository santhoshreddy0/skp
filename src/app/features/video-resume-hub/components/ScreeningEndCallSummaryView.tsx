"use client";

import Image from "next/image";
import * as React from "react";
import { cn } from "@lib/utils";
import {
  SCREENING_END_CALL_SUMMARY_ASSETS,
  SCREENING_END_CALL_SUMMARY_HOW_WE_USE_LINES,
  SCREENING_END_CALL_SUMMARY_SKILL_TAGS,
  SCREENING_END_CALL_SUMMARY_UI,
  SCREENING_END_CALL_SUMMARY_WHAT_YOU_COVERED_PARTS,
} from "../constants/screening-end-call-summary.constants";
import { SCREENING_LIVE_SESSION_LAYOUT } from "../constants/screening-live-session.constants";
import { ScreeningFigmaNisaIcon20 } from "./ScreeningLiveSessionView";

function SummaryHeroVideoBackdrop({ stream }: { stream: MediaStream | null }) {
  const ref = React.useRef<HTMLVideoElement | null>(null);
  React.useEffect(() => {
    const el = ref.current;
    if (el) el.srcObject = stream ?? null;
  }, [stream]);
  if (!stream) return null;
  return (
    <>
      <video
        ref={ref}
        autoPlay
        muted
        playsInline
        className="pointer-events-none absolute inset-0 z-0 size-full rounded-[15px] object-cover"
        style={{ transform: "scaleX(-1)" }}
      />
      <div
        className="pointer-events-none absolute inset-0 z-0 rounded-[15px] bg-black/35 mix-blend-multiply"
        aria-hidden
      />
    </>
  );
}

function ScreeningEndCallSkillChip({ label }: { label: string }) {
  const { skillTick } = SCREENING_END_CALL_SUMMARY_ASSETS;
  return (
    <div
      className="inline-flex items-center gap-2.5 rounded px-2.5 py-2"
      style={{ backgroundColor: "#ede9ff" }}
      data-node-id="16084:2038"
    >
      <span className="whitespace-nowrap font-[family-name:var(--font-be-vietnam-pro)] text-xs font-semibold leading-[1.2] tracking-[0] text-[#4e3aa6]">
        {label}
      </span>
      <span
        className="flex size-4 shrink-0 items-center justify-center rounded-[72px]"
        style={{ backgroundColor: "#8c72ff" }}
        aria-hidden
      >
        <span className="relative size-[15px] shrink-0 overflow-hidden">
          <Image
            alt=""
            src={skillTick}
            width={15}
            height={15}
            className="block size-full max-w-none object-contain"
            unoptimized
          />
        </span>
      </span>
    </div>
  );
}

export type ScreeningEndCallSummaryViewProps = {
  dateLabel: string;
  onBackToEntries: () => void;

  onReRecord?: () => void;

  heroCameraStream?: MediaStream | null;

  hideReRecord?: boolean;
  className?: string;
};

export function ScreeningEndCallSummaryView({
  dateLabel,
  onBackToEntries,
  onReRecord,
  heroCameraStream = null,
  hideReRecord = false,
  className,
}: ScreeningEndCallSummaryViewProps) {
  const assets = SCREENING_END_CALL_SUMMARY_ASSETS;
  const showReRecord = !hideReRecord && onReRecord != null;

  return (
    <div
      className={cn(
        "flex w-full min-w-0 max-w-[min(1092px,100%)] flex-col items-start justify-center overflow-hidden rounded-[24px] bg-white p-6 sm:p-10",
        className,
      )}
      style={{ gap: SCREENING_LIVE_SESSION_LAYOUT.SECTION_GAP_PX }}
      data-name="Laptop / Video Resume / Screening Mode Popup"
    >
      <div
        className="relative flex aspect-[1012/495] w-full max-w-[1012px] shrink-0 flex-col items-center justify-center self-center rounded-[15px] p-[14px]"
        data-node-id="16317:2497"
        data-name="Video + Transcript"
      >
        {heroCameraStream ? (
          <SummaryHeroVideoBackdrop stream={heroCameraStream} />
        ) : (
          <Image
            alt=""
            src={assets.videoBackdrop}
            fill
            className="pointer-events-none rounded-[15px] object-cover mix-blend-darken"
            sizes="1012px"
            unoptimized
            priority={false}
          />
        )}
        <div
          className="relative z-[1] flex max-h-[calc(100%-1rem)] w-full min-w-0 max-w-[min(900px,100%)] min-h-[420px] shrink-0 flex-col gap-5 overflow-y-auto rounded-[12px] bg-white p-[25px]"
          data-node-id="16317:2498"
          data-name="Confirmation Popup"
        >
          <div
            className="flex w-full flex-col gap-[5px]"
            data-node-id="16317:2499"
            data-name="Header"
          >
            <h2 className="font-[family-name:var(--font-lexend)] text-xl font-semibold leading-[1.2] tracking-[-0.4px] text-[#001a32]">
              {SCREENING_END_CALL_SUMMARY_UI.TITLE}
            </h2>
            <div
              className="flex flex-wrap items-center gap-[5px]"
              data-node-id="16317:2501"
              data-name="Video Details"
            >
              <span className="font-[family-name:var(--font-lexend)] text-xs font-normal leading-[1.2] tracking-[-0.48px] text-[#6e6e6e]">
                {SCREENING_END_CALL_SUMMARY_UI.DURATION_SEGMENT}
              </span>
              <span className="relative size-[5px] shrink-0 overflow-hidden">
                <Image
                  src={assets.recordDot}
                  alt=""
                  width={5}
                  height={5}
                  className="block size-full"
                  unoptimized
                />
              </span>
              <span className="font-[family-name:var(--font-lexend)] text-xs font-normal leading-[1.2] tracking-[-0.48px] text-[#6e6e6e]">
                {SCREENING_END_CALL_SUMMARY_UI.MODE_SEGMENT}
              </span>
              <span className="relative size-[5px] shrink-0 overflow-hidden">
                <Image
                  src={assets.recordDot}
                  alt=""
                  width={5}
                  height={5}
                  className="block size-full"
                  unoptimized
                />
              </span>
              <span className="font-[family-name:var(--font-lexend)] text-xs font-normal leading-[1.2] tracking-[-0.48px] text-[#6e6e6e]">
                {dateLabel}
              </span>
            </div>
          </div>

          <div
            className="flex w-full flex-col gap-2.5"
            data-node-id="16317:2507"
            data-name="Summary"
          >
            <p className="font-[family-name:var(--font-lexend)] text-xs font-normal leading-[1.2] tracking-[-0.48px] text-[#6e6e6e]">
              {SCREENING_END_CALL_SUMMARY_UI.WHAT_YOU_COVERED_LABEL}
            </p>
            <p className="min-w-0 max-w-full font-[family-name:var(--font-be-vietnam-pro)] text-sm font-normal leading-[1.4] tracking-[0] text-[#001a32]">
              {SCREENING_END_CALL_SUMMARY_WHAT_YOU_COVERED_PARTS.map(
                (part, i) =>
                  part.type === "highlight" ? (
                    <span
                      key={i}
                      className="font-bold tracking-[-0.28px] text-[#8c72ff]"
                    >
                      {part.text}
                    </span>
                  ) : (
                    <span key={i}>{part.text}</span>
                  ),
              )}
            </p>
          </div>

          <div
            className="flex w-full flex-col gap-2.5"
            data-node-id="16317:2511"
            data-name="Skills Extracted"
          >
            <p className="font-[family-name:var(--font-lexend)] text-xs font-normal leading-[1.2] tracking-[-0.48px] text-[#6e6e6e]">
              {SCREENING_END_CALL_SUMMARY_UI.SKILLS_EXTRACTED_LABEL}
            </p>
            <div
              className="flex w-full max-w-[689px] flex-wrap gap-x-2.5 gap-y-1.5"
              data-node-id="16317:2514"
              data-name="Skills"
            >
              {SCREENING_END_CALL_SUMMARY_SKILL_TAGS.map((skill) => (
                <ScreeningEndCallSkillChip key={skill} label={skill} />
              ))}
            </div>
          </div>

          <div
            className="flex w-full flex-col gap-2.5"
            data-node-id="16317:2520"
            data-name="How we'll use this"
          >
            <p className="font-[family-name:var(--font-lexend)] text-xs font-normal leading-[1.2] tracking-[-0.48px] text-[#6e6e6e]">
              {SCREENING_END_CALL_SUMMARY_UI.HOW_WE_USE_LABEL}
            </p>
            <ul className="flex flex-col gap-2.5">
              {SCREENING_END_CALL_SUMMARY_HOW_WE_USE_LINES.map((line, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5"
                  data-node-id={
                    idx === 0
                      ? "16317:2523"
                      : idx === 1
                        ? "16317:2526"
                        : "16317:2529"
                  }
                >
                  <span className="mt-0.5 shrink-0">
                    <ScreeningFigmaNisaIcon20
                      star1={assets.nisaStar1}
                      star2={assets.nisaStar2}
                      star3={assets.nisaStar3}
                    />
                  </span>
                  <p className="min-w-0 flex-1 font-[family-name:var(--font-be-vietnam-pro)] text-sm font-normal leading-[1.4] tracking-[0] text-[#001a32]">
                    {line}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div
        className="flex w-full shrink-0 flex-col items-stretch justify-end gap-4 min-[400px]:flex-row min-[400px]:justify-end"
        data-node-id="16317:2532"
        data-name="VR Bottom Bar"
      >
        <div
          className={cn(
            "flex w-full flex-col gap-3 min-[400px]:ml-auto min-[400px]:w-auto min-[400px]:flex-row min-[400px]:justify-end min-[400px]:gap-4",
            hideReRecord && "min-[400px]:justify-center",
          )}
          data-node-id="16317:2533"
          data-name="CTA Buttons"
        >
          {showReRecord ? (
            <button
              type="button"
              onClick={onReRecord}
              className="flex h-11 w-full min-w-0 shrink-0 items-center justify-center rounded-full bg-[#f4f4f4] font-[family-name:var(--font-lexend)] text-sm font-medium leading-[1.2] text-[#001a32] min-[400px]:h-[44px] min-[400px]:w-[180px]"
              data-node-id="16317:2534"
              data-name="Record Audio CTA Button"
            >
              {SCREENING_END_CALL_SUMMARY_UI.RE_RECORD_CTA}
            </button>
          ) : null}
          <button
            type="button"
            onClick={onBackToEntries}
            className={cn(
              "flex h-11 min-w-0 shrink-0 items-center justify-center rounded-full bg-[#001a32] font-[family-name:var(--font-lexend)] text-sm font-medium leading-[1.2] text-white min-[400px]:h-[44px] min-[400px]:w-[180px]",
              hideReRecord
                ? "w-full max-w-[320px] self-center min-[400px]:max-w-none"
                : "w-full",
            )}
            data-node-id="16317:2535"
            data-name="Record Video CTA Button"
          >
            {SCREENING_END_CALL_SUMMARY_UI.BACK_TO_ENTRIES_CTA}
          </button>
        </div>
      </div>
    </div>
  );
}
