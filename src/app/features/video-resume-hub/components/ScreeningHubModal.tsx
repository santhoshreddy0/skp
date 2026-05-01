"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { toast } from "react-hot-toast";
import { Mic, Video, Volume2 } from "lucide-react";
import { cn } from "@lib/utils";
import { useUserProfile } from "@app/lib/hooks/useUserProfile";
import {
  SCREENING_HUB_DEFAULT_PREFLIGHT,
  SCREENING_HUB_MESSAGES,
  SCREENING_HUB_UI,
} from "../constants/screening-hub.constants";
import { VIDEO_RESUME_HUB_USER_PREVIEW_IMAGE_URL } from "../constants/video-resume-hub-user-preview.constants";
import { SCREENING_MODE_SESSION_PREVIEW_UI } from "../constants/screening-mode-session-preview.constants";
import { SCREENING_END_CALL_SUMMARY_UI } from "../constants/screening-end-call-summary.constants";
import {
  SCREENING_LIVE_POST_FLOW_DEMO,
  SCREENING_LIVE_POST_FLOW_UI,
} from "../constants/screening-live-post-flow.constants";
import {
  SCREENING_LIVE_SESSION_DEMO,
  SCREENING_LIVE_SESSION_UI,
  ScreeningLiveSessionPhase,
} from "../constants/screening-live-session.constants";
import {
  defaultScreeningPreflightClient,
  type ScreeningPreflightClient,
} from "../services/screening-hiring-requests.client";
import { mergeScreeningPreflightPayload } from "../utils/merge-screening-preflight-payload";
import type { ScreeningInstructionTip } from "../types/screening-hub.types";
import { IconTitleDescriptionRow } from "./IconTitleDescriptionRow";
import { JournalingHubMediaPreviewPanel } from "./JournalingHubMediaPreviewPanel";
import { JournalingHubVideoResumeDeviceColumn } from "./JournalingHubVideoResumeDeviceColumn";
import { ScreeningHubRecordVideoCta } from "./ScreeningHubRecordVideoCta";
import { ScreeningEndCallSummaryView } from "./ScreeningEndCallSummaryView";
import { ScreeningHubShell } from "./ScreeningHubShell";
import { ScreeningInstructionIcon } from "./ScreeningInstructionIcon";
import { ScreeningLiveNoResponseView } from "./ScreeningLiveNoResponseView";
import { ScreeningLiveSessionView } from "./ScreeningLiveSessionView";
import { ScreeningModeSessionPreview } from "./ScreeningModeSessionPreview";

const PREFLIGHT_TITLE_ID = "screening-hub-role-title";
const SESSION_PREVIEW_TITLE_ID = "screening-session-preview-title";

const DEVICE_ICON_CLASS =
  "size-[18px] shrink-0 text-[var(--color-text-tertiary)]" as const;

const DEVICE_ICONS = {
  mic: <Mic className={DEVICE_ICON_CLASS} strokeWidth={2} aria-hidden />,
  speaker: (
    <Volume2 className={DEVICE_ICON_CLASS} strokeWidth={2} aria-hidden />
  ),
  camera: <Video className={DEVICE_ICON_CLASS} strokeWidth={2} aria-hidden />,
} as const;

export type ScreeningHubModalProps = {
  open: boolean;
  onClose: () => void;
  preflightClient?: ScreeningPreflightClient;
  onSessionStart?: () => void | Promise<void>;

  backdropClassName?: string;

  shellClassName?: string;

  onRecordVideo?: () => void;

  onRecordAudio?: () => void;

  instructionDescriptionClassName?: string;

  mediaPreviewSlot?: React.ReactNode;
};

