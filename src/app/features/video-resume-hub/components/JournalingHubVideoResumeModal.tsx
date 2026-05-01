"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { toast } from "react-hot-toast";
import { Hospital, Mic, Video, Volume2, X } from "lucide-react";
import { cn } from "@lib/utils";
import { useUserProfile } from "@app/lib/hooks/useUserProfile";
import { formatJournalingSessionDurationProse } from "../constants/journaling-audio-session.constants";
import {
  JOURNALING_HUB_VIDEO_RESUME_DEVICE_PREFLIGHT,
  JOURNALING_HUB_VIDEO_RESUME_INFO_TIPS,
  JOURNALING_HUB_VIDEO_RESUME_UI,
} from "../constants/journaling-hub-video-resume.constants";
import {
  JOURNALING_HUB_VIDEO_POST_SESSION_DATE_FORMAT,
  JOURNALING_HUB_VIDEO_POST_SESSION_DATE_LOCALE,
  JOURNALING_HUB_VIDEO_POST_SESSION_UI,
} from "../constants/journaling-hub-video-post-session.constants";
import {
  defaultJournalingHubVideoResumeClient,
  type JournalingHubVideoResumeClient,
} from "../services/journaling-hub-video-resume.client";
import {
  defaultJournalingHubJournalEntrySummaryClient,
  type JournalingHubJournalEntrySummaryClient,
} from "../services/journaling-hub-journal-entry-summary.client";
import {
  defaultJournalingHubVideoSessionClient,
  type JournalingHubVideoSessionClient,
} from "../services/journaling-hub-video-session.client";
import { JOURNALING_HUB_VIDEO_SESSION_UI } from "../constants/journaling-hub-video-session.constants";
import { VIDEO_RESUME_HUB_USER_PREVIEW_IMAGE_URL } from "../constants/video-resume-hub-user-preview.constants";
import { HubJournalRecordingIntent } from "../types/journaling-hub-video-resume.types";
import { IconTitleDescriptionRow } from "./IconTitleDescriptionRow";
import { JournalingHubMediaPreviewPanel } from "./JournalingHubMediaPreviewPanel";
import { JournalingHubRecordingModeButtons } from "./JournalingHubRecordingModeButtons";
import { JournalingHubVideoLiveSession } from "./JournalingHubVideoLiveSession";
import { JournalingHubVideoPostSessionSummary } from "./JournalingHubVideoPostSessionSummary";
import { JournalingHubVideoResumeDeviceColumn } from "./JournalingHubVideoResumeDeviceColumn";
import { VrAiDurationBadge } from "./VrAiDurationBadge";

const DEVICE_ICON_CLASS =
  "size-[18px] shrink-0 text-[var(--color-text-tertiary)]" as const;

const DEVICE_ICONS = {
  mic: <Mic className={DEVICE_ICON_CLASS} strokeWidth={2} aria-hidden />,
  speaker: (
    <Volume2 className={DEVICE_ICON_CLASS} strokeWidth={2} aria-hidden />
  ),
  camera: <Video className={DEVICE_ICON_CLASS} strokeWidth={2} aria-hidden />,
} as const;

export type JournalingHubVideoResumeModalProps = {
  open: boolean;
  onClose: () => void;
  onRecordAudio: () => void;
  videoResumeClient?: JournalingHubVideoResumeClient;
  videoSessionClient?: JournalingHubVideoSessionClient;
  journalEntrySummaryClient?: JournalingHubJournalEntrySummaryClient;
  onVideoSessionReserved?: (sessionId: string) => void;
  videoPreviewRef?: React.RefObject<HTMLDivElement | null>;
};

const TITLE_ID = "journaling-hub-video-resume-title";

