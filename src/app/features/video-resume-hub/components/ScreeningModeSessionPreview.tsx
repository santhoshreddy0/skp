"use client";

import * as React from "react";
import Image from "next/image";
import { cn } from "@lib/utils";
import {
  SCREENING_MODE_SESSION_PREVIEW_COLORS,
  SCREENING_MODE_SESSION_PREVIEW_DEFAULT_HERO_URL,
  SCREENING_MODE_SESSION_PREVIEW_ASSETS,
  SCREENING_MODE_SESSION_PREVIEW_LAYOUT,
  SCREENING_MODE_SESSION_PREVIEW_UI,
} from "../constants/screening-mode-session-preview.constants";
import type { ScreeningSessionTopicTag } from "../types/screening-hub.types";
import { ScreeningSessionTopicTagGrid } from "./ScreeningSessionTopicTagGrid";
import { VrAiDurationBadge } from "./VrAiDurationBadge";

export type ScreeningModeSessionPreviewProps = {
  titleId: string;
  roleTitle: string;
  durationBadgeLabel: string;
  questionCountBadgeLabel: string;
  topicTags: readonly ScreeningSessionTopicTag[];
  heroImageUrl?: string | null;

  heroCameraStream?: MediaStream | null;
  onClose: () => void;
  onStartSession: () => void;
  startDisabled?: boolean;
  preflightHint?: string | null;
  preflightBusy?: boolean;
};

const L = SCREENING_MODE_SESSION_PREVIEW_LAYOUT;

function SessionPreviewHeroCamera({ stream }: { stream: MediaStream | null }) {
  const ref = React.useRef<HTMLVideoElement | null>(null);
  React.useEffect(() => {
    const el = ref.current;
    if (el) el.srcObject = stream ?? null;
  }, [stream]);
  if (!stream) return null;
  return (
    <video
      ref={ref}
      autoPlay
      muted
      playsInline
      className="absolute inset-0 z-0 size-full rounded-[15px] object-cover mix-blend-darken"
      style={{ transform: "scaleX(-1)" }}
    />
  );
}

