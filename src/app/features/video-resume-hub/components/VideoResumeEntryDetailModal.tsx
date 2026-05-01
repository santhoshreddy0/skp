"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { FastForward, RotateCcw } from "lucide-react";
import { cn } from "@lib/utils";
import type { VideoResumeHubEntryCardMeta } from "../constants/video-resume-hub-landing.constants";
import {
  VIDEO_RESUME_ENTRY_DETAIL_ASSETS,
  VIDEO_RESUME_ENTRY_DETAIL_AUDIO,
  VIDEO_RESUME_ENTRY_DETAIL_JOURNALING,
  VIDEO_RESUME_ENTRY_DETAIL_SCREENING,
  VIDEO_RESUME_ENTRY_DETAIL_UI,
} from "../constants/video-resume-entry-detail-modal.constants";

const TITLE_ID = "video-resume-entry-detail-title";

type CoverPart = { t: "text"; v: string } | { t: "highlight"; v: string };

function entryDetailDateLabel(meta: VideoResumeHubEntryCardMeta) {
  const key = meta.month.slice(0, 3).toLowerCase();
  const map: Record<string, string> = {
    jan: "01",
    feb: "02",
    mar: "03",
    apr: "04",
    may: "05",
    jun: "06",
    jul: "07",
    aug: "08",
    sep: "09",
    oct: "10",
    nov: "11",
    dec: "12",
  };
  const mm = map[key] ?? "MM";
  const d = Number.parseInt(meta.day, 10);
  const dd = Number.isFinite(d) ? String(d).padStart(2, "0") : meta.day;
  return `${mm}/${dd}/26`;
}

function roughNegativeDuration(meta: VideoResumeHubEntryCardMeta) {
  const m = meta.duration.match(/(\d+)\s*min/);
  const mins = m ? Number(m[1]) : 10;
  return `-${String(mins).padStart(2, "0")}:00`;
}

function detailBodyFor(meta: VideoResumeHubEntryCardMeta): {
  parts: readonly CoverPart[];
  skills: readonly string[];
} {
  if (meta.category === "Screening") {
    return {
      parts: VIDEO_RESUME_ENTRY_DETAIL_SCREENING.whatYouCoveredParts,
      skills: VIDEO_RESUME_ENTRY_DETAIL_SCREENING.skills,
    };
  }
  if (meta.category === "Audio") {
    return {
      parts: VIDEO_RESUME_ENTRY_DETAIL_AUDIO.whatYouCoveredParts,
      skills: VIDEO_RESUME_ENTRY_DETAIL_AUDIO.skills,
    };
  }
  return {
    parts: VIDEO_RESUME_ENTRY_DETAIL_JOURNALING.whatYouCoveredParts,
    skills: VIDEO_RESUME_ENTRY_DETAIL_JOURNALING.skills,
  };
}

function SkillPill({ label }: { label: string }) {
  const tick = VIDEO_RESUME_ENTRY_DETAIL_ASSETS.skillTick;
  return (
    <span className="inline-flex items-center gap-2.5 rounded-[4px] bg-[#ede9ff] px-2.5 py-2">
      <span className="font-[family-name:var(--font-be-vietnam-pro)] text-xs font-semibold leading-[1.2] tracking-normal text-[#4e3aa6]">
        {label}
      </span>
      <span className="relative flex size-4 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#8c72ff] p-[1.2px]">
        <Image
          src={tick}
          alt=""
          width={15}
          height={15}
          className="size-[13px] object-contain"
          unoptimized
        />
      </span>
    </span>
  );
}

export type VideoResumeEntryDetailModalProps = {
  open: boolean;
  onClose: () => void;
  meta: VideoResumeHubEntryCardMeta | null;
  posterSrc: string | null;
};

