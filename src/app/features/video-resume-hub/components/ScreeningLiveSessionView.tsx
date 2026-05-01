"use client";

import * as React from "react";
import Image from "next/image";
import {
  SCREENING_LIVE_CLOSING_TRANSCRIPT_TIMING,
  SCREENING_LIVE_SESSION_PHASE_ASSETS,
  SCREENING_LIVE_SESSION_HERO_IMAGE_URL,
  SCREENING_LIVE_SESSION_LAYOUT,
  SCREENING_LIVE_SESSION_MESSAGES,
  SCREENING_LIVE_SESSION_UI,
  SCREENING_LIVE_THINKING_BUBBLE_AT_MS,
  SCREENING_LIVE_TRANSCRIPT_TIMING,
  ScreeningLiveSessionPhase,
  buildScreeningLiveAiOpening,
} from "../constants/screening-live-session.constants";
import type { ScreeningTopicChipVariant } from "../types/screening-hub.types";
import { NisaAiVoiceWaveIcon } from "./NisaAiVoiceWaveIcon";
import { ScreeningTopicChip } from "./ScreeningTopicChip";

const STRIP_CHIPS: readonly {
  label: string;
  variant: ScreeningTopicChipVariant;
}[] = [
  { label: "Care Coordination & Communication", variant: "peach" },
  { label: "Prioritization", variant: "amber" },
  { label: "Patient & Family Education", variant: "rose" },
];

export function ScreeningFigmaNisaIcon20({
  star1,
  star2,
  star3,
}: {
  star1: string;
  star2: string;
  star3: string;
}) {
  return (
    <div className="relative size-5 shrink-0" data-name="Talena AI Icon">
      <div className="absolute inset-[4.17%_1.49%_4.09%_4.17%]">
        <div className="absolute inset-[10%_10.41%]">
          <Image
            alt=""
            src={star1}
            width={20}
            height={20}
            className="block size-full max-w-none object-contain"
            unoptimized
          />
        </div>
      </div>
      <div className="absolute inset-[4.17%_62.26%_60.97%_1.89%]">
        <div className="absolute inset-[8.77%_9.13%]">
          <Image
            alt=""
            src={star2}
            width={20}
            height={20}
            className="block size-full max-w-none object-contain"
            unoptimized
          />
        </div>
      </div>
      <div className="absolute inset-[54.13%_4.17%_24.77%_74.14%]">
        <div className="absolute inset-[14.49%_15.09%]">
          <Image
            alt=""
            src={star3}
            width={20}
            height={20}
            className="block size-full max-w-none object-contain"
            unoptimized
          />
        </div>
      </div>
    </div>
  );
}

function formatScreeningClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, "0")}`;
}

export type ScreeningLiveSessionViewProps = {
  phase: ScreeningLiveSessionPhase;
  firstName: string;
  videoPreviewRef?: React.RefObject<HTMLDivElement | null>;
  onEndCall: () => void;

  cameraStream?: MediaStream | null;
  topicStripTitle?: string;

  liveTranscriptRows?: ReadonlyArray<{ role: "ai" | "user"; text: string }>;
  liveThinkingVisible?: boolean;
  recordingElapsedSeconds?: number;
  recordingLimitSeconds?: number;
  liveShowWrapupWarning?: boolean;
};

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

export function ScreeningLiveSessionView({
  phase,
  firstName,
  videoPreviewRef,
  onEndCall,
  cameraStream = null,
  topicStripTitle,
  liveTranscriptRows,
  liveThinkingVisible = false,
  recordingElapsedSeconds = 0,
  recordingLimitSeconds = 0,
  liveShowWrapupWarning = false,
}: ScreeningLiveSessionViewProps) {
  const hasLiveCamera = cameraStream != null;
  const assets = SCREENING_LIVE_SESSION_PHASE_ASSETS[phase];
  const videoH = SCREENING_LIVE_SESSION_LAYOUT.VIDEO_HEIGHT_PX[phase];
  const useLiveTranscripts = liveTranscriptRows !== undefined;

  const [activeAiOpening, setActiveAiOpening] = React.useState<string | null>(
    null,
  );
  const [activeUserPrimary, setActiveUserPrimary] = React.useState<
    string | null
  >(null);
  const [activeUserFollowUp, setActiveUserFollowUp] = React.useState(false);

  const [thinkingBubbleVisible, setThinkingBubbleVisible] =
    React.useState(false);

  const [closingStep, setClosingStep] = React.useState(0);

  const firstNameRef = React.useRef(firstName);
  firstNameRef.current = firstName;

  React.useEffect(() => {
    if (useLiveTranscripts) return;
    if (phase !== ScreeningLiveSessionPhase.ActiveTranscript) return;
    setActiveAiOpening(null);
    setActiveUserPrimary(null);
    setActiveUserFollowUp(false);

    const tAi = window.setTimeout(() => {
      setActiveAiOpening(
        buildScreeningLiveAiOpening(firstNameRef.current ?? ""),
      );
    }, SCREENING_LIVE_TRANSCRIPT_TIMING.ACTIVE_AI_OPENING_AT_MS);

    const tUser = window.setTimeout(() => {
      setActiveUserPrimary(
        SCREENING_LIVE_SESSION_MESSAGES.USER_TRANSCRIPT_LONG,
      );
    }, SCREENING_LIVE_TRANSCRIPT_TIMING.ACTIVE_USER_PRIMARY_AT_MS);

    const tFollow = window.setTimeout(() => {
      setActiveUserFollowUp(true);
    }, SCREENING_LIVE_TRANSCRIPT_TIMING.ACTIVE_USER_FOLLOWUP_AT_MS);

    return () => {
      window.clearTimeout(tAi);
      window.clearTimeout(tUser);
      window.clearTimeout(tFollow);
    };
  }, [phase, useLiveTranscripts]);

  React.useEffect(() => {
    if (useLiveTranscripts) return;
    if (phase !== ScreeningLiveSessionPhase.AiThinking) return;
    setThinkingBubbleVisible(false);
    const t = window.setTimeout(
      () => setThinkingBubbleVisible(true),
      SCREENING_LIVE_THINKING_BUBBLE_AT_MS,
    );
    return () => window.clearTimeout(t);
  }, [phase, useLiveTranscripts]);

  React.useEffect(() => {
    if (useLiveTranscripts) return;
    if (phase !== ScreeningLiveSessionPhase.Closing) return;
    setClosingStep(0);
    const t1 = window.setTimeout(
      () => setClosingStep(1),
      SCREENING_LIVE_CLOSING_TRANSCRIPT_TIMING.AI_FOLLOW_UP_AT_MS,
    );
    const t2 = window.setTimeout(
      () => setClosingStep(2),
      SCREENING_LIVE_CLOSING_TRANSCRIPT_TIMING.USER_SHORT_AT_MS,
    );
    const t3 = window.setTimeout(
      () => setClosingStep(3),
      SCREENING_LIVE_CLOSING_TRANSCRIPT_TIMING.AI_CLOSING_AT_MS,
    );
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [phase, useLiveTranscripts]);

  const statusLine = useLiveTranscripts
    ? SCREENING_LIVE_SESSION_UI.RECORDING_STATUS_TEMPLATE.replace(
        "{elapsed}",
        formatScreeningClock(recordingElapsedSeconds),
      ).replace("{max}", formatScreeningClock(recordingLimitSeconds))
    : SCREENING_LIVE_SESSION_UI.RECORDING_STATUS_TEMPLATE.replace(
        "{elapsed}",
        "2:36",
      ).replace("{max}", "10:00");

  const showVoiceInHeader =
    phase === ScreeningLiveSessionPhase.ActiveTranscript ||
    phase === ScreeningLiveSessionPhase.AiThinking ||
    phase === ScreeningLiveSessionPhase.Closing;

  let nisaHeaderWaveAnimating = false;
  if (useLiveTranscripts) {
    if (phase === ScreeningLiveSessionPhase.ActiveTranscript) {
      nisaHeaderWaveAnimating = !liveThinkingVisible;
    } else if (phase === ScreeningLiveSessionPhase.AiThinking) {
      nisaHeaderWaveAnimating = liveThinkingVisible;
    } else if (phase === ScreeningLiveSessionPhase.Closing) {
      nisaHeaderWaveAnimating = false;
    }
  } else if (phase === ScreeningLiveSessionPhase.ActiveTranscript) {
    nisaHeaderWaveAnimating = activeUserPrimary === null;
  } else if (phase === ScreeningLiveSessionPhase.AiThinking) {
    nisaHeaderWaveAnimating = thinkingBubbleVisible;
  } else if (phase === ScreeningLiveSessionPhase.Closing) {
    nisaHeaderWaveAnimating = closingStep === 1 || closingStep === 3;
  }

  const effectiveTopicStripTitle =
    topicStripTitle ?? SCREENING_LIVE_SESSION_UI.TOPIC_STRIP_TITLE;

  const showWrapupPill = useLiveTranscripts
    ? liveShowWrapupWarning
    : phase === ScreeningLiveSessionPhase.Closing;

  const renderLiveTranscriptRows = () =>
    (liveTranscriptRows ?? []).map((row, i) =>
      row.role === "ai" ? (
        <div
          key={`ai-${i}-${row.text.slice(0, 24)}`}
          className="flex w-full shrink-0 flex-col items-start pr-3"
        >
          <div
            className="w-full rounded-br-[16px] rounded-tl-[16px] rounded-tr-[16px] bg-[#ede9ff] p-3"
            data-name="Talena AI Chat live"
          >
            <p className="font-[family-name:var(--font-be-vietnam-pro)] text-sm font-medium leading-[1.4] tracking-[-0.28px] text-[#4e3aa6]">
              {row.text}
            </p>
          </div>
        </div>
      ) : (
        <div
          key={`user-${i}-${row.text.slice(0, 24)}`}
          className="flex w-full shrink-0 flex-col items-end pl-3"
        >
          <div
            className="w-full rounded-bl-[16px] rounded-tl-[16px] rounded-tr-[16px] bg-[#f4f4f4] p-3"
            data-name="User Chat live"
          >
            <p className="font-[family-name:var(--font-be-vietnam-pro)] text-sm font-light italic leading-[1.4] text-[#001a32]">
              {row.text}
            </p>
          </div>
        </div>
      ),
    );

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
              ref={videoPreviewRef}
              className="relative flex w-full shrink-0 flex-row items-end justify-center gap-[10px] self-stretch overflow-hidden rounded-[15px] p-[14px] shadow-[0px_4px_16.5px_0px_rgba(0,0,0,0.05)]"
              style={{
                height: videoH,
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
            </div>

            <div
              className="flex h-[49px] w-full shrink-0 items-center rounded-[12px] bg-white p-4 shadow-[4px_4px_16.5px_0px_rgba(0,0,0,0.05)]"
              data-name="Topic + Description"
            >
              <div className="flex min-w-0 flex-1 flex-col gap-2.5 overflow-hidden">
                <div className="flex min-w-0 flex-wrap items-center gap-2.5">
                  <div className="max-w-[205px] shrink-0 overflow-hidden text-ellipsis whitespace-nowrap font-[family-name:var(--font-lexend)] text-xl font-semibold leading-[1.2] tracking-[-0.4px] text-[#001a32]">
                    {effectiveTopicStripTitle}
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
          data-name="Nisa AI Box"
        >
          <div className="flex min-h-0 w-full flex-1 flex-col gap-2 overflow-hidden">
            <div
              className="flex w-full shrink-0 items-center gap-1.5"
              data-name="Nisa AI"
            >
              <ScreeningFigmaNisaIcon20
                star1={assets.nisaStar1}
                star2={assets.nisaStar2}
                star3={assets.nisaStar3}
              />
              <span className="font-[family-name:var(--font-be-vietnam-pro)] text-lg font-medium leading-[1.2] tracking-[-0.36px] text-[#001a32]">
                {SCREENING_LIVE_SESSION_UI.NISA_AI}
              </span>
              {showVoiceInHeader ? (
                <div
                  className="relative size-8 shrink-0 overflow-hidden rounded-[32px]"
                  aria-hidden
                >
                  <NisaAiVoiceWaveIcon
                    className="size-full"
                    animated={nisaHeaderWaveAnimating}
                  />
                </div>
              ) : null}
            </div>

            <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto overflow-x-hidden">
              {useLiveTranscripts &&
              phase === ScreeningLiveSessionPhase.ActiveTranscript ? (
                <>{renderLiveTranscriptRows()}</>
              ) : null}

              {!useLiveTranscripts &&
              phase === ScreeningLiveSessionPhase.ActiveTranscript ? (
                <>
                  {activeAiOpening ? (
                    <div className="flex w-full shrink-0 flex-col items-start pr-3">
                      <div
                        className="w-full rounded-br-[16px] rounded-tl-[16px] rounded-tr-[16px] bg-[#ede9ff] p-3"
                        data-name="Talena AI Chat 1"
                      >
                        <p className="font-[family-name:var(--font-be-vietnam-pro)] text-sm font-medium leading-[1.4] tracking-[-0.28px] text-[#4e3aa6]">
                          {activeAiOpening}
                        </p>
                      </div>
                    </div>
                  ) : null}
                  {activeUserPrimary ? (
                    <div className="flex w-full shrink-0 flex-col items-end pl-3">
                      <div
                        className="w-full rounded-bl-[16px] rounded-tl-[16px] rounded-tr-[16px] bg-[#f4f4f4] p-3"
                        data-name="Julia Chat 1"
                      >
                        <p className="font-[family-name:var(--font-be-vietnam-pro)] text-sm font-light italic leading-[1.4] text-[#001a32]">
                          {activeUserPrimary}
                        </p>
                      </div>
                    </div>
                  ) : null}
                  {activeUserFollowUp ? (
                    <div className="flex w-full shrink-0 flex-col items-end pl-3">
                      <div className="w-full rounded-bl-[16px] rounded-tl-[16px] rounded-tr-[16px] bg-[#f4f4f4] p-3">
                        <p className="font-[family-name:var(--font-be-vietnam-pro)] text-sm font-light italic leading-[1.4] text-[#001a32]">
                          {SCREENING_LIVE_SESSION_MESSAGES.USER_FOLLOW_UP}
                        </p>
                      </div>
                    </div>
                  ) : null}
                </>
              ) : null}

              {useLiveTranscripts &&
              phase === ScreeningLiveSessionPhase.AiThinking ? (
                <>
                  {renderLiveTranscriptRows()}
                  {liveThinkingVisible ? (
                    <div className="flex w-full shrink-0 flex-col items-start pr-3">
                      <div className="w-full rounded-br-[16px] rounded-tl-[16px] rounded-tr-[16px] bg-[#ede9ff] p-3">
                        <p className="font-[family-name:var(--font-be-vietnam-pro)] text-sm font-medium leading-[1.4] tracking-[-0.28px] text-[#4e3aa6]">
                          {SCREENING_LIVE_SESSION_MESSAGES.AI_THINKING}
                        </p>
                      </div>
                    </div>
                  ) : null}
                </>
              ) : null}

              {!useLiveTranscripts &&
              phase === ScreeningLiveSessionPhase.AiThinking ? (
                <>
                  <div className="flex w-full shrink-0 flex-col items-end">
                    <div className="w-[min(100%,228px)] rounded-bl-[16px] rounded-tl-[16px] rounded-tr-[16px] bg-[#f4f4f4] p-3">
                      <p className="font-[family-name:var(--font-be-vietnam-pro)] text-sm font-light italic leading-[1.4] text-[#001a32]">
                        {SCREENING_LIVE_SESSION_MESSAGES.USER_TRANSCRIPT_MID}
                      </p>
                    </div>
                  </div>
                  {thinkingBubbleVisible ? (
                    <div className="flex w-full shrink-0 flex-col items-start pr-3">
                      <div className="w-full rounded-br-[16px] rounded-tl-[16px] rounded-tr-[16px] bg-[#ede9ff] p-3">
                        <p className="font-[family-name:var(--font-be-vietnam-pro)] text-sm font-medium leading-[1.4] tracking-[-0.28px] text-[#4e3aa6]">
                          {SCREENING_LIVE_SESSION_MESSAGES.AI_THINKING}
                        </p>
                      </div>
                    </div>
                  ) : null}
                </>
              ) : null}

              {!useLiveTranscripts &&
              phase === ScreeningLiveSessionPhase.Closing ? (
                <>
                  {closingStep >= 1 ? (
                    <div className="flex w-full shrink-0 flex-col items-start pr-3">
                      <div className="w-full rounded-br-[16px] rounded-tl-[16px] rounded-tr-[16px] bg-[#ede9ff] p-3">
                        <p className="font-[family-name:var(--font-be-vietnam-pro)] text-sm font-medium leading-[1.4] tracking-[-0.28px] text-[#4e3aa6]">
                          {
                            SCREENING_LIVE_SESSION_MESSAGES.AI_FOLLOW_UP_QUESTION
                          }
                        </p>
                      </div>
                    </div>
                  ) : null}
                  {closingStep >= 2 ? (
                    <div className="flex w-full shrink-0 flex-col items-end pl-3">
                      <div className="w-full rounded-bl-[16px] rounded-tl-[16px] rounded-tr-[16px] bg-[#f4f4f4] p-3">
                        <p className="font-[family-name:var(--font-be-vietnam-pro)] text-sm font-light italic leading-[1.4] text-[#001a32]">
                          {
                            SCREENING_LIVE_SESSION_MESSAGES.USER_TRANSCRIPT_SHORT
                          }
                        </p>
                      </div>
                    </div>
                  ) : null}
                  {closingStep >= 3 ? (
                    <div className="flex w-full shrink-0 flex-col items-start pr-3">
                      <div className="w-full rounded-br-[16px] rounded-tl-[16px] rounded-tr-[16px] bg-[#ede9ff] p-3">
                        <p className="font-[family-name:var(--font-be-vietnam-pro)] text-sm font-medium leading-[1.4] tracking-[-0.28px] text-[#4e3aa6]">
                          {SCREENING_LIVE_SESSION_MESSAGES.AI_CLOSING}
                        </p>
                      </div>
                    </div>
                  ) : null}
                </>
              ) : null}
            </div>
          </div>
        </aside>
      </div>

      <footer
        className="flex w-full shrink-0 flex-col"
        data-name="VR Bottom Bar"
      >
        <div
          className="flex w-full flex-col gap-3 sm:relative sm:min-h-11 sm:flex-row sm:items-center sm:gap-0"
          data-name="Time & CTA"
          data-node-id="16302:66961"
        >
          <div
            className="relative z-10 flex min-w-0 max-w-[min(100%,calc(50%-100px))] flex-wrap items-center gap-1"
            data-name="Recording Details"
            data-node-id="16302:66962"
          >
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
            <p className="w-[143px] min-w-0 overflow-hidden text-ellipsis whitespace-pre font-[family-name:var(--font-lexend)] text-xs font-normal leading-[1.2] tracking-[-0.48px] text-[#001a32]">
              {statusLine}
            </p>
            {showWrapupPill ? (
              <span className="inline-flex shrink-0 items-center justify-center rounded-[1000px] border border-[#ee9a40] bg-[#fcf0e2] px-3 py-1 font-[family-name:var(--font-lexend)] text-xs font-normal leading-[1.2] tracking-[-0.48px] text-[#bc6507]">
                {SCREENING_LIVE_SESSION_UI.TIME_WARNING}
              </span>
            ) : null}
          </div>
          <div
            className="flex justify-center sm:pointer-events-none sm:absolute sm:inset-0 sm:items-center"
            data-name="CTA(Mute & End Call)"
            data-node-id="16302:66965"
          >
            <button
              type="button"
              onClick={onEndCall}
              className="flex h-11 w-[180px] shrink-0 items-center justify-center gap-2 rounded-full bg-[#001a32] font-[family-name:var(--font-lexend)] text-sm font-medium leading-[1.2] text-white sm:pointer-events-auto"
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
          </div>
        </div>
      </footer>
    </div>
  );
}
