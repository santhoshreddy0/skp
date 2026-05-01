"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { useUserProfile } from "@app/lib/hooks/useUserProfile";
import { cn } from "@lib/utils";
import {
  JOURNALING_AI_QUESTION_REVEAL_DELAY_MS,
  JOURNALING_AUDIO_MOCK_USER_FOLLOWUP,
  JOURNALING_AUDIO_MOCK_USER_TRANSCRIPT,
  JOURNALING_AUDIO_PHASE_ADVANCE_MS,
  JOURNALING_AUDIO_UI,
  JOURNALING_USER_FOLLOWUP_REVEAL_DELAY_MS,
  JOURNALING_USER_TRANSCRIPT_REVEAL_DELAY_MS,
  buildJournalingAiQuestion,
  formatJournalingSessionDurationProse,
} from "../constants/journaling-audio-session.constants";
import { JournalingAiQuestionBubble } from "./JournalingAiQuestionBubble";
import { JournalingAudioThumbnail } from "./JournalingAudioThumbnail";
import { JournalingSessionBottomBar } from "./JournalingSessionBottomBar";
import { JournalingUserFollowUpBubble } from "./JournalingUserFollowUpBubble";
import { JournalingPostSessionSummary } from "./JournalingPostSessionSummary";
import { JournalingUserPrimaryTranscriptBubble } from "./JournalingUserPrimaryTranscriptBubble";
import { NisaAiChatHeader } from "./NisaAiChatHeader";
import { JOURNALING_POST_SESSION_UI } from "../constants/journaling-post-session.constants";
import { VIDEO_RESUME_HUB_USER_PREVIEW_IMAGE_URL } from "../constants/video-resume-hub-user-preview.constants";

export type JournalingAudioSessionModalProps = {
  open: boolean;
  onClose: () => void;
};