export function ScreeningModeSessionPreview({
  titleId,
  roleTitle,
  durationBadgeLabel,
  questionCountBadgeLabel,
  topicTags,
  heroImageUrl,
  heroCameraStream = null,
  onClose,
  onStartSession,
  startDisabled,
  preflightHint = null,
  preflightBusy = false,
}: ScreeningModeSessionPreviewProps) {
  const useLiveCamera = heroCameraStream != null;

  const primaryHero = React.useMemo(
    () =>
      heroImageUrl?.trim() ||
      SCREENING_MODE_SESSION_PREVIEW_ASSETS.VIDEO_TRANSCRIPT_COVER,
    [heroImageUrl],
  );
  const [heroSrc, setHeroSrc] = React.useState(primaryHero);

  React.useEffect(() => {
    setHeroSrc(primaryHero);
  }, [primaryHero]);

  const duration = durationBadgeLabel.trim();
  const questions = questionCountBadgeLabel.trim();

  return (
    <div
      className={cn(
        "relative flex w-full min-w-0 max-w-[min(1092px,100%)] flex-col items-start justify-center overflow-hidden rounded-[24px] bg-white p-6 shadow-[0px_8px_32px_rgba(0,0,0,0.16)] sm:p-10",
      )}
      style={{ gap: L.SECTION_GAP_PX }}
      data-name="Laptop / Video Resume / Screening Mode Popup"
    >
      <button
        type="button"
        onClick={onClose}
        className="sr-only focus:not-sr-only focus:absolute focus:left-6 focus:top-6 focus:z-[50] focus:rounded-md focus:bg-white focus:px-3 focus:py-2 focus:shadow-md"
      >
        {SCREENING_MODE_SESSION_PREVIEW_UI.CLOSE_ARIA}
      </button>

      <div
        className="flex w-full shrink-0 flex-col items-center justify-center"
        style={{ height: L.HERO_HEIGHT_PX }}
        data-node-id="16178:130701"
        data-name="Video + Info"
      >
        <div
          className="relative flex shrink-0 flex-col items-center justify-center overflow-hidden rounded-[15px] p-[14px]"
          style={{
            height: L.HERO_HEIGHT_PX,
            maxWidth: L.VIDEO_FRAME_MAX_WIDTH_PX,
            width: "100%",
          }}
          data-node-id="16178:130702"
          data-name="Video + Transcript"
        >
          <div className="pointer-events-none absolute inset-0 z-0">
            {useLiveCamera ? (
              <SessionPreviewHeroCamera stream={heroCameraStream} />
            ) : (
              <Image
                src={heroSrc}
                alt=""
                fill
                priority
                sizes="(max-width: 1200px) 100vw, 1012px"
                className="rounded-[15px] object-cover mix-blend-darken"
                onError={() => {
                  setHeroSrc((prev) =>
                    prev === SCREENING_MODE_SESSION_PREVIEW_DEFAULT_HERO_URL
                      ? prev
                      : SCREENING_MODE_SESSION_PREVIEW_DEFAULT_HERO_URL,
                  );
                }}
              />
            )}
          </div>

          <div
            className="relative z-10 flex w-full max-w-[900px] shrink-0 flex-col items-center bg-white"
            style={{
              minHeight: L.CARD_MIN_HEIGHT_PX,
              padding: L.CARD_PADDING_PX,
              borderRadius: L.CARD_CORNER_RADIUS_PX,
              gap: L.CARD_MAJOR_GAP_PX,
            }}
            data-node-id="16178:130703"
            data-name="Confirmation Popup"
          >
            <div
              className="flex w-full shrink-0 flex-col items-center"
              style={{ gap: L.HEADER_STACK_GAP_PX }}
              data-node-id="16178:130704"
              data-name="Header"
            >
              <div
                className="flex shrink-0 flex-col justify-center text-center font-[family-name:var(--font-lexend)] text-[20px] font-semibold leading-[1.2] tracking-[-0.4px] text-[color:var(--text-primary,#001a32)]"
                data-node-id="16178:130705"
              >
                <h2 id={titleId}>{roleTitle}</h2>
              </div>
              <div
                className="flex shrink-0 items-center justify-center"
                style={{ gap: L.HEADER_STACK_GAP_PX }}
                data-node-id="16178:130706"
                data-name="Video Details"
              >
                <VrAiDurationBadge variant="duration" label={duration} />
                <span
                  className="relative shrink-0 overflow-hidden"
                  style={{
                    width: L.STATS_ICON_PX,
                    height: L.STATS_ICON_PX,
                  }}
                  data-node-id="16178:130708"
                  data-name="iconixto/solid/record"
                  aria-hidden
                >
                  <Image
                    src={
                      SCREENING_MODE_SESSION_PREVIEW_ASSETS.STATS_SEPARATOR_ICON
                    }
                    alt=""
                    width={L.STATS_ICON_PX}
                    height={L.STATS_ICON_PX}
                    className="block size-full max-w-none"
                    unoptimized
                  />
                </span>
                <VrAiDurationBadge variant="questions" label={questions} />
              </div>
            </div>

            <div
              className="flex shrink-0 flex-col items-center justify-center"
              style={{ gap: L.HEADER_STACK_GAP_PX }}
              data-node-id="16178:130712"
              data-name="Summary"
            >
              <div
                className="flex shrink-0 items-center justify-center"
                data-node-id="16178:130713"
                data-name="Tag"
              >
                <p
                  className="text-center font-[family-name:var(--font-lexend)] text-xs font-normal leading-[1.2] tracking-[-0.48px] text-[#6e6e6e]"
                  data-node-id="16178:130714"
                >
                  {SCREENING_MODE_SESSION_PREVIEW_UI.TOPICS_SECTION_LABEL}
                </p>
              </div>
              <ScreeningSessionTopicTagGrid tags={topicTags} />
            </div>
          </div>
        </div>
      </div>

      {preflightHint ? (
        <p
          className="w-full text-center font-[family-name:var(--font-lexend)] text-xs font-normal leading-[1.4] tracking-[-0.48px] text-[#6e6e6e]"
          role="status"
          aria-live="polite"
        >
          {preflightHint}
        </p>
      ) : null}

      <footer
        className="flex w-full shrink-0 flex-col items-end gap-2"
        data-node-id="16178:130737"
        data-name="VR Bottom Bar"
      >
        <div className="flex w-full items-center justify-end gap-2">
          {preflightBusy ? (
            <span
              className="size-5 shrink-0 animate-spin rounded-full border-2 border-[#001a32]/25 border-t-[#001a32]"
              aria-hidden
            />
          ) : null}
          <button
            type="button"
            onClick={onStartSession}
            disabled={startDisabled || preflightBusy}
            className={cn(
              "flex shrink-0 items-center justify-center gap-2 rounded-[9999px] font-[family-name:var(--font-lexend)] text-sm font-medium leading-[1.2] text-white",
              "enabled:cursor-pointer disabled:cursor-not-allowed disabled:opacity-60",
            )}
            style={{
              width: L.CTA_WIDTH_PX,
              height: L.CTA_HEIGHT_PX,
              backgroundColor:
                SCREENING_MODE_SESSION_PREVIEW_COLORS.ACTION_PRIMARY,
            }}
            data-node-id="16178:130740"
            data-name="Record Video CTA Button"
          >
            {SCREENING_MODE_SESSION_PREVIEW_UI.START_SESSION_CTA}
          </button>
        </div>
      </footer>
    </div>
  );
}
