"use client";

import * as React from "react";
import {
  JOURNALING_HUB_VIDEO_POST_SESSION_HOW_WE_USE_LINES,
  JOURNALING_HUB_VIDEO_POST_SESSION_SECTIONS,
  JOURNALING_HUB_VIDEO_POST_SESSION_SKILL_TAGS,
  JOURNALING_HUB_VIDEO_POST_SESSION_SUMMARY_PARTS,
  JOURNALING_HUB_VIDEO_POST_SESSION_UI,
} from "../constants/journaling-hub-video-post-session.constants";
import {
  defaultJournalingHubJournalEntrySummaryClient,
  type HubJournalEntrySummaryPayload,
  type JournalingHubJournalEntrySummaryClient,
} from "../services/journaling-hub-journal-entry-summary.client";
import { JournalingPostSessionSummaryView } from "./JournalingPostSessionSummaryView";

export type JournalingHubVideoPostSessionSummaryProps = {
  sessionId: string;
  durationLabel: string;
  dateLabel: string;
  onReRecord: () => void;
  onBackToEntries: () => void;
  summaryClient?: JournalingHubJournalEntrySummaryClient;
  className?: string;
};

export function JournalingHubVideoPostSessionSummary({
  sessionId,
  durationLabel,
  dateLabel,
  onReRecord,
  onBackToEntries,
  summaryClient = defaultJournalingHubJournalEntrySummaryClient,
  className,
}: JournalingHubVideoPostSessionSummaryProps) {
  const [remote, setRemote] =
    React.useState<HubJournalEntrySummaryPayload | null>(null);

  React.useEffect(() => {
    let cancelled = false;
    void summaryClient.fetchSummary({ sessionId }).then((payload) => {
      if (!cancelled && payload) setRemote(payload);
    });
    return () => {
      cancelled = true;
    };
  }, [sessionId, summaryClient]);

  const metadataLine = [
    durationLabel,
    JOURNALING_HUB_VIDEO_POST_SESSION_UI.SESSION_MODE_LABEL,
    dateLabel,
  ].join(" • ");

  const title =
    remote?.title?.trim() || JOURNALING_HUB_VIDEO_POST_SESSION_UI.TITLE;
  const parts =
    remote?.whatYouCoveredParts ??
    JOURNALING_HUB_VIDEO_POST_SESSION_SUMMARY_PARTS;
  const skills =
    remote?.skillTags ?? JOURNALING_HUB_VIDEO_POST_SESSION_SKILL_TAGS;
  const howLines =
    remote?.howWeUseLines ?? JOURNALING_HUB_VIDEO_POST_SESSION_HOW_WE_USE_LINES;

  return (
    <JournalingPostSessionSummaryView
      className={className}
      title={title}
      metadataLine={metadataLine}
      whatYouCoveredLabel={
        JOURNALING_HUB_VIDEO_POST_SESSION_SECTIONS.WHAT_COVERED
      }
      whatYouCoveredParts={parts}
      skillsLabel={JOURNALING_HUB_VIDEO_POST_SESSION_SECTIONS.SKILLS}
      skillTags={skills}
      howWeUseLabel={JOURNALING_HUB_VIDEO_POST_SESSION_SECTIONS.HOW_USED}
      howWeUseLines={howLines}
      reRecordCta={JOURNALING_HUB_VIDEO_POST_SESSION_UI.RE_RECORD_CTA}
      backToEntriesCta={
        JOURNALING_HUB_VIDEO_POST_SESSION_UI.BACK_TO_ENTRIES_CTA
      }
      onReRecord={onReRecord}
      onBackToEntries={onBackToEntries}
    />
  );
}