export function JournalingHubVideoResumeModal({
  open,
  onClose,
  onRecordAudio,
  videoResumeClient = defaultJournalingHubVideoResumeClient,
  videoSessionClient = defaultJournalingHubVideoSessionClient,
  journalEntrySummaryClient = defaultJournalingHubJournalEntrySummaryClient,
  onVideoSessionReserved,
  videoPreviewRef,
}: JournalingHubVideoResumeModalProps) {
  const { profile } = useUserProfile();
  const [mounted, setMounted] = React.useState(false);
  const [videoBusy, setVideoBusy] = React.useState(false);
  const [hubSessionView, setHubSessionView] = React.useState<
    "setup" | "liveVideo" | "postSession"
  >("setup");
  const [hubLiveSessionId, setHubLiveSessionId] = React.useState<string | null>(
    null,
  );
  const [hubSessionElapsedSeconds, setHubSessionElapsedSeconds] =
    React.useState(0);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (hubSessionView === "liveVideo") {
        setHubSessionView("setup");
        setHubLiveSessionId(null);
        return;
      }
      if (hubSessionView === "postSession") {
        setHubSessionView("setup");
        setHubLiveSessionId(null);
        return;
      }
      onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose, hubSessionView]);

  React.useEffect(() => {
    if (!open) return;
    setHubSessionView("setup");
    setHubLiveSessionId(null);
  }, [open]);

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

  const handleRecordVideo = React.useCallback(async () => {
    setVideoBusy(true);
    try {
      const { sessionId } = await videoResumeClient.startSession({
        intent: HubJournalRecordingIntent.Video,
      });
      onVideoSessionReserved?.(sessionId);
      setHubLiveSessionId(sessionId);
      setHubSessionView("liveVideo");
    } catch {
      toast.error(
        JOURNALING_HUB_VIDEO_RESUME_UI.MESSAGES.VIDEO_SESSION_RESERVE_ERROR,
      );
    } finally {
      setVideoBusy(false);
    }
  }, [onVideoSessionReserved, videoResumeClient]);

  const handleCancelLiveHubSession = React.useCallback(() => {
    setHubSessionView("setup");
    setHubLiveSessionId(null);
  }, []);

  const handleCompleteLiveHubSession = React.useCallback(
    (detail: { elapsedSeconds: number }) => {
      setHubSessionElapsedSeconds(detail.elapsedSeconds);
      setHubSessionView("postSession");
    },
    [],
  );

  const handlePostSessionReRecord = React.useCallback(async () => {
    setVideoBusy(true);
    try {
      const { sessionId } = await videoResumeClient.startSession({
        intent: HubJournalRecordingIntent.Video,
      });
      onVideoSessionReserved?.(sessionId);
      setHubLiveSessionId(sessionId);
      setHubSessionView("liveVideo");
    } catch {
      toast.error(
        JOURNALING_HUB_VIDEO_RESUME_UI.MESSAGES.VIDEO_SESSION_RESERVE_ERROR,
      );
    } finally {
      setVideoBusy(false);
    }
  }, [onVideoSessionReserved, videoResumeClient]);

  const handlePostSessionBackToEntries = React.useCallback(() => {
    setHubSessionView("setup");
    setHubLiveSessionId(null);
    onClose();
  }, [onClose]);

  if (!open) return null;
  if (!mounted) return null;

  const picture = VIDEO_RESUME_HUB_USER_PREVIEW_IMAGE_URL;
  const firstName = profile?.full_name?.trim().split(/\s+/)[0] ?? "";
  const activeLiveHubSessionId =
    hubSessionView === "liveVideo" ? hubLiveSessionId : null;
  const isLiveHubSession =
    activeLiveHubSessionId != null && activeLiveHubSessionId.length > 0;
  const postHubSessionId =
    hubSessionView === "postSession" ? hubLiveSessionId : null;
  const isPostHubSession =
    postHubSessionId != null && postHubSessionId.length > 0;
  const isWideHubShell = isLiveHubSession || isPostHubSession;

  return createPortal(
    <div
      className="fixed inset-0 z-[102] flex min-w-0 items-center justify-center overflow-x-hidden overflow-y-auto bg-black/60 p-4 sm:p-6"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target !== e.currentTarget) return;
        if (hubSessionView === "liveVideo") {
          handleCancelLiveHubSession();
          return;
        }
        if (hubSessionView === "postSession") {
          return;
        }
        onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal
        aria-labelledby={isWideHubShell ? undefined : TITLE_ID}
        aria-label={
          isLiveHubSession
            ? JOURNALING_HUB_VIDEO_SESSION_UI.DIALOG_LABEL
            : isPostHubSession
              ? JOURNALING_HUB_VIDEO_POST_SESSION_UI.DIALOG_LABEL
              : JOURNALING_HUB_VIDEO_RESUME_UI.DIALOG_LABEL
        }
        className={cn(
          "relative flex w-full min-w-0 flex-col overflow-x-hidden overflow-y-auto rounded-[24px] bg-white shadow-[0px_8px_32px_rgba(0,0,0,0.16)]",
          isWideHubShell
            ? "max-h-[min(96vh,880px)] max-w-[min(1200px,100%)] gap-9 p-6 sm:p-10"
            : "max-h-[min(95vh,900px)] max-w-[min(1064px,100%)] gap-8 p-6 sm:p-8 lg:gap-[43px] lg:p-[40px]",
        )}
        onMouseDown={(e) => e.stopPropagation()}
        data-node-id={
          isLiveHubSession
            ? "16297:66687"
            : isPostHubSession
              ? "16171:1793"
              : "15894:2890"
        }
      >
        {isLiveHubSession && activeLiveHubSessionId ? (
          <JournalingHubVideoLiveSession
            open
            sessionId={activeLiveHubSessionId}
            profilePictureUrl={picture}
            firstName={firstName}
            onEndCall={handleCompleteLiveHubSession}
            videoPreviewRef={videoPreviewRef}
            videoSessionClient={videoSessionClient}
          />
        ) : null}

        {isPostHubSession && postHubSessionId ? (
          <JournalingHubVideoPostSessionSummary
            sessionId={postHubSessionId}
            durationLabel={formatJournalingSessionDurationProse(
              hubSessionElapsedSeconds,
            )}
            dateLabel={new Date().toLocaleDateString(
              JOURNALING_HUB_VIDEO_POST_SESSION_DATE_LOCALE,
              JOURNALING_HUB_VIDEO_POST_SESSION_DATE_FORMAT,
            )}
            onReRecord={handlePostSessionReRecord}
            onBackToEntries={handlePostSessionBackToEntries}
            summaryClient={journalEntrySummaryClient}
          />
        ) : null}

        {!isWideHubShell ? (
          <>
            <header
              className="relative z-[1] flex min-w-0 shrink-0 items-start justify-between gap-4 bg-white"
              data-node-id="15894:2891"
            >
              <div
                className="flex min-w-0 max-w-[840px] flex-col gap-[10px]"
                data-node-id="15894:2892"
              >
                <div
                  className="flex flex-wrap items-center gap-[15px]"
                  data-node-id="15901:2914"
                >
                  <h2
                    id={TITLE_ID}
                    className="font-[family-name:var(--font-lexend)] text-2xl font-semibold leading-[1.2] text-text-primary"
                    data-node-id="15894:2895"
                  >
                    {JOURNALING_HUB_VIDEO_RESUME_UI.TITLE}
                  </h2>
                  <VrAiDurationBadge
                    variant="duration"
                    label={JOURNALING_HUB_VIDEO_RESUME_UI.DURATION_BADGE}
                  />
                </div>
                <p
                  className="w-full font-[family-name:var(--font-be-vietnam-pro)] text-sm font-light italic leading-[1.4] tracking-[0] text-text-tertiary"
                  data-node-id="15894:2896"
                >
                  {JOURNALING_HUB_VIDEO_RESUME_UI.TOPIC_LEDE}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex size-[29px] shrink-0 items-center justify-center rounded-full text-text-primary hover:bg-background-subtle"
                aria-label={JOURNALING_HUB_VIDEO_RESUME_UI.CLOSE_ARIA}
                data-node-id="15894:2897"
              >
                <X className="size-[22px]" strokeWidth={2} aria-hidden />
              </button>
            </header>

            <div
              className="relative z-0 flex w-full min-w-0 flex-col gap-8 lg:flex-row lg:items-start lg:justify-between lg:gap-6"
              data-node-id="15901:2959"
            >
              <div className="min-w-0 flex-1 lg:max-w-[580px]">
                <JournalingHubMediaPreviewPanel
                  variant="video"
                  profilePictureUrl={picture}
                  videoPreviewRef={videoPreviewRef}
                />
              </div>

              <div
                className="flex w-full min-w-0 flex-col gap-5 self-stretch lg:max-w-[374px] lg:flex-[0_1_374px]"
                data-node-id="15901:2958"
              >
                {JOURNALING_HUB_VIDEO_RESUME_INFO_TIPS.map((tip) => (
                  <IconTitleDescriptionRow
                    key={tip.id}
                    iconTextGapClassName="items-center gap-5"
                    titleDescriptionGapClassName="gap-1"
                    iconClassName="mt-0 flex size-5 shrink-0 items-center justify-center text-navy-900"
                    icon={
                      <Hospital
                        className="size-5"
                        strokeWidth={2}
                        aria-hidden
                      />
                    }
                    title={tip.title}
                    description={tip.description}
                  />
                ))}
              </div>
            </div>

            <footer
              className="relative z-[1] flex min-w-0 shrink-0 flex-col flex-wrap items-stretch gap-8 bg-white lg:flex-row lg:items-end lg:justify-between lg:gap-6"
              data-node-id="15902:4585"
            >
              <div
                className="grid w-full min-w-0 max-w-full flex-1 grid-cols-1 gap-y-6 md:max-w-[568px] md:grid-cols-3 md:gap-x-[25px] md:gap-y-0"
                data-node-id="15902:2984"
              >
                {JOURNALING_HUB_VIDEO_RESUME_DEVICE_PREFLIGHT.map((row) => (
                  <div key={row.id} className="min-w-0">
                    <JournalingHubVideoResumeDeviceColumn
                      icon={DEVICE_ICONS[row.id as keyof typeof DEVICE_ICONS]}
                      statusLabel={row.statusLabel}
                      actionLabel={row.actionLabel}
                      onActionPress={() =>
                        toast(
                          `${row.actionLabel}: ${JOURNALING_HUB_VIDEO_RESUME_UI.MESSAGES.DEVICE_ACTION_PLACEHOLDER}`,
                        )
                      }
                      onOpenDeviceMenu={() =>
                        toast(
                          `Device menu for ${row.id} will open when the backend is ready.`,
                        )
                      }
                    />
                  </div>
                ))}
              </div>

              <JournalingHubRecordingModeButtons
                recordAudioLabel={
                  JOURNALING_HUB_VIDEO_RESUME_UI.RECORD_AUDIO_CTA
                }
                recordVideoLabel={
                  JOURNALING_HUB_VIDEO_RESUME_UI.RECORD_VIDEO_CTA
                }
                onRecordAudio={onRecordAudio}
                onRecordVideo={handleRecordVideo}
                isVideoBusy={videoBusy}
              />
            </footer>
          </>
        ) : null}
      </div>
    </div>,
    document.body,
  );
}
