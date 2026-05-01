"use client";

import Image from "next/image";
import * as React from "react";
import { cn } from "@lib/utils";
import type { JournalingPostSessionSummaryPart } from "../types/journaling-post-session-summary.types";
import { JournalingExtractedSkillChip } from "./JournalingExtractedSkillChip";

export type JournalingPostSessionSummaryViewProps = {
  title: string;
  metadataLine: string;
  whatYouCoveredLabel: string;
  whatYouCoveredParts: readonly JournalingPostSessionSummaryPart[];
  skillsLabel: string;
  skillTags: readonly string[];
  howWeUseLabel: string;
  howWeUseLines: readonly string[];
  reRecordCta: string;
  backToEntriesCta: string;
  onReRecord: () => void;
  onBackToEntries: () => void;
  rootDataNodeId?: string;
  className?: string;
};

export function JournalingPostSessionSummaryView({
  title,
  metadataLine,
  whatYouCoveredLabel,
  whatYouCoveredParts,
  skillsLabel,
  skillTags,
  howWeUseLabel,
  howWeUseLines,
  reRecordCta,
  backToEntriesCta,
  onReRecord,
  onBackToEntries,
  rootDataNodeId,
  className,
}: JournalingPostSessionSummaryViewProps) {
  return (
    <div
      className={cn("flex w-full min-w-0 flex-col gap-6 sm:gap-9", className)}
      data-node-id={rootDataNodeId}
    >
      <div
        className="relative flex w-full min-w-0 max-w-[1012px] flex-col rounded-[15px] border border-border-default p-3 sm:p-[14px] lg:min-h-[495px]"
        data-node-id="16589:1782"
      >
        <div
          className="pointer-events-none absolute inset-0 rounded-[15px] bg-[#f4f4f4] mix-blend-darken"
          aria-hidden
        />
        <div
          className="relative z-[1] flex w-full min-w-0 flex-col gap-5 rounded-[12px] bg-white p-5 sm:p-[25px]"
          data-node-id="16589:1783"
        >
          <div
            className="flex w-full min-w-0 flex-col gap-[5px] text-left"
            data-node-id="16589:1784"
          >
            <h2 className="font-[family-name:var(--font-lexend)] text-lg font-semibold leading-[1.2] tracking-[-0.4px] text-text-primary sm:text-xl">
              {title}
            </h2>
            <p
              className="font-[family-name:var(--font-lexend)] text-xs font-normal leading-[1.2] tracking-[-0.48px] text-text-tertiary"
              data-node-id="16589:1786"
            >
              {metadataLine}
            </p>
          </div>

          <div
            className="flex w-full min-w-0 flex-col gap-2.5 text-left"
            data-node-id="16589:1792"
          >
            <p className="font-[family-name:var(--font-lexend)] text-xs font-normal uppercase leading-[1.2] tracking-[-0.48px] text-text-tertiary">
              {whatYouCoveredLabel}
            </p>
            <p className="min-w-0 break-words font-be-vietnam-pro text-sm font-normal leading-[1.4] tracking-[0] text-text-primary">
              {whatYouCoveredParts.map((part, i) =>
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
            className="flex w-full min-w-0 flex-col gap-2.5 text-left"
            data-node-id="16589:1796"
          >
            <p className="font-[family-name:var(--font-lexend)] text-xs font-normal uppercase leading-[1.2] tracking-[-0.48px] text-text-tertiary">
              {skillsLabel}
            </p>
            <div className="flex w-full min-w-0 max-w-[689px] flex-wrap gap-x-2.5 gap-y-1.5">
              {skillTags.map((skill) => (
                <JournalingExtractedSkillChip key={skill} label={skill} />
              ))}
            </div>
          </div>

          <div
            className="flex w-full min-w-0 flex-col gap-2.5 text-left"
            data-node-id="16589:1805"
          >
            <p className="font-[family-name:var(--font-lexend)] text-xs font-normal uppercase leading-[1.2] tracking-[-0.48px] text-text-tertiary">
              {howWeUseLabel}
            </p>
            <ul className="flex w-full flex-col gap-2.5">
              {howWeUseLines.map((line) => (
                <li key={line} className="flex items-start gap-2.5">
                  <span className="relative mt-0.5 size-5 shrink-0" aria-hidden>
                    <Image
                      alt=""
                      src="/Talena-AI-Icon.svg"
                      width={20}
                      height={20}
                      className="block size-full"
                      draggable={false}
                    />
                  </span>
                  <p className="min-w-0 flex-1 break-words font-be-vietnam-pro text-sm font-normal leading-[1.4] tracking-[0] text-text-primary">
                    {line}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div
        className="flex w-full min-w-0 shrink-0 flex-col gap-3 min-[400px]:flex-row min-[400px]:flex-wrap min-[400px]:justify-end min-[400px]:gap-4"
        data-node-id="16589:1817"
      >
        <button
          type="button"
          onClick={onReRecord}
          className="flex h-11 w-full min-w-0 items-center justify-center rounded-full px-5 font-[family-name:var(--font-lexend)] text-sm font-medium leading-[1.2] tracking-[0] text-text-primary min-[400px]:h-[44px] min-[400px]:w-[180px] min-[400px]:shrink-0"
          style={{
            backgroundColor: "var(--color-neutral-200, #f4f4f4)",
          }}
        >
          {reRecordCta}
        </button>
        <button
          type="button"
          onClick={onBackToEntries}
          className="flex h-11 w-full min-w-0 items-center justify-center rounded-full bg-[#001A32] px-5 font-[family-name:var(--font-lexend)] text-sm font-medium leading-[1.2] tracking-[0] text-white hover:bg-[#001a32]/90 min-[400px]:h-[44px] min-[400px]:w-[180px] min-[400px]:shrink-0"
        >
          {backToEntriesCta}
        </button>
      </div>
    </div>
  );
}