export function ScreeningHubModal({
  open,
  onClose,
  preflightClient = defaultScreeningPreflightClient,
  onSessionStart,
  backdropClassName,
  shellClassName,
  onRecordVideo,
  onRecordAudio,
  instructionDescriptionClassName,
  mediaPreviewSlot,
}: ScreeningHubModalProps) {
  const { profile } = useUserProfile();
  const [mounted, setMounted] = React.useState(false);
  const [payload, setPayload] = React.useState(() =>
    mergeScreeningPreflightPayload(SCREENING_HUB_DEFAULT_PREFLIGHT),
  );
  const [videoBusy, setVideoBusy] = React.useState(false);
  const [sessionBusy, setSessionBusy] = React.useState(false);
  const [screeningStep, setScreeningStep] = React.useState<
    | "preflight"
    | "sessionPreview"
    | "live"
    | "liveNoResponse"
    | "livePausedResume"
    | "endCallSummary"
  >("preflight");
  const [livePhase, setLivePhase] = React.useState<ScreeningLiveSessionPhase>(
    ScreeningLiveSessionPhase.ActiveTranscript,
  );
  const videoPreviewRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const exitLiveToSessionPreview = React.useCallback(() => {
    setScreeningStep("sessionPreview");
    setLivePhase(ScreeningLiveSessionPhase.ActiveTranscript);
  }, []);

  const [endCallSummaryDateLabel, setEndCallSummaryDateLabel] =
    React.useState("");

  const goToEndCallSummary = React.useCallback(() => {
    const d = new Date();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    const yy = String(d.getFullYear()).slice(-2);
    setEndCallSummaryDateLabel(`${mm}/${dd}/${yy}`);
    setLivePhase(ScreeningLiveSessionPhase.ActiveTranscript);
    setScreeningStep("endCallSummary");
  }, []);

  const exitEndCallSummaryToPreflight = React.useCallback(() => {
    setScreeningStep("preflight");
    setLivePhase(ScreeningLiveSessionPhase.ActiveTranscript);
  }, []);

  const handleResumeFromPaused = React.useCallback(() => {
    setLivePhase(ScreeningLiveSessionPhase.ActiveTranscript);
    setScreeningStep("live");
  }, []);

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (screeningStep === "endCallSummary") {
        exitEndCallSummaryToPreflight();
        return;
      }
      if (screeningStep === "livePausedResume") {
        exitLiveToSessionPreview();
        return;
      }
      if (screeningStep === "liveNoResponse") {
        exitLiveToSessionPreview();
        return;
      }
      if (screeningStep === "live") {
        exitLiveToSessionPreview();
        return;
      }
      if (screeningStep === "sessionPreview") {
        setScreeningStep("preflight");
        return;
      }
      onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [
    open,
    onClose,
    screeningStep,
    exitLiveToSessionPreview,
    exitEndCallSummaryToPreflight,
  ]);

  React.useEffect(() => {
    if (!open) return;
    setScreeningStep("preflight");
    setLivePhase(ScreeningLiveSessionPhase.ActiveTranscript);
    setEndCallSummaryDateLabel("");
  }, [open]);

  React.useEffect(() => {
    if (screeningStep !== "live") return;
    if (livePhase !== ScreeningLiveSessionPhase.ActiveTranscript) return;
    const t = window.setTimeout(() => {
      setLivePhase(ScreeningLiveSessionPhase.AiThinking);
    }, SCREENING_LIVE_SESSION_DEMO.PHASE_1_TO_2_MS);
    return () => window.clearTimeout(t);
  }, [screeningStep, livePhase]);

  React.useEffect(() => {
    if (screeningStep !== "live") return;
    if (livePhase !== ScreeningLiveSessionPhase.AiThinking) return;
    const t = window.setTimeout(() => {
      setLivePhase(ScreeningLiveSessionPhase.Closing);
    }, SCREENING_LIVE_SESSION_DEMO.PHASE_2_TO_3_MS);
    return () => window.clearTimeout(t);
  }, [screeningStep, livePhase]);

  React.useEffect(() => {
    if (screeningStep !== "live") return;
    if (livePhase !== ScreeningLiveSessionPhase.Closing) return;
    const t = window.setTimeout(() => {
      setScreeningStep("liveNoResponse");
    }, SCREENING_LIVE_POST_FLOW_DEMO.LIVE_CLOSING_TO_NO_RESPONSE_MS);
    return () => window.clearTimeout(t);
  }, [screeningStep, livePhase]);

  React.useEffect(() => {
    if (screeningStep !== "liveNoResponse") return;
    const t = window.setTimeout(() => {
      setScreeningStep("livePausedResume");
    }, SCREENING_LIVE_POST_FLOW_DEMO.NO_RESPONSE_TO_PAUSED_MS);
    return () => window.clearTimeout(t);
  }, [screeningStep]);

  React.useEffect(() => {
    if (!open) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevBodyOverflowX = document.body.style.overflowX;
    const prevHtmlOverflowX = document.documentElement.style.overflowX;
    document.body.style.overflow = "hidden";
    document.body.style.overflowX = "hidden";
    document.documentElement.style.overflowX = "hidden";
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.body.style.overflowX = prevBodyOverflowX;
      document.documentElement.style.overflowX = prevHtmlOverflowX;
    };
  }, [open]);

  React.useEffect(() => {
    if (!open) return;
    let cancelled = false;
    void preflightClient
      .getScreeningPreflight()
      .then((next) => {
        if (!cancelled) setPayload(mergeScreeningPreflightPayload(next));
      })
      .catch(() => {
        if (!cancelled) {
          toast.error(SCREENING_HUB_MESSAGES.PREFLIGHT_LOAD_FAILED);
          setPayload(
            mergeScreeningPreflightPayload(SCREENING_HUB_DEFAULT_PREFLIGHT),
          );
        }
      });
    return () => {
      cancelled = true;
    };
  }, [open, preflightClient]);

  const handleRecordVideo = React.useCallback(() => {
    if (onRecordVideo) {
      onRecordVideo();
      return;
    }
    setVideoBusy(true);
    setScreeningStep("sessionPreview");
    window.setTimeout(() => setVideoBusy(false), 200);
  }, [onRecordVideo]);

  const handleDismissSessionPreviewBackdrop = React.useCallback(() => {
    setScreeningStep("preflight");
  }, []);

  const handleEndCallSummaryReRecord = React.useCallback(() => {
    setScreeningStep("sessionPreview");
    setLivePhase(ScreeningLiveSessionPhase.ActiveTranscript);
  }, []);

  const handleStartSession = React.useCallback(async () => {
    setSessionBusy(true);
    try {
      if (onSessionStart) {
        await onSessionStart();
      }
      setLivePhase(ScreeningLiveSessionPhase.ActiveTranscript);
      setScreeningStep("live");
    } finally {
      setSessionBusy(false);
    }
  }, [onSessionStart]);

  if (!open) return null;
  if (!mounted) return null;

  const picture = VIDEO_RESUME_HUB_USER_PREVIEW_IMAGE_URL;
  const firstName = profile?.full_name?.trim().split(/\s+/)[0] ?? "";
  const isSessionPreview = screeningStep === "sessionPreview";
  const isLive = screeningStep === "live";
  const isLiveNoResponse = screeningStep === "liveNoResponse";
  const isLivePausedResume = screeningStep === "livePausedResume";
  const isEndCallSummary = screeningStep === "endCallSummary";

  const footer = (
    <>
      <div
        className="grid w-full min-w-0 max-w-full flex-1 grid-cols-1 gap-y-6 md:max-w-[568px] md:grid-cols-3 md:gap-x-[25px] md:gap-y-0"
        data-node-id="screening-hub-device-grid"
      >
        {payload.devices.map((row) => (
          <div key={row.id} className="min-w-0">
            <JournalingHubVideoResumeDeviceColumn
              icon={DEVICE_ICONS[row.id]}
              statusLabel={row.statusLabel}
              actionLabel={row.actionLabel}
              onActionPress={() =>
                toast(
                  `${row.actionLabel}: ${SCREENING_HUB_MESSAGES.DEVICE_ACTION_PLACEHOLDER}`,
                )
              }
              onOpenDeviceMenu={() =>
                toast(SCREENING_HUB_MESSAGES.DEVICE_MENU_PLACEHOLDER)
              }
            />
          </div>
        ))}
      </div>
      {onRecordAudio ? (
        <div className="flex flex-wrap items-center gap-3 lg:ml-auto">
          <button
            type="button"
            onClick={onRecordAudio}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-[9999px] bg-[#f0f2f5] font-lexend text-sm font-medium leading-[1.2] text-[#001a32] hover:bg-[#e4e7ec] sm:h-[44px] sm:w-[180px] sm:shrink-0"
          >
            <Mic className="size-5 shrink-0" strokeWidth={2} aria-hidden />
            Record Audio
          </button>
          <ScreeningHubRecordVideoCta
            label={SCREENING_HUB_UI.RECORD_VIDEO_CTA}
            onPress={handleRecordVideo}
            disabled={videoBusy || sessionBusy}
          />
        </div>
      ) : (
        <ScreeningHubRecordVideoCta
          label={SCREENING_HUB_UI.RECORD_VIDEO_CTA}
          onPress={handleRecordVideo}
          disabled={videoBusy}
          className="lg:ml-auto"
        />
      )}
    </>
  );

  const renderInstruction = (tip: ScreeningInstructionTip) => (
    <IconTitleDescriptionRow
      key={tip.id}
      icon={<ScreeningInstructionIcon />}
      title={tip.title}
      description={tip.description}
      iconTextGapClassName="items-center gap-5"
      titleDescriptionGapClassName="gap-1"
      iconClassName="mt-0 flex size-5 shrink-0 items-center justify-center text-navy-900 sm:size-[22px]"
      descriptionClassName={
        instructionDescriptionClassName ??
        "font-[family-name:var(--font-be-vietnam-pro)] text-sm font-normal leading-[1.4] text-text-tertiary"
      }
    />
  );

  return createPortal(
    <div
      className={cn(
        "fixed inset-0 z-[103] flex min-w-0 items-center justify-center overflow-x-hidden overflow-y-auto bg-black/60 p-4 sm:p-6",
        backdropClassName,
      )}
      role="presentation"
      onMouseDown={(e) => {
        if (e.target !== e.currentTarget) return;
        if (isEndCallSummary) {
          exitEndCallSummaryToPreflight();
          return;
        }
        if (isLivePausedResume || isLiveNoResponse) {
          exitLiveToSessionPreview();
          return;
        }
        if (isLive) {
          exitLiveToSessionPreview();
          return;
        }
        if (isSessionPreview) {
          handleDismissSessionPreviewBackdrop();
          return;
        }
        onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal
        aria-labelledby={
          isLive || isLiveNoResponse || isLivePausedResume || isEndCallSummary
            ? undefined
            : isSessionPreview
              ? SESSION_PREVIEW_TITLE_ID
              : PREFLIGHT_TITLE_ID
        }
        aria-label={
          isEndCallSummary
            ? SCREENING_END_CALL_SUMMARY_UI.DIALOG_LABEL
            : isLivePausedResume
              ? SCREENING_LIVE_POST_FLOW_UI.PAUSED_RESUME_DIALOG_LABEL
              : isLiveNoResponse
                ? SCREENING_LIVE_POST_FLOW_UI.NO_RESPONSE_DIALOG_LABEL
                : isLive
                  ? SCREENING_LIVE_SESSION_UI.DIALOG_LABEL
                  : isSessionPreview
                    ? SCREENING_MODE_SESSION_PREVIEW_UI.DIALOG_LABEL
                    : SCREENING_HUB_UI.DIALOG_LABEL
        }
        className={cn(
          "flex w-full max-w-full min-w-0 justify-center",
          screeningStep === "preflight" && "bg-transparent",
        )}
        onMouseDown={(e) => e.stopPropagation()}
      >
        {isEndCallSummary ? (
          <ScreeningEndCallSummaryView
            dateLabel={endCallSummaryDateLabel}
            onReRecord={handleEndCallSummaryReRecord}
            onBackToEntries={exitEndCallSummaryToPreflight}
          />
        ) : isLivePausedResume ? (
          <ScreeningLiveNoResponseView
            mode="pausedHold"
            videoPreviewRef={videoPreviewRef}
            onResume={handleResumeFromPaused}
          />
        ) : isLiveNoResponse ? (
          <ScreeningLiveNoResponseView
            mode="noResponse"
            videoPreviewRef={videoPreviewRef}
            onEndCall={goToEndCallSummary}
          />
        ) : isLive ? (
          <ScreeningLiveSessionView
            phase={livePhase}
            firstName={firstName}
            videoPreviewRef={videoPreviewRef}
            onEndCall={goToEndCallSummary}
          />
        ) : isSessionPreview ? (
          <ScreeningModeSessionPreview
            titleId={SESSION_PREVIEW_TITLE_ID}
            roleTitle={payload.roleTitle}
            durationBadgeLabel={payload.durationBadgeLabel}
            questionCountBadgeLabel={payload.questionCountBadgeLabel}
            topicTags={payload.sessionPreviewTopicTags}
            heroImageUrl={payload.sessionPreviewHeroImageUrl}
            onClose={onClose}
            onStartSession={handleStartSession}
            startDisabled={sessionBusy}
          />
        ) : (
          <ScreeningHubShell
            roleTitle={payload.roleTitle}
            titleId={PREFLIGHT_TITLE_ID}
            durationBadgeLabel={payload.durationBadgeLabel}
            questionCountBadgeLabel={payload.questionCountBadgeLabel}
            topicLede={payload.topicLede}
            onClose={onClose}
            closeAriaLabel={SCREENING_HUB_UI.CLOSE_ARIA}
            footer={footer}
            className={shellClassName}
          >
            <div className="relative z-0 flex w-full min-w-0 flex-col gap-8 lg:flex-row lg:items-start lg:justify-between lg:gap-6">
              <div className="min-w-0 max-w-full flex-1 lg:max-w-[580px]">
                {mediaPreviewSlot ?? (
                  <JournalingHubMediaPreviewPanel
                    variant="video"
                    profilePictureUrl={picture}
                    videoPreviewRef={videoPreviewRef}
                  />
                )}
              </div>
              <div className="flex w-full min-w-0 flex-col gap-5 self-stretch lg:max-w-[374px] lg:flex-[0_1_374px]">
                {payload.instructions.map(renderInstruction)}
              </div>
            </div>
          </ScreeningHubShell>
        )}
      </div>
    </div>,
    document.body,
  );
}
