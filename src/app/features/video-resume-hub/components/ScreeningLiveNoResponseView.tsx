"use client";

import * as React from "react";
import Image from "next/image";
import {
  SCREENING_LIVE_POST_FLOW_MESSAGES,
  SCREENING_LIVE_POST_FLOW_NO_RESPONSE_ASSETS,
  SCREENING_LIVE_POST_FLOW_RESUME_PLAY_ICON_URL,
  SCREENING_LIVE_POST_FLOW_UI,
} from "../constants/screening-live-post-flow.constants";
import {
  SCREENING_LIVE_SESSION_HERO_IMAGE_URL,
  SCREENING_LIVE_SESSION_LAYOUT,
  SCREENING_LIVE_SESSION_MESSAGES,
  SCREENING_LIVE_SESSION_UI,
} from "../constants/screening-live-session.constants";
import type { ScreeningTopicChipVariant } from "../types/screening-hub.types";
import { HubVideoSessionGlassVoiceMeter } from "./HubVideoSessionGlassVoiceMeter";
import { NisaAiVoiceWaveIcon } from "./NisaAiVoiceWaveIcon";
import { ScreeningFigmaNisaIcon20 } from "./ScreeningLiveSessionView";
import { ScreeningTopicChip } from "./ScreeningTopicChip";

const STRIP_CHIPS: readonly {
  label: string;
  variant: ScreeningTopicChipVariant;
}[] = [
  { label: "Care Coordination & Communication", variant: "peach" },
  { label: "Prioritization", variant: "amber" },
  { label: "Patient & Family Education", variant: "rose" },
];

const VIDEO_H_PX = 425;

function LiveCameraLayer({ stream }: { stream: MediaStream | null }) {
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
      className="absolute inset-0 z-0 size-full rounded-[15px] object-cover"
      style={{ transform: "scaleX(-1)" }}
    />
  );
}

export type ScreeningLiveNoResponseViewProps =
  | {
      mode: "noResponse";
      videoPreviewRef?: React.RefObject<HTMLDivElement | null>;
      onEndCall: () => void;
      cameraStream?: MediaStream | null;
      topicStripTitle?: string;
    }
  | {
      mode: "pausedHold";
      videoPreviewRef?: React.RefObject<HTMLDivElement | null>;
      onResume: () => void;
      cameraStream?: MediaStream | null;
      topicStripTitle?: string;
    };