export function VideoResumeEntryDetailModal({
  open,
  onClose,
  meta,
  posterSrc,
}: VideoResumeEntryDetailModalProps) {
  const [mounted, setMounted] = React.useState(false);
  const assets = VIDEO_RESUME_ENTRY_DETAIL_ASSETS;

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  React.useEffect(() => {
    if (!open) return;
    const prevBody = document.body.style.overflow;
    const prevHtml = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevBody;
      document.documentElement.style.overflow = prevHtml;
    };
  }, [open]);

  if (!open || !meta || !posterSrc) return null;
  if (!mounted) return null;

  const { parts, skills } = detailBodyFor(meta);
  const dateLine = entryDetailDateLabel(meta);
  const metaSegments = [meta.duration, meta.category, dateLine];
  const negRemaining = roughNegativeDuration(meta);
  const poster = meta.category === "Audio" ? assets.videoPoster : posterSrc;

  return createPortal(
    <div
      className="fixed inset-0 z-[103] flex min-w-0 items-center justify-center overflow-y-auto overflow-x-hidden bg-black/60 p-4 sm:p-6"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal
        aria-labelledby={TITLE_ID}
        className={cn(
          "relative my-6 w-full min-w-0 max-w-[min(1092px,100%)] rounded-[24px] bg-white shadow-[0px_24px_48px_rgba(0,0,0,0.12)]",
          "flex flex-col gap-[43px] p-10 max-sm:p-6",
        )}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex w-full shrink-0 flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 w-full max-w-[min(840px,100%)] flex-col gap-3 pr-0 sm:w-auto sm:pr-2">
            <h2
              id={TITLE_ID}
              className="font-[family-name:var(--font-lexend)] text-2xl font-semibold leading-[1.2] text-[#001a32]"
            >
              {meta.title}
            </h2>
            <div className="flex flex-wrap items-center gap-[5px]">
              {metaSegments.map((segment, i) => (
                <React.Fragment key={`${segment}-${i}`}>
                  {i > 0 ? (
                    <span className="relative size-[5px] shrink-0 overflow-hidden">
                      <Image
                        src={assets.recordDot}
                        alt=""
                        width={5}
                        height={5}
                        className="block size-full object-contain"
                        unoptimized
                      />
                    </span>
                  ) : null}
                  <span className="font-[family-name:var(--font-lexend)] text-xs font-normal leading-[1.2] tracking-[-0.48px] text-[#6e6e6e]">
                    {segment}
                  </span>
                </React.Fragment>
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex size-[29px] shrink-0 items-center justify-center self-end rounded-md text-[#001a32] opacity-80 transition hover:opacity-100 sm:self-auto"
            aria-label="Close"
          >
            <Image
              src={assets.close}
              alt=""
              width={29}
              height={29}
              className="size-[29px] object-contain"
              unoptimized
            />
          </button>
        </div>

        <div
          className="flex w-full min-w-0 shrink-0 flex-col gap-5 lg:h-[374px] lg:flex-row lg:flex-nowrap lg:items-stretch lg:gap-5"
          data-name="Video + Info"
        >
          <div
            className="relative isolate flex h-[240px] w-full shrink-0 flex-col items-stretch justify-end overflow-hidden rounded-[15px] sm:h-[280px] lg:h-full lg:w-[580px] lg:max-w-[580px]"
            data-name="Video Window"
          >
            <Image
              src={poster}
              alt=""
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 580px"
              unoptimized
            />
            <div className="absolute inset-x-0 bottom-0 flex flex-col gap-2 bg-gradient-to-b from-transparent to-black px-6 pb-4 pt-8">
              <div className="flex w-full flex-col gap-1">
                <div className="flex w-full items-center justify-between whitespace-nowrap font-[family-name:var(--font-be-vietnam-pro)] text-sm font-normal leading-[1.4] tracking-normal text-white">
                  <span>{VIDEO_RESUME_ENTRY_DETAIL_UI.PLAYER_CURRENT}</span>
                  <span className="text-right">{negRemaining}</span>
                </div>
                <div className="relative h-2.5 w-full shrink-0">
                  <Image
                    src={assets.progressBar}
                    alt=""
                    width={560}
                    height={10}
                    className="h-2.5 w-full object-fill object-center"
                    unoptimized
                  />
                </div>
              </div>
              <div className="flex items-center gap-3 text-white">
                <span className="flex size-7 shrink-0 items-center justify-center">
                  <Image
                    src={assets.playIcon}
                    alt=""
                    width={22}
                    height={22}
                    className="object-contain"
                    unoptimized
                  />
                </span>
                <span className="relative flex size-6 shrink-0 items-center justify-center text-white">
                  <RotateCcw
                    className="size-5"
                    strokeWidth={1.75}
                    aria-hidden
                  />
                  <span className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 font-[family-name:var(--font-be-vietnam-pro)] text-xs font-medium leading-[1.4]">
                    {VIDEO_RESUME_ENTRY_DETAIL_UI.PLAYER_SKIP_LABEL}
                  </span>
                </span>
                <span className="relative flex size-6 shrink-0 items-center justify-center text-white">
                  <FastForward
                    className="size-5"
                    strokeWidth={1.75}
                    aria-hidden
                  />
                  <span className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 font-[family-name:var(--font-be-vietnam-pro)] text-xs font-medium leading-[1.4]">
                    {VIDEO_RESUME_ENTRY_DETAIL_UI.PLAYER_SKIP_LABEL}
                  </span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex min-w-0 w-full shrink-0 flex-col gap-[30px] lg:w-[412px]">
            <div className="flex w-full flex-col gap-2.5">
              <p className="font-[family-name:var(--font-lexend)] text-xs font-normal uppercase leading-[1.2] tracking-[-0.48px] text-[#6e6e6e]">
                {VIDEO_RESUME_ENTRY_DETAIL_UI.WHAT_YOU_COVERED}
              </p>
              <p className="font-[family-name:var(--font-be-vietnam-pro)] text-sm font-normal leading-[1.4] tracking-normal text-[#001a32]">
                {parts.map((part, idx) =>
                  part.t === "highlight" ? (
                    <span
                      key={idx}
                      className="font-bold text-[#8c72ff] tracking-[-0.28px]"
                    >
                      {part.v}
                    </span>
                  ) : (
                    <span key={idx}>{part.v}</span>
                  ),
                )}
              </p>
            </div>
            <div className="flex w-full flex-col gap-2.5">
              <p className="font-[family-name:var(--font-lexend)] text-xs font-normal uppercase leading-[1.2] tracking-[-0.48px] text-[#6e6e6e]">
                {VIDEO_RESUME_ENTRY_DETAIL_UI.SKILLS_EXTRACTED}
              </p>
              <div className="grid w-full grid-cols-1 gap-x-2.5 gap-y-[5px] min-[480px]:grid-cols-2">
                {skills.map((s) => (
                  <SkillPill key={s} label={s} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