export function JournalingAudioSessionModal({
  open,
  onClose,
}: JournalingAudioSessionModalProps) {
  const { profile } = useUserProfile();
  const [mounted, setMounted] = React.useState(false);
  const [elapsedSeconds, setElapsedSeconds] = React.useState(
    JOURNALING_AUDIO_UI.DEMO_ELAPSED_SECONDS,
  );
  const [aiQuestionLine, setAiQuestionLine] = React.useState<string | null>(
    null,
  );
  const [userPrimaryTranscript, setUserPrimaryTranscript] = React.useState<
    string | null
  >(null);
  const [showFollowUp, setShowFollowUp] = React.useState(false);
  const [step, setStep] = React.useState<"session" | "summary">("session");
  const [sessionRunId, setSessionRunId] = React.useState(0);

  const firstName = profile?.full_name?.trim().split(/\s+/)[0] ?? "";
  const firstNameRef = React.useRef(firstName);
  firstNameRef.current = firstName;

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
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  React.useEffect(() => {
    if (!open) return;
    setStep("session");
    setElapsedSeconds(JOURNALING_AUDIO_UI.DEMO_ELAPSED_SECONDS);
    setAiQuestionLine(null);
    setUserPrimaryTranscript(null);
    setShowFollowUp(false);
    setSessionRunId((id) => id + 1);
  }, [open]);

  React.useEffect(() => {
    if (!open || step !== "session") return;

    const tAi = window.setTimeout(() => {
      setAiQuestionLine(buildJournalingAiQuestion(firstNameRef.current ?? ""));
    }, JOURNALING_AUDIO_PHASE_ADVANCE_MS + JOURNALING_AI_QUESTION_REVEAL_DELAY_MS);

    const tUser = window.setTimeout(
      () => {
        setUserPrimaryTranscript(JOURNALING_AUDIO_MOCK_USER_TRANSCRIPT);
      },
      JOURNALING_AUDIO_PHASE_ADVANCE_MS +
        JOURNALING_AI_QUESTION_REVEAL_DELAY_MS +
        JOURNALING_USER_TRANSCRIPT_REVEAL_DELAY_MS,
    );

    const tFollow = window.setTimeout(
      () => {
        setShowFollowUp(true);
      },
      JOURNALING_AUDIO_PHASE_ADVANCE_MS +
        JOURNALING_AI_QUESTION_REVEAL_DELAY_MS +
        JOURNALING_USER_TRANSCRIPT_REVEAL_DELAY_MS +
        JOURNALING_USER_FOLLOWUP_REVEAL_DELAY_MS,
    );

    return () => {
      window.clearTimeout(tAi);
      window.clearTimeout(tUser);
      window.clearTimeout(tFollow);
    };
  }, [open, step, sessionRunId]);

  React.useEffect(() => {
    if (!open || step !== "session") return;
    const id = window.setInterval(() => {
      setElapsedSeconds((s) =>
        Math.min(s + 1, JOURNALING_AUDIO_UI.MAX_DURATION_SECONDS),
      );
    }, 1000);
    return () => window.clearInterval(id);
  }, [open, step]);

  const handleReRecord = React.useCallback(() => {
    setStep("session");
    setElapsedSeconds(JOURNALING_AUDIO_UI.DEMO_ELAPSED_SECONDS);
    setAiQuestionLine(null);
    setUserPrimaryTranscript(null);
    setShowFollowUp(false);
    setSessionRunId((id) => id + 1);
  }, []);

  const handleEndCall = React.useCallback(() => {
    setStep("summary");
  }, []);

  if (!open) return null;
  if (!mounted) return null;

  const picture = VIDEO_RESUME_HUB_USER_PREVIEW_IMAGE_URL;

  return createPortal(
    <div
      className="fixed inset-0 z-[110] flex min-w-0 items-center justify-center overflow-x-hidden overflow-y-auto bg-black/60 p-3 sm:p-6"
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal
        aria-label={
          step === "summary"
            ? JOURNALING_POST_SESSION_UI.DIALOG_LABEL
            : JOURNALING_AUDIO_UI.CLOSE_ESCAPE_HINT
        }
        className={cn(
          "flex max-h-[min(96vh,880px)] w-full min-w-0 max-w-[min(1200px,100%)] flex-col gap-9 overflow-x-hidden overflow-y-auto rounded-[24px] bg-white p-6 shadow-[0px_8px_32px_rgba(0,0,0,0.14)] sm:p-10",
        )}
        onMouseDown={(e) => e.stopPropagation()}
        data-node-id="16589:1585"
      >
        {step === "summary" ? (
          <JournalingPostSessionSummary
            onReRecord={handleReRecord}
            onBackToEntries={onClose}
            durationLabel={formatJournalingSessionDurationProse(elapsedSeconds)}
            dateLabel={new Date().toLocaleDateString("en-US", {
              month: "2-digit",
              day: "2-digit",
              year: "2-digit",
            })}
          />
        ) : (
          <>
            <div className="flex min-h-0 w-full min-w-0 flex-col gap-6 lg:flex-row lg:items-center lg:justify-center lg:gap-5">
              <div className="flex w-full shrink-0 flex-col lg:w-[720px] lg:max-w-[720px] lg:min-h-[493px]">
                <div
                  className={cn(
                    "flex min-h-[200px] flex-1 flex-col items-center justify-center rounded-[15px] border border-border-default bg-[#f4f4f4] p-[14px] shadow-[4px_4px_16.5px_0px_rgba(0,0,0,0.05)] lg:min-h-0 lg:h-full",
                  )}
                  data-node-id="16589:3445"
                >
                  <JournalingAudioThumbnail
                    profilePictureUrl={picture}
                    firstName={firstName}
                  />
                </div>
              </div>

              <aside
                className={cn(
                  "flex min-h-0 w-full shrink-0 flex-col rounded-[12px] bg-white p-4 lg:h-[495px] lg:w-[272px] lg:min-w-[272px] lg:max-w-[272px]",
                  "shadow-[0px_4px_15px_0px_rgba(0,0,0,0.1)]",
                )}
                data-node-id="16589:1590"
              >
                <div
                  className="flex min-h-0 flex-1 flex-col gap-2 overflow-hidden"
                  data-node-id="16589:1591"
                >
                  <NisaAiChatHeader
                    showVoiceMeter
                    voiceWaveAnimating={!aiQuestionLine?.trim()}
                  />
                  <JournalingAiQuestionBubble question={aiQuestionLine} />
                  <div
                    className="flex min-h-0 w-full flex-1 flex-col gap-2 overflow-y-auto overflow-x-hidden"
                    data-node-id="16589:1597"
                  >
                    <JournalingUserPrimaryTranscriptBubble
                      transcript={userPrimaryTranscript}
                    />
                    {showFollowUp ? (
                      <JournalingUserFollowUpBubble>
                        {JOURNALING_AUDIO_MOCK_USER_FOLLOWUP}
                      </JournalingUserFollowUpBubble>
                    ) : null}
                  </div>
                </div>
              </aside>
            </div>

            <JournalingSessionBottomBar
              elapsedSeconds={elapsedSeconds}
              onEndCall={handleEndCall}
            />
          </>
        )}
      </div>
    </div>,
    document.body,
  );
}
