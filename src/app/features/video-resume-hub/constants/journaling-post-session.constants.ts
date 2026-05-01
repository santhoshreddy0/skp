export const JOURNALING_POST_SESSION_UI = {
  DIALOG_LABEL: "Journaling session summary",
  TITLE: "Here’s what Nima picked up",
  RE_RECORD_CTA: "Re-record",
  BACK_TO_ENTRIES_CTA: "Back to entries",
} as const;

export const JOURNALING_POST_SESSION_DEMO_DURATION_LABEL =
  "8 min 30 sec" as const;

export const JOURNALING_POST_SESSION_DEMO_DATE_LABEL = "MM/DD/YY" as const;

export const JOURNALING_POST_SESSION_SECTIONS = {
  WHAT_COVERED: "WHAT YOU COVERED",
  SKILLS: "SKILLS EXTRACTED",
  HOW_USED: "HOW WE’LL USE THIS",
} as const;

export const JOURNALING_POST_SESSION_SUMMARY_PARTS = [
  {
    type: "text" as const,
    text: "You walked through the coordination layer of your clinical day, managing ",
  },
  { type: "highlight" as const, text: "care plans across multiple teams" },
  { type: "text" as const, text: ", handling " },
  {
    type: "highlight" as const,
    text: "time-sensitive communication under pressure",
  },
  { type: "text" as const, text: ", and navigating " },
  { type: "highlight" as const, text: "competing patient priorities" },
  {
    type: "text" as const,
    text: ". You mentioned a strong pull toward roles where that coordination work is the main job, not the side job.",
  },
] as const;

export const JOURNALING_POST_SESSION_SKILL_TAGS = [
  "Care Coordination",
  "Priority Management",
  "Clinical Decision-Making",
  "Pressure Handling",
  "Patient Advocacy",
] as const;

export const JOURNALING_POST_SESSION_HOW_WE_USE_LINES = [
  "Match you to roles that value coordination - not just clinical titles.",
  "Strengthen your profile signal across hiring the more you journal",
  "This entry is private - only shared if you choose to",
] as const;
