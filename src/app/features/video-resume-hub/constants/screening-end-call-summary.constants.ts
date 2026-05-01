export const SCREENING_END_CALL_SUMMARY_UI = {
  DIALOG_LABEL: "Screening session summary",
  TITLE: "Here\u2019s what Nisa picked up",
  DURATION_SEGMENT: "10 mins",
  MODE_SEGMENT: "Screening",
  RE_RECORD_CTA: "Re-record",
  BACK_TO_ENTRIES_CTA: "Back to entries",
  WHAT_YOU_COVERED_LABEL: "WHAT YOU COVERED",
  SKILLS_EXTRACTED_LABEL: "SKILLS EXTRACTED",
  HOW_WE_USE_LABEL: "HOW WE\u2019LL USE THIS",
} as const;

export const SCREENING_END_CALL_SUMMARY_WHAT_YOU_COVERED_PARTS = [
  {
    type: "text" as const,
    text: "You walked through the coordination layer of your clinical day, managing ",
  },
  {
    type: "highlight" as const,
    text: "care plans across multiple teams",
  },
  {
    type: "text" as const,
    text: ", handling ",
  },
  {
    type: "highlight" as const,
    text: "time-sensitive communication under pressure",
  },
  {
    type: "text" as const,
    text: ", and navigating ",
  },
  {
    type: "highlight" as const,
    text: "competing patient priorities",
  },
  {
    type: "text" as const,
    text: ". You mentioned a strong pull toward roles where that coordination work is the main job, not the side job.",
  },
] as const;

export const SCREENING_END_CALL_SUMMARY_SKILL_TAGS = [
  "Care Coordination",
  "Priority Management",
  "Clinical Decision-Making",
  "Pressure Handling",
  "Patient Advocacy",
] as const;

/** Copy matches Figma node `16317:2525` / `2528` / `2531` (incl. design typo “scross”). */
export const SCREENING_END_CALL_SUMMARY_HOW_WE_USE_LINES = [
  "Match you to roles that value coordination - not just clinical titles.",
  "Strengthen your profile signal scross hiring the more you journal",
  "This entry is private - only shared if you choose to",
] as const;

const END_CALL_SUMMARY_MEDIA = "/video-resume-hub/live-session/active";
const ENTRY_DETAIL_MEDIA = "/video-resume-entry-detail";

export const SCREENING_END_CALL_SUMMARY_ASSETS = {
  videoBackdrop: "/video-resume-hub/live-session/closing/video-cover.jpg",
  recordDot: `${ENTRY_DETAIL_MEDIA}/record-dot.svg`,
  skillTick: `${ENTRY_DETAIL_MEDIA}/skill-tick.svg`,
  nisaStar1: `${END_CALL_SUMMARY_MEDIA}/nisa-star-1.svg`,
  nisaStar2: `${END_CALL_SUMMARY_MEDIA}/nisa-star-2.svg`,
  nisaStar3: `${END_CALL_SUMMARY_MEDIA}/nisa-star-3.svg`,
} as const;
