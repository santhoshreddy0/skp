"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, X } from "lucide-react";
import { ScreeningEndCallSummaryView } from "@app/features/video-resume-hub/components/ScreeningEndCallSummaryView";
import { ScreeningLiveNoResponseView } from "@app/features/video-resume-hub/components/ScreeningLiveNoResponseView";
import { ScreeningLiveSessionView } from "@app/features/video-resume-hub/components/ScreeningLiveSessionView";
import { ScreeningModeSessionPreview } from "@app/features/video-resume-hub/components/ScreeningModeSessionPreview";
import {
  SCREENING_HUB_DEFAULT_PREFLIGHT,
  SCREENING_HUB_UI,
} from "@app/features/video-resume-hub/constants/screening-hub.constants";
import {
  SCREENING_LIVE_POST_FLOW_DEMO,
  SCREENING_LIVE_POST_FLOW_UI,
} from "@app/features/video-resume-hub/constants/screening-live-post-flow.constants";
import { SCREENING_END_CALL_SUMMARY_UI } from "@app/features/video-resume-hub/constants/screening-end-call-summary.constants";
import {
  SCREENING_LIVE_SESSION_UI,
  ScreeningLiveSessionPhase,
} from "@app/features/video-resume-hub/constants/screening-live-session.constants";
import { SCREENING_MODE_SESSION_PREVIEW_UI } from "@app/features/video-resume-hub/constants/screening-mode-session-preview.constants";
import type { ScreeningPreflightClient } from "@app/features/video-resume-hub/services/screening-hiring-requests.client";
import type { ScreeningModePreflightPayload } from "@app/features/video-resume-hub/types/screening-hub.types";
import { mergeScreeningPreflightPayload } from "@app/features/video-resume-hub/utils/merge-screening-preflight-payload";
import { videoResumeAPI } from "@app/lib/api/endpoints/videoResume";
import {
  useVideoResumeSession,
  type VideoResumeBridgeEvent,
} from "@app/lib/hooks/useVideoResumeSession";
import { cn } from "@lib/utils";
import { PivotorLogo } from "../components/shared/PivotorLogo";

const SESSION_PREVIEW_TITLE_ID = "screening-session-preview-title";

export interface LiteVideoResumeSessionProps {
  firstName: string;
  screeningId: string | null;
  preflightClient: ScreeningPreflightClient;
  onDismissToPreflight: () => void;
  onClose: () => void;
  onStopMicOnlyAfterEndCall?: () => void;
  onNavigateToVideoHub?: () => void;
  initialVideoStream?: MediaStream | null;
  initialMicStream?: MediaStream | null;
}

type LiteSessionStep = "preview" | "live" | "endSummary";

type LiteLiveIdlePhase = "active" | "noResponse" | "resumeGate";

type MediaPermissionPhase = "idle" | "requesting" | "granted" | "denied";

type ChatRow = { role: "ai" | "user"; text: string };

const LITE_INACTIVITY_NUDGE_MS = 10_000;
const LITE_INACTIVITY_RESUME_MS =
  LITE_INACTIVITY_NUDGE_MS +
  SCREENING_LIVE_POST_FLOW_DEMO.NO_RESPONSE_TO_PAUSED_MS;

function pickMicStream(
  local: MediaStream | null,
  initialMic: MediaStream | null,
  initialVideo: MediaStream | null,
): MediaStream | null {
  if (local?.getAudioTracks().length) return local;
  if (initialMic?.getAudioTracks().length) return initialMic;
  if (initialVideo?.getAudioTracks().length) return initialVideo;
  return null;
}