export function ScreeningLiveNoResponseView(
  props: ScreeningLiveNoResponseViewProps,
) {
  const isPausedHold = props.mode === "pausedHold";
  const assets = SCREENING_LIVE_POST_FLOW_NO_RESPONSE_ASSETS;
  const cameraStream = props.cameraStream ?? null;
  const hasLiveCamera = cameraStream != null;
  const topicStripTitle =
    props.topicStripTitle ?? SCREENING_LIVE_SESSION_UI.TOPIC_STRIP_TITLE;
  const statusLine =
    SCREENING_LIVE_SESSION_UI.RECORDING_STATUS_TEMPLATE.replace(
      "{elapsed}",
      "2:36",
    ).replace("{max}", "10:00");

  return (
    <div
      className="relative flex w-full min-w-0 max-w-[min(1092px,100%)] flex-col items-start justify-center overflow-hidden rounded-[24px] bg-white p-6 sm:p-10"
      style={{ gap: SCREENING_LIVE_SESSION_LAYOUT.SECTION_GAP_PX }}
    >
      <div
        className="flex w-full shrink-0 flex-col items-stretch justify-between gap-6 lg:flex-row lg:items-start lg:justify-between"
        data-name="Video + Transcript + Topic"
      >
        <div className="flex min-w-0 flex-1 flex-row items-stretch justify-center lg:justify-start">
          <div
            className="flex w-full max-w-[720px] flex-col gap-5"
            style={{
              maxWidth: SCREENING_LIVE_SESSION_LAYOUT.VIDEO_COL_WIDTH_PX,
            }}
          >
            <div
              ref={props.videoPreviewRef}
              className="relative flex w-full shrink-0 flex-row items-end justify-center gap-[10px] self-stretch overflow-hidden rounded-[15px] p-[14px] shadow-[0px_4px_16.5px_0px_rgba(0,0,0,0.05)]"
              style={{
                height: VIDEO_H_PX,
                backgroundColor: "#d3d3d3",
                ...(hasLiveCamera
                  ? { backgroundImage: "none" }
                  : {
                      backgroundImage: `url(${SCREENING_LIVE_SESSION_HERO_IMAGE_URL})`,
                      backgroundPosition: "50%",
                      backgroundSize: "cover",
                      backgroundRepeat: "no-repeat",
                    }),
              }}
              data-name="Video + Transcript"
            >
              {hasLiveCamera ? <LiveCameraLayer stream={cameraStream} /> : null}
              {isPausedHold ? (
                <div
                  className="absolute inset-0 z-20 flex items-center justify-center rounded-[15px] bg-[rgb(110_110_110/0.3)] px-6"
                  aria-hidden
                >
                  <p className="max-w-[min(100%,420px)] text-center font-[family-name:var(--font-lexend)] text-xl font-semibold leading-snug tracking-[-0.4px] text-white sm:text-2xl sm:leading-tight">
                    {SCREENING_LIVE_POST_FLOW_UI.ON_HOLD_VIDEO_MESSAGE}
                  </p>
                </div>
              ) : null}
              <div className="relative z-2 flex shrink-0 justify-center">
                <HubVideoSessionGlassVoiceMeter animated={false} />
              </div>
            </div>

            <div
              className="flex h-[49px] w-full shrink-0 items-center rounded-[12px] bg-white p-4 shadow-[4px_4px_16.5px_0px_rgba(0,0,0,0.05)]"
              data-name="Topic + Description"
            >
              <div className="flex min-w-0 flex-1 flex-col gap-2.5 overflow-hidden">
                <div className="flex min-w-0 flex-wrap items-center gap-2.5">
                  <div className="max-w-[205px] shrink-0 overflow-hidden text-ellipsis whitespace-nowrap font-[family-name:var(--font-lexend)] text-xl font-semibold leading-[1.2] tracking-[-0.4px] text-[#001a32]">
                    {topicStripTitle}
                  </div>
                  {STRIP_CHIPS.map((c) => (
                    <ScreeningTopicChip
                      key={c.label}
                      label={c.label}
                      variant={c.variant}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <aside
          className="flex w-full shrink-0 flex-col rounded-[12px] bg-white p-4 shadow-[4px_4px_16.5px_0px_rgba(0,0,0,0.05)] lg:h-[493px] lg:w-[272px] lg:min-w-[272px] lg:max-w-[324px]"
          data-name="Talena AI Box"
        >
          <div className="flex min-h-0 w-full flex-1 flex-col gap-2 overflow-hidden">
            <div
              className="flex w-full shrink-0 items-center justify-between gap-2.5"
              data-name="Nisa AI"
            >
              <div className="flex items-center gap-1">
                <ScreeningFigmaNisaIcon20
                  star1={assets.nisaStar1}
                  star2={assets.nisaStar2}
                  star3={assets.nisaStar3}
                />
                <span className="font-[family-name:var(--font-be-vietnam-pro)] text-lg font-medium leading-[1.2] tracking-[-0.36px] text-[#001a32]">
                  {SCREENING_LIVE_SESSION_UI.NISA_AI}
                </span>
              </div>
              <div
                className="relative size-8 shrink-0 overflow-hidden rounded-[32px]"
                aria-hidden
              >
                <NisaAiVoiceWaveIcon
                  className="size-full"
                  animated={!isPausedHold}
                />
              </div>
            </div>

            <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto overflow-x-hidden">
              <div className="flex w-full shrink-0 flex-col items-start pr-3">
                <div className="w-full rounded-br-[16px] rounded-tl-[16px] rounded-tr-[16px] bg-[#ede9ff] p-3">
                  <p className="font-[family-name:var(--font-be-vietnam-pro)] text-sm font-medium leading-[1.4] tracking-[-0.28px] text-[#4e3aa6]">
                    {SCREENING_LIVE_SESSION_MESSAGES.AI_FOLLOW_UP_QUESTION}
                  </p>
                </div>
              </div>
              <div className="flex w-full shrink-0 flex-col items-start pr-3">
                <div className="w-full rounded-br-[16px] rounded-tl-[16px] rounded-tr-[16px] bg-[#ede9ff] p-3">
                  <p className="font-[family-name:var(--font-be-vietnam-pro)] text-sm font-medium leading-[1.4] tracking-[-0.28px] text-[#4e3aa6]">
                    {SCREENING_LIVE_POST_FLOW_MESSAGES.AI_NUDGE_STILL_THERE}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>

      <footer
        className="flex w-full shrink-0 flex-col gap-4"
        data-name="VR Bottom Bar"
      >
        <div
          className="flex w-full max-w-[591px] flex-wrap items-center justify-between gap-4"
          data-name="Time & CTA"
        >
          <div className="flex flex-wrap items-center gap-1">
            <span className="relative size-3.5 shrink-0 overflow-hidden">
              <Image
                src={assets.recordDot}
                alt=""
                width={14}
                height={14}
                className="block size-full"
                unoptimized
              />
            </span>
            <p className="max-w-[143px] overflow-hidden text-ellipsis whitespace-pre font-[family-name:var(--font-lexend)] text-xs font-normal leading-[1.2] tracking-[-0.48px] text-[#001a32]">
              {statusLine}
            </p>
          </div>
          {isPausedHold ? (
            <button
              type="button"
              onClick={props.onResume}
              className="relative z-20 flex h-11 w-[180px] shrink-0 items-center justify-center gap-2 rounded-full bg-[#f4f4f4] font-[family-name:var(--font-lexend)] text-sm font-medium leading-[1.2] text-[#001a32]"
              data-node-id="16386:2488"
              data-name="Record Audio CTA Button"
            >
              <span className="relative size-5 shrink-0 overflow-hidden">
                <Image
                  src={SCREENING_LIVE_POST_FLOW_RESUME_PLAY_ICON_URL}
                  alt=""
                  width={20}
                  height={20}
                  className="block size-full"
                  unoptimized
                />
              </span>
              {SCREENING_LIVE_POST_FLOW_UI.RESUME_CTA}
            </button>
          ) : (
            <button
              type="button"
              onClick={props.onEndCall}
              className="flex h-11 w-[180px] shrink-0 items-center justify-center gap-2 rounded-full bg-[#001a32] font-[family-name:var(--font-lexend)] text-sm font-medium leading-[1.2] text-white"
              data-name="Record Audio CTA Button"
            >
              <span className="relative size-5 shrink-0 overflow-hidden">
                <Image
                  src={assets.endCallIcon}
                  alt=""
                  width={20}
                  height={20}
                  className="block size-full"
                  unoptimized
                />
              </span>
              {SCREENING_LIVE_SESSION_UI.END_CALL}
            </button>
          )}
        </div>
      </footer>
      {isPausedHold ? (
        <div
          className="pointer-events-none absolute inset-0 z-10 rounded-[24px] bg-[rgb(110_110_110/0.35)] backdrop-blur-[10px]"
          aria-hidden
        />
      ) : null}
    </div>
  );
}
