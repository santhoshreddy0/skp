"use client";

import { JOURNALING_AUDIO_UI } from "../constants/journaling-audio-session.constants";
import {
  JOURNALING_POST_SESSION_DEMO_DATE_LABEL,
  JOURNALING_POST_SESSION_DEMO_DURATION_LABEL,
  JOURNALING_POST_SESSION_HOW_WE_USE_LINES,
  JOURNALING_POST_SESSION_SECTIONS,
  JOURNALING_POST_SESSION_SKILL_TAGS,
  JOURNALING_POST_SESSION_SUMMARY_PARTS,
  JOURNALING_POST_SESSION_UI,
} from "../constants/journaling-post-session.constants";
import { JournalingPostSessionSummaryView } from "./JournalingPostSessionSummaryView";

export type JournalingPostSessionSummaryProps = {
  onReRecord: () => void;
  onBackToEntries: () => void;
  durationLabel?: string;
  dateLabel?: string;
  className?: string;
};

export function JournalingPostSessionSummary({
  onReRecord,
  onBackToEntries,
  durationLabel = JOURNALING_POST_SESSION_DEMO_DURATION_LABEL,
  dateLabel = JOURNALING_POST_SESSION_DEMO_DATE_LABEL,
  className,
}: JournalingPostSessionSummaryProps) {
  const metadataLine = [
    durationLabel,
    JOURNALING_AUDIO_UI.SESSION_MODE_LABEL,
    dateLabel,
  ].join(" • ");

  return (
    <JournalingPostSessionSummaryView
      className={className}
      rootDataNodeId="16589:1780"
      title={JOURNALING_POST_SESSION_UI.TITLE}
      metadataLine={metadataLine}
      whatYouCoveredLabel={JOURNALING_POST_SESSION_SECTIONS.WHAT_COVERED}
      whatYouCoveredParts={JOURNALING_POST_SESSION_SUMMARY_PARTS}
      skillsLabel={JOURNALING_POST_SESSION_SECTIONS.SKILLS}
      skillTags={JOURNALING_POST_SESSION_SKILL_TAGS}
      howWeUseLabel={JOURNALING_POST_SESSION_SECTIONS.HOW_USED}
      howWeUseLines={JOURNALING_POST_SESSION_HOW_WE_USE_LINES}
      reRecordCta={JOURNALING_POST_SESSION_UI.RE_RECORD_CTA}
      backToEntriesCta={JOURNALING_POST_SESSION_UI.BACK_TO_ENTRIES_CTA}
      onReRecord={onReRecord}
      onBackToEntries={onBackToEntries}
    />
  );
}