export function LiteVideoResumeSession({
  firstName,
  screeningId,
  preflightClient,
  onDismissToPreflight,
  onClose,
  onStopMicOnlyAfterEndCall,
  onNavigateToVideoHub,
  initialVideoStream = null,
  initialMicStream = null,
}: LiteVideoResumeSessionProps) {
  const [mounted, setMounted] = React.useState(false);
  const [step, setStep] = React.useState<LiteSessionStep>("preview");
  const [connectBusy, setConnectBusy] = React.useState(false);
  const [sessionError, setSessionError] = React.useState<string | null>(null);
  const [voiceAgentReady, setVoiceAgentReady] = React.useState(false);
  const [mediaPhase, setMediaPhase] =
    React.useState<MediaPermissionPhase>("idle");
  const [localMediaStream, setLocalMediaStream] =
    React.useState<MediaStream | null>(null);

  const [payload, setPayload] = React.useState<ScreeningModePreflightPayload>(
    () => mergeScreeningPreflightPayload(SCREENING_HUB_DEFAULT_PREFLIGHT),
  );

  const [phase, setPhase] = React.useState<ScreeningLiveSessionPhase>(
    ScreeningLiveSessionPhase.ActiveTranscript,
  );
  const [liveRows, setLiveRows] = React.useState<ChatRow[]>([]);
  const [streamingAiText, setStreamingAiText] = React.useState<string | null>(
    null,
  );
  const [streamingUserText, setStreamingUserText] = React.useState<
    string | null
  >(null);

  const [sessionPolicy, setSessionPolicy] = React.useState<{
    session_limit_seconds: number;
    wrapup_warning_seconds: number;
  } | null>(null);

  const [liveIdlePhase, setLiveIdlePhase] =
    React.useState<LiteLiveIdlePhase>("active");
  const [endCallSummaryDateLabel, setEndCallSummaryDateLabel] =
    React.useState("");

  const micStreamRef = React.useRef<MediaStream | null>(null);
  const navigatingAwayRef = React.useRef(false);
  const sessionEndedRef = React.useRef(false);
  const transportSuppressRef = React.useRef(false);
  const lastActivityRef = React.useRef(Date.now());
  const liveIdlePhaseRef = React.useRef(liveIdlePhase);
  liveIdlePhaseRef.current = liveIdlePhase;
  const phaseRef = React.useRef(phase);
  phaseRef.current = phase;
  const tabAwayLatchRef = React.useRef(false);

  const onBridgeEventRef = React.useRef<(e: VideoResumeBridgeEvent) => void>(
    () => {},
  );

  const bridgeRef = React.useRef<ReturnType<
    typeof useVideoResumeSession
  > | null>(null);

  const bridge = useVideoResumeSession({
    onBridgeEvent: (e) => onBridgeEventRef.current(e),
    onTransportError: (message) => {
      if (transportSuppressRef.current) return;
      setSessionError(message);
    },
    onTicketInvalid: () => {
      if (transportSuppressRef.current) return;
      setSessionError(
        "Session ticket expired or is invalid. Go back and start again.",
      );
    },
    shouldSuppressTransportToasts: () => transportSuppressRef.current,
  });
  bridgeRef.current = bridge;

  const liveTranscriptRows = React.useMemo(() => {
    const rows = [...liveRows];
    if (streamingAiText) rows.push({ role: "ai", text: streamingAiText });
    if (streamingUserText) rows.push({ role: "user", text: streamingUserText });
    return rows;
  }, [liveRows, streamingAiText, streamingUserText]);

  const displayCameraStream = localMediaStream ?? initialVideoStream ?? null;

  const activeMicStream = React.useMemo(
    () => pickMicStream(localMediaStream, initialMicStream, initialVideoStream),
    [localMediaStream, initialMicStream, initialVideoStream],
  );

  React.useEffect(() => {
    micStreamRef.current = activeMicStream;
  }, [activeMicStream]);

  const recordActivity = React.useCallback(() => {
    tabAwayLatchRef.current = false;
    lastActivityRef.current = Date.now();
    setLiveIdlePhase("active");
  }, []);

  const stopLocalAcquiredMedia = React.useCallback(() => {
    setLocalMediaStream((prev) => {
      prev?.getTracks().forEach((t) => t.stop());
      return null;
    });
  }, []);

  const goToEndCallSummary = React.useCallback(async () => {
    if (sessionEndedRef.current) return;
    sessionEndedRef.current = true;
    transportSuppressRef.current = true;
    try {
      const b = bridgeRef.current;
      b?.stopVoiceAndSocket({ sendClose: true });
      const sid = b?.sessionIdRef.current ?? null;
      b?.resetSessionId();

      if (sid) {
        try {
          await videoResumeAPI.finalizeSessionMarkComplete(sid, "video");
        } catch (e) {
          console.warn("[LiteVideoResume] finalize", e);
        }
      }

      onStopMicOnlyAfterEndCall?.();
      const d = new Date();
      const mm = String(d.getMonth() + 1).padStart(2, "0");
      const dd = String(d.getDate()).padStart(2, "0");
      const yy = String(d.getFullYear()).slice(-2);
      setEndCallSummaryDateLabel(`${mm}/${dd}/${yy}`);
      tabAwayLatchRef.current = false;
      setLiveIdlePhase("active");
      setPhase(ScreeningLiveSessionPhase.ActiveTranscript);
      setStep("endSummary");
    } finally {
      transportSuppressRef.current = false;
    }
  }, [onStopMicOnlyAfterEndCall]);

  React.useEffect(() => {
    bridge.voiceSession.onSessionEnd.current = () => {
      if (navigatingAwayRef.current) return;
      void goToEndCallSummary();
    };
  }, [goToEndCallSummary, bridge.voiceSession.onSessionEnd]);

  onBridgeEventRef.current = (e: VideoResumeBridgeEvent) => {
    recordActivity();
    switch (e.type) {
      case "voice_agent.ready":
        setSessionPolicy({
          session_limit_seconds: e.sessionLimitSeconds,
          wrapup_warning_seconds: e.wrapupWarningSeconds,
        });
        setVoiceAgentReady(true);
        setPhase(ScreeningLiveSessionPhase.ActiveTranscript);
        break;
      case "voice_agent.transcript": {
        const aiRole = !e.role || e.role === "ai" || e.role === "assistant";
        if (!aiRole || !e.text) break;
        if (!e.isFinal) {
          setStreamingAiText(e.text);
          setPhase(ScreeningLiveSessionPhase.ActiveTranscript);
        } else {
          setStreamingAiText(null);
          setLiveRows((prev) => [...prev, { role: "ai", text: e.text }]);
          setPhase(ScreeningLiveSessionPhase.ActiveTranscript);
        }
        break;
      }
      case "transcript.live": {
        if (!e.accumulated && !e.isFinal) break;
        if (!e.isFinal) {
          setStreamingUserText(e.accumulated || null);
          setPhase(ScreeningLiveSessionPhase.ActiveTranscript);
        } else {
          setStreamingUserText(null);
          if (e.accumulated) {
            setLiveRows((prev) => [
              ...prev,
              { role: "user", text: e.accumulated },
            ]);
          }
          setPhase(ScreeningLiveSessionPhase.AiThinking);
        }
        break;
      }
      case "error":
        setSessionError(e.message);
        break;
      case "voice_agent.end":
        bridgeRef.current?.voiceSession.stop();
        break;
      default:
        break;
    }
  };

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia
    ) {
      setMediaPhase("denied");
      return;
    }
    let cancelled = false;
    let stream: MediaStream | null = null;
    setMediaPhase("requesting");
    void navigator.mediaDevices
      .getUserMedia({ video: true, audio: true })
      .then((s) => {
        if (cancelled) {
          s.getTracks().forEach((t) => t.stop());
          return;
        }
        stream = s;
        setLocalMediaStream(s);
        setMediaPhase("granted");
      })
      .catch(() => {
        if (!cancelled) setMediaPhase("denied");
      });
    return () => {
      cancelled = true;
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  React.useEffect(() => {
    let cancelled = false;
    void preflightClient
      .getScreeningPreflight()
      .then((next) => {
        if (!cancelled) setPayload(mergeScreeningPreflightPayload(next));
      })
      .catch(() => {
        if (!cancelled) {
          setPayload(
            mergeScreeningPreflightPayload(SCREENING_HUB_DEFAULT_PREFLIGHT),
          );
        }
      });
    return () => {
      cancelled = true;
    };
  }, [preflightClient]);

  React.useEffect(() => {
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
  }, []);

  React.useEffect(() => {
    if (step !== "live") {
      tabAwayLatchRef.current = false;
      setLiveIdlePhase("active");
      return;
    }
  }, [step]);

  React.useEffect(() => {
    if (step !== "live") return;

    const tick = () => {
      if (document.visibilityState === "hidden") {
        return;
      }
      if (tabAwayLatchRef.current) {
        setLiveIdlePhase("resumeGate");
        return;
      }
      const idle = Date.now() - lastActivityRef.current;
      if (idle >= LITE_INACTIVITY_RESUME_MS) {
        setLiveIdlePhase("resumeGate");
      } else if (idle >= LITE_INACTIVITY_NUDGE_MS) {
        setLiveIdlePhase((p) =>
          p === "resumeGate" ? "resumeGate" : "noResponse",
        );
      } else {
        setLiveIdlePhase("active");
      }
    };

    tick();
    const id = window.setInterval(tick, 500);
    return () => window.clearInterval(id);
  }, [step]);

  React.useEffect(() => {
    if (step !== "live") return;
    const onVis = () => {
      if (document.visibilityState !== "hidden") return;
      if (phaseRef.current === ScreeningLiveSessionPhase.ActiveTranscript) {
        tabAwayLatchRef.current = true;
        setLiveIdlePhase("resumeGate");
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [step]);

  const paused =
    step === "live" &&
    voiceAgentReady &&
    (liveIdlePhase === "resumeGate" || liveIdlePhase === "noResponse");

  React.useEffect(() => {
    const ms = micStreamRef.current;
    if (!ms) return;
    ms.getAudioTracks().forEach((t) => {
      t.enabled = !paused;
    });
  }, [paused, step, voiceAgentReady]);

  const handleStartSession = React.useCallback(async () => {
    setSessionError(null);
    if (!screeningId?.trim()) {
      setSessionError(
        "Screening session is unavailable — missing screening id. Open your invite link and complete email verification.",
      );
      return;
    }
    const mic = pickMicStream(
      localMediaStream,
      initialMicStream,
      initialVideoStream,
    );
    if (!mic?.getAudioTracks().length) {
      setSessionError(
        "Microphone is required. Allow access in your browser or complete device setup.",
      );
      return;
    }

    setConnectBusy(true);
    try {
      const br = bridgeRef.current;
      if (!br) {
        setSessionError("Could not initialize screening session.");
        return;
      }
      setSessionPolicy(null);
      setLiveRows([]);
      setStreamingAiText(null);
      setStreamingUserText(null);
      setPhase(ScreeningLiveSessionPhase.ActiveTranscript);
      setVoiceAgentReady(false);
      sessionEndedRef.current = false;

      const created = await br.connectScreening({
        screeningId: screeningId.trim(),
        micStream: mic,
        onBinaryFrame: recordActivity,
      });
      setSessionPolicy(created.policy);
      setStep("live");
    } catch (err: unknown) {
      const ax = err as {
        response?: { status?: number; data?: { detail?: unknown } };
      };
      const status = ax.response?.status;
      const detail = ax.response?.data?.detail;
      const detailStr = Array.isArray(detail)
        ? detail.map((x) => String(x)).join(", ")
        : typeof detail === "string"
          ? detail
          : undefined;

      transportSuppressRef.current = true;
      bridgeRef.current?.stopVoiceAndSocket({ sendClose: false });
      bridgeRef.current?.resetSessionId();
      transportSuppressRef.current = false;

      if (status === 403) {
        setSessionError(
          detailStr ??
            "You can’t start screening yet — complete your profile first.",
        );
      } else if (status === 400) {
        setSessionError(detailStr ?? "Invalid screening session request.");
      } else if (status === 503) {
        setSessionError(
          "Voice service is temporarily unavailable. Please try again shortly.",
        );
      } else if (err instanceof Error) {
        setSessionError(err.message);
      } else {
        setSessionError("Could not start screening session.");
      }
    } finally {
      setConnectBusy(false);
    }
  }, [
    initialMicStream,
    initialVideoStream,
    localMediaStream,
    recordActivity,
    screeningId,
  ]);

  const handleRetryAfterError = React.useCallback(() => {
    setSessionError(null);
    if (step === "live") {
      transportSuppressRef.current = true;
      navigatingAwayRef.current = true;
      bridgeRef.current?.stopVoiceAndSocket({ sendClose: true });
      bridgeRef.current?.resetSessionId();
      navigatingAwayRef.current = false;
      transportSuppressRef.current = false;
      sessionEndedRef.current = false;
      setVoiceAgentReady(false);
      setLiveIdlePhase("active");
      setPhase(ScreeningLiveSessionPhase.ActiveTranscript);
      setLiveRows([]);
      setStreamingAiText(null);
      setStreamingUserText(null);
      setSessionPolicy(null);
      setStep("preview");
    }
  }, [step]);

  const handlePreviewClose = React.useCallback(() => {
    onDismissToPreflight();
  }, [onDismissToPreflight]);

  const handleBack = React.useCallback(() => {
    if (step === "endSummary") {
      onDismissToPreflight();
      return;
    }
    if (step === "live") {
      transportSuppressRef.current = true;
      navigatingAwayRef.current = true;
      bridgeRef.current?.stopVoiceAndSocket({ sendClose: true });
      bridgeRef.current?.resetSessionId();
      navigatingAwayRef.current = false;
      transportSuppressRef.current = false;
      sessionEndedRef.current = false;
      setVoiceAgentReady(false);
      setLiveIdlePhase("active");
      setPhase(ScreeningLiveSessionPhase.ActiveTranscript);
      setLiveRows([]);
      setStreamingAiText(null);
      setStreamingUserText(null);
      setSessionPolicy(null);
      setSessionError(null);
      setStep("preview");
      return;
    }
    onDismissToPreflight();
  }, [onDismissToPreflight, step]);

  const handleClose = React.useCallback(() => {
    transportSuppressRef.current = true;
    navigatingAwayRef.current = true;
    bridgeRef.current?.stopVoiceAndSocket({ sendClose: true });
    bridgeRef.current?.resetSessionId();
    navigatingAwayRef.current = false;
    transportSuppressRef.current = false;
    stopLocalAcquiredMedia();
    onClose();
  }, [onClose, stopLocalAcquiredMedia]);

  const handleEndCall = React.useCallback(() => {
    bridgeRef.current?.voiceSession.stop();
  }, []);

  React.useEffect(() => {
    if (!mounted) return;
    if (step !== "endSummary") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      onDismissToPreflight();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mounted, step, onDismissToPreflight]);

  React.useEffect(() => {
    return () => {
      transportSuppressRef.current = true;
      bridgeRef.current?.stopVoiceAndSocket({ sendClose: false });
      bridgeRef.current?.resetSessionId();
      transportSuppressRef.current = false;
    };
  }, []);

  if (!mounted) return null;

  const isLiveIdleOverlay =
    step === "live" &&
    voiceAgentReady &&
    (liveIdlePhase === "noResponse" || liveIdlePhase === "resumeGate");

  const limitSec = sessionPolicy?.session_limit_seconds ?? 0;
  const wrapWarnSec = sessionPolicy?.wrapup_warning_seconds ?? 0;
  const elapsedSec =
    step === "live" &&
    voiceAgentReady &&
    bridge.voiceSession.isActive &&
    limitSec > 0
      ? Math.max(0, limitSec - bridge.voiceSession.remainingSeconds)
      : 0;
  const liveShowWrapup =
    step === "live" &&
    voiceAgentReady &&
    bridge.voiceSession.isActive &&
    wrapWarnSec > 0 &&
    bridge.voiceSession.remainingSeconds <= wrapWarnSec &&
    bridge.voiceSession.remainingSeconds > 0;

  const shellAriaLabel =
    step === "preview"
      ? SCREENING_MODE_SESSION_PREVIEW_UI.DIALOG_LABEL
      : step === "endSummary"
        ? SCREENING_END_CALL_SUMMARY_UI.DIALOG_LABEL
        : liveIdlePhase === "resumeGate"
          ? SCREENING_LIVE_POST_FLOW_UI.PAUSED_RESUME_DIALOG_LABEL
          : liveIdlePhase === "noResponse"
            ? SCREENING_LIVE_POST_FLOW_UI.NO_RESPONSE_DIALOG_LABEL
            : SCREENING_LIVE_SESSION_UI.DIALOG_LABEL;

  const screeningIdMissing = !screeningId?.trim();
  const micMissing = !activeMicStream?.getAudioTracks().length;
  const previewPreflightBusy = mediaPhase === "requesting" || connectBusy;
  const previewHint =
    mediaPhase === "requesting"
      ? "Requesting camera and microphone…"
      : mediaPhase === "denied" && micMissing
        ? "Camera and microphone access is required. Check browser permissions or use the setup step above."
        : connectBusy
          ? "Connecting to session…"
          : null;

  const startDisabled =
    connectBusy ||
    screeningIdMissing ||
    micMissing ||
    mediaPhase === "requesting";

  const showErrorBanner = Boolean(sessionError || bridge.voiceSession.error);
  const errorText = sessionError ?? bridge.voiceSession.error ?? "";

  return createPortal(
    <div
      className="lite-onboarding-screening-session fixed inset-0 z-9999 flex flex-col overflow-hidden bg-white"
      role="dialog"
      aria-modal
      aria-label={shellAriaLabel}
    >
      <div className="relative z-0 flex h-full flex-col">
        <header className="lite-onboarding-screening-chrome relative flex w-full shrink-0 items-center justify-center px-3 pb-2 pt-[max(1rem,env(safe-area-inset-top,0px))] min-[400px]:px-4 sm:px-6 sm:pb-3 sm:pt-[max(1.25rem,env(safe-area-inset-top,0px))]">
          <button
            type="button"
            onClick={handleBack}
            className="lite-onboarding-back-button absolute left-3 top-[max(1rem,env(safe-area-inset-top,0px))] flex min-h-11 min-w-11 touch-manipulation items-center gap-1 rounded-md py-2 pr-2 font-body text-xs font-medium leading-[1.4] text-[#001a32] transition-colors hover:text-[#002a4d] min-[400px]:left-4 sm:left-6 sm:min-h-0 sm:min-w-0 sm:py-1"
          >
            <ArrowLeft
              className="h-[30px] w-6 shrink-0"
              strokeWidth={2}
              aria-hidden
            />
            <span className="lite-onboarding-back-label">Back</span>
          </button>
          <div className="flex h-10 items-center justify-center">
            <PivotorLogo />
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="absolute right-3 top-[max(1rem,env(safe-area-inset-top,0px))] flex size-[29px] shrink-0 items-center justify-center rounded-full text-[#001a32] transition-colors hover:bg-black/5 min-[400px]:right-4 sm:right-6"
            aria-label={SCREENING_HUB_UI.CLOSE_ARIA}
          >
            <X className="size-[22px]" strokeWidth={2} aria-hidden />
          </button>
        </header>

        <div
          className={cn(
            "flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto overflow-x-hidden px-6 pb-8 pt-2 sm:px-10",
            isLiveIdleOverlay && "blur-sm",
          )}
        >
          {showErrorBanner ? (
            <div
              className="mb-4 flex w-full max-w-md flex-col gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3"
              role="alert"
            >
              <p className="text-center font-body text-sm text-red-800">
                {errorText}
              </p>
              <button
                type="button"
                onClick={handleRetryAfterError}
                className="mx-auto rounded-full bg-[#001a32] px-4 py-2 font-body text-xs font-medium text-white hover:bg-[#002a4d]"
              >
                Retry
              </button>
            </div>
          ) : null}

          {step === "preview" ? (
            <>
              {screeningIdMissing ? (
                <p className="mb-3 max-w-md text-center font-body text-xs text-[#001a32]/80">
                  Screening id not found. Use your hiring link and verify your
                  email so this device can load your screening request.
                </p>
              ) : null}
              <ScreeningModeSessionPreview
                titleId={SESSION_PREVIEW_TITLE_ID}
                roleTitle={payload.roleTitle}
                durationBadgeLabel={payload.durationBadgeLabel}
                questionCountBadgeLabel={payload.questionCountBadgeLabel}
                topicTags={payload.sessionPreviewTopicTags}
                heroImageUrl={payload.sessionPreviewHeroImageUrl}
                heroCameraStream={displayCameraStream}
                onClose={handlePreviewClose}
                onStartSession={handleStartSession}
                startDisabled={startDisabled}
                preflightHint={previewHint}
                preflightBusy={previewPreflightBusy}
              />
            </>
          ) : step === "endSummary" ? (
            <div className="flex w-full justify-center">
              <ScreeningEndCallSummaryView
                dateLabel={endCallSummaryDateLabel}
                heroCameraStream={displayCameraStream}
                hideReRecord
                onBackToEntries={onNavigateToVideoHub ?? onDismissToPreflight}
              />
            </div>
          ) : !voiceAgentReady ? (
            <div
              className="flex flex-col items-center justify-center gap-4 py-12"
              role="status"
              aria-live="polite"
              aria-busy="true"
            >
              <span
                className="size-10 shrink-0 animate-spin rounded-full border-2 border-[#001a32]/25 border-t-[#001a32]"
                aria-hidden
              />
              <p className="max-w-sm text-center font-body text-sm text-[#001a32]">
                Connecting to Nisa… You&apos;ll see the live session when the
                voice agent is ready.
              </p>
            </div>
          ) : (
            <div
              className={cn(
                "flex w-full justify-center",
                isLiveIdleOverlay && "pointer-events-none select-none",
              )}
              onPointerDownCapture={
                !isLiveIdleOverlay ? recordActivity : undefined
              }
              aria-hidden={isLiveIdleOverlay}
            >
              <ScreeningLiveSessionView
                phase={phase}
                firstName={firstName}
                onEndCall={handleEndCall}
                cameraStream={displayCameraStream}
                topicStripTitle={payload.roleTitle}
                liveTranscriptRows={liveTranscriptRows}
                liveThinkingVisible={
                  phase === ScreeningLiveSessionPhase.AiThinking
                }
                recordingElapsedSeconds={elapsedSec}
                recordingLimitSeconds={limitSec}
                liveShowWrapupWarning={liveShowWrapup}
              />
            </div>
          )}
        </div>
      </div>

      {isLiveIdleOverlay ? (
        <div
          className="absolute inset-0 z-10 flex flex-col items-center justify-center overflow-y-auto"
          style={{ background: "rgb(185 185 185 / 0.55)" }}
          aria-label={shellAriaLabel}
        >
          <div className="flex w-full items-center justify-center px-6 py-8 sm:px-10">
            {liveIdlePhase === "noResponse" ? (
              <ScreeningLiveNoResponseView
                mode="noResponse"
                cameraStream={displayCameraStream}
                topicStripTitle={payload.roleTitle}
                onEndCall={handleEndCall}
              />
            ) : (
              <ScreeningLiveNoResponseView
                mode="pausedHold"
                cameraStream={displayCameraStream}
                topicStripTitle={payload.roleTitle}
                onResume={recordActivity}
              />
            )}
          </div>
        </div>
      ) : null}
    </div>,
    document.body,
  );
}
