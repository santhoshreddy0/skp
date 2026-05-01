"use client";

import * as React from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import { readScreeningRequestIdFromStorage } from "@app/lib/screening/screening-storage";
import { ScreeningHubModal } from "@app/features/video-resume-hub/components/ScreeningHubModal";
import { createLiteScreeningPreflightClient } from "./lite-screening-preflight.client";
import { LiteVideoResumeSession } from "./LiteVideoResumeSession";

function LiteCameraPreview({
  stream,
  error,
}: {
  stream: MediaStream | null;
  error: string | null;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const el = videoRef.current;
    if (el && stream) {
      el.srcObject = stream;
    }
  }, [stream]);

  return (
    <div className="relative h-[374px] w-[580px] max-w-full overflow-hidden rounded-[15px] bg-[#0a0a0a]">
      {stream ? (
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          className="size-full object-cover"
          style={{ transform: "scaleX(-1)" }}
        />
      ) : (
        <div className="flex size-full flex-col items-center justify-center gap-3 text-center">
          {error ? (
            <>
              <span className="font-lexend text-sm font-medium text-white/90">
                {error}
              </span>
              <span className="font-lexend text-xs font-normal text-white/60">
                Please allow access in your browser settings.
              </span>
            </>
          ) : (
            <>
              <div className="size-10 animate-pulse rounded-full bg-white/20" />
              <span className="font-lexend text-xs font-normal text-white/60">
                Requesting camera and microphone access…
              </span>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export type ScreeningPreflightLiveShellProps = Readonly<{
  /** Controlled: show screening preflight modal */
  preflightOpen: boolean;
  setPreflightOpen: (open: boolean) => void;
  roleTitle: string;
  firstName: string;
  onExitPreflight: () => void;
  onExitLiveSession: () => void;
  onNavigateAfterSummary: () => void;
  screeningHubModalClassNames?: Readonly<{
    backdropClassName?: string;
    shellClassName?: string;
    instructionDescriptionClassName?: string;
  }>;
}>;

/**
 * Shared screening UX: preflight (ScreeningHubModal) → live (LiteVideoResumeSession).
 * Used by lite onboarding, video-resume hub, and `/video-resume` returning-candidate route.
 */
export function ScreeningPreflightLiveShell({
  preflightOpen,
  setPreflightOpen,
  roleTitle,
  firstName,
  onExitPreflight,
  onExitLiveSession,
  onNavigateAfterSummary,
  screeningHubModalClassNames,
}: ScreeningPreflightLiveShellProps) {
  const [liveSessionOpen, setLiveSessionOpen] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [micStream, setMicStream] = useState<MediaStream | null>(null);
  const [mediaError, setMediaError] = useState<string | null>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);

  const preflightClient = useMemo(
    () => createLiteScreeningPreflightClient(roleTitle),
    [roleTitle],
  );

  const liteScreeningRequestId = useMemo(() => {
    if (!liveSessionOpen) return null;
    return readScreeningRequestIdFromStorage();
  }, [liveSessionOpen]);

  const acquireLitePreflightMedia = useCallback(
    async (opts?: { isCancelled?: () => boolean }) => {
      const isCancelled = opts?.isCancelled ?? (() => false);
      if (!isCancelled()) setMediaError(null);
      try {
        const combined = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 1280 },
            height: { ideal: 720 },
            frameRate: { ideal: 24 },
          },
          audio: {
            channelCount: 1,
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        });
        if (isCancelled()) {
          combined.getTracks().forEach((t) => t.stop());
          return;
        }
        const vTracks = combined.getVideoTracks();
        const aTracks = combined.getAudioTracks();
        const vStream =
          vTracks.length > 0 ? new MediaStream([...vTracks]) : null;
        const aStream =
          aTracks.length > 0 ? new MediaStream([...aTracks]) : null;
        cameraStreamRef.current = vStream;
        micStreamRef.current = aStream;
        setCameraStream(vStream);
        setMicStream(aStream);
        if (!vStream && !isCancelled()) {
          setMediaError("Camera unavailable.");
        } else if (!aStream && !isCancelled()) {
          setMediaError("Microphone unavailable.");
        }
      } catch (err) {
        console.warn("[ScreeningPreflight] Camera and microphone access:", err);
        if (!isCancelled()) {
          setMediaError(
            "Camera and microphone access is required to continue.",
          );
        }
      }
    },
    [],
  );

  useEffect(() => {
    if (!preflightOpen) return;
    let cancelled = false;
    void acquireLitePreflightMedia({ isCancelled: () => cancelled });
    return () => {
      cancelled = true;
    };
  }, [preflightOpen, acquireLitePreflightMedia]);

  useEffect(() => {
    return () => {
      cameraStreamRef.current?.getTracks().forEach((t) => t.stop());
      micStreamRef.current?.getTracks().forEach((t) => t.stop());
      cameraStreamRef.current = null;
      micStreamRef.current = null;
    };
  }, []);

  const stopPreflightStreams = useCallback(() => {
    cameraStreamRef.current?.getTracks().forEach((t) => t.stop());
    micStreamRef.current?.getTracks().forEach((t) => t.stop());
    cameraStreamRef.current = null;
    micStreamRef.current = null;
    setCameraStream(null);
    setMicStream(null);
  }, []);

  const stopMicOnlyPreflight = useCallback(() => {
    micStreamRef.current?.getTracks().forEach((t) => t.stop());
    micStreamRef.current = null;
    setMicStream(null);
  }, []);

  const releasePreflightStreamsToSession = useCallback(() => {
    cameraStreamRef.current = null;
    micStreamRef.current = null;
  }, []);

  const handleVideoResumeClose = useCallback(() => {
    stopPreflightStreams();
    setPreflightOpen(false);
    onExitPreflight();
  }, [onExitPreflight, setPreflightOpen, stopPreflightStreams]);

  const handleStartVideoRecording = useCallback(() => {
    if (!readScreeningRequestIdFromStorage()) {
      toast.error(
        "Screening session is not ready yet. Finish email verification or reopen your screening link.",
      );
      return;
    }
    releasePreflightStreamsToSession();
    setPreflightOpen(false);
    setLiveSessionOpen(true);
  }, [releasePreflightStreamsToSession, setPreflightOpen]);

  const handleLiveSessionDismissToPreflight = useCallback(() => {
    setLiveSessionOpen(false);
    setPreflightOpen(true);
  }, [setPreflightOpen]);

  const handleLiveSessionClose = useCallback(() => {
    setLiveSessionOpen(false);
    stopPreflightStreams();
    setPreflightOpen(false);
    onExitLiveSession();
  }, [onExitLiveSession, setPreflightOpen, stopPreflightStreams]);

  const cn = screeningHubModalClassNames;

  return (
    <>
      <ScreeningHubModal
        open={preflightOpen}
        onClose={handleVideoResumeClose}
        preflightClient={preflightClient}
        backdropClassName={cn?.backdropClassName}
        shellClassName={cn?.shellClassName}
        onRecordVideo={handleStartVideoRecording}
        instructionDescriptionClassName={cn?.instructionDescriptionClassName}
        mediaPreviewSlot={
          <LiteCameraPreview stream={cameraStream} error={mediaError} />
        }
      />

      {liveSessionOpen ? (
        <LiteVideoResumeSession
          firstName={firstName}
          screeningId={liteScreeningRequestId}
          preflightClient={preflightClient}
          onDismissToPreflight={handleLiveSessionDismissToPreflight}
          onClose={handleLiveSessionClose}
          onStopMicOnlyAfterEndCall={stopMicOnlyPreflight}
          onNavigateToVideoHub={onNavigateAfterSummary}
          initialVideoStream={cameraStream}
          initialMicStream={micStream}
        />
      ) : null}
    </>
  );
}
