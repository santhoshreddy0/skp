"use client";

import * as React from "react";
import { cn } from "@lib/utils";
import {
  JOURNALING_AI_QUESTION_REVEAL_DELAY_MS,
  JOURNALING_AUDIO_PHASE_ADVANCE_MS,
  JOURNALING_USER_FOLLOWUP_REVEAL_DELAY_MS,
  JOURNALING_USER_TRANSCRIPT_REVEAL_DELAY_MS,
  JOURNALING_AUDIO_MOCK_USER_FOLLOWUP,
  JOURNALING_AUDIO_MOCK_USER_TRANSCRIPT,
  buildJournalingHubVideoSessionAiQuestion,
  JOURNALING_HUB_VIDEO_SESSION_UI,
} from "../constants/journaling-hub-video-session.constants";
import {
  defaultJournalingHubVideoSessionClient,
  type JournalingHubVideoSessionClient,
} from "../services/journaling-hub-video-session.client";
import { JournalingAiQuestionBubble } from "./JournalingAiQuestionBubble";
import { JournalingSessionBottomBar } from "./JournalingSessionBottomBar";
import { JournalingUserFollowUpBubble } from "./JournalingUserFollowUpBubble";
import { JournalingUserPrimaryTranscriptBubble } from "./JournalingUserPrimaryTranscriptBubble";
import { JournalingHubVideoSessionStage } from "./JournalingHubVideoSessionStage";
import { NisaAiChatHeader } from "./NisaAiChatHeader";

export type JournalingHubVideoLiveSessionEndDetail = {
  elapsedSeconds: number;
};

export type JournalingHubVideoLiveSessionProps = {
  open: boolean;
  sessionId: string;
  profilePictureUrl?: string | null;
  firstName: string;
  onEndCall: (detail: JournalingHubVideoLiveSessionEndDetail) => void;
  videoPreviewRef?: React.RefObject<HTMLDivElement | null>;
  videoSessionClient?: JournalingHubVideoSessionClient;
};

export function JournalingHubVideoLiveSession({
  open,
  sessionId,
  profilePictureUrl,
  firstName,
  onEndCall,
  videoPreviewRef,
  videoSessionClient = defaultJournalingHubVideoSessionClient,
}: JournalingHubVideoLiveSessionProps) {
  const [elapsedSeconds, setElapsedSeconds] = React.useState(
    JOURNALING_HUB_VIDEO_SESSION_UI.DEMO_ELAPSED_SECONDS,
  );
  const [aiQuestionLine, setAiQuestionLine] = React.useState<string | null>(
    null,
  );
  const [userPrimaryTranscript, setUserPrimaryTranscript] = React.useState<
    string | null
  >(null);
  const [showFollowUp, setShowFollowUp] = React.useState(false);
  const [sessionRunId, setSessionRunId] = React.useState(0);

  const firstNameRef = React.useRef(firstName);
  firstNameRef.current = firstName;

  React.useEffect(() => {
    if (!open || !sessionId) return;
    void videoSessionClient.joinSession({ sessionId }).catch(() => {});
    return () => {
      void videoSessionClient.leaveSession();
    };
  }, [open, sessionId, videoSessionClient]);

  React.useEffect(() => {
    if (!open) return;
    setElapsedSeconds(JOURNALING_HUB_VIDEO_SESSION_UI.DEMO_ELAPSED_SECONDS);
    setAiQuestionLine(null);
    setUserPrimaryTranscript(null);
    setShowFollowUp(false);
    setSessionRunId((id) => id + 1);
  }, [open]);

  React.useEffect(() => {
    if (!open) return;

    const tAi = window.setTimeout(() => {
      setAiQuestionLine(
        buildJournalingHubVideoSessionAiQuestion(firstNameRef.current ?? ""),
      );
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
  }, [open, sessionRunId]);

  React.useEffect(() => {
    if (!open) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((s) =>
        Math.min(s + 1, JOURNALING_HUB_VIDEO_SESSION_UI.MAX_DURATION_SECONDS),
      );
    }, 1000);
    return () => window.clearInterval(id);
  }, [open]);

  if (!open) return null;

  return (
    <>
      <div
        className="flex min-h-0 w-full min-w-0 flex-col gap-6 lg:flex-row lg:items-center lg:justify-center lg:gap-5"
        data-node-id="16297:66687-main-row"
      >
        <JournalingHubVideoSessionStage
          profilePictureUrl={profilePictureUrl}
          videoPreviewRef={videoPreviewRef}
        />

        <aside
          className={cn(
            "flex min-h-0 w-full shrink-0 flex-col rounded-[12px] bg-white p-4 lg:h-[495px] lg:w-[272px] lg:min-w-[272px] lg:max-w-[324px]",
            "shadow-[0px_4px_15px_0px_rgba(0,0,0,0.1)]",
          )}
          data-node-id="16297:66687-ai-aside"
        >
          <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-hidden">
            <NisaAiChatHeader
              showVoiceMeter
              voiceWaveAnimating={!aiQuestionLine?.trim()}
            />
            <JournalingAiQuestionBubble question={aiQuestionLine} />
            <div className="flex min-h-0 w-full flex-1 flex-col gap-2 overflow-y-auto overflow-x-hidden">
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
        maxSeconds={JOURNALING_HUB_VIDEO_SESSION_UI.MAX_DURATION_SECONDS}
        onEndCall={() => onEndCall({ elapsedSeconds })}
        sessionModeLabel={JOURNALING_HUB_VIDEO_SESSION_UI.SESSION_MODE_LABEL}
      />
    </>
  );
}
