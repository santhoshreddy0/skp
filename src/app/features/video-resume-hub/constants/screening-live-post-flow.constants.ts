export const SCREENING_LIVE_POST_FLOW_DEMO = {
  LIVE_CLOSING_TO_NO_RESPONSE_MS: 5_000,
  NO_RESPONSE_TO_PAUSED_MS: 12_000,
} as const;

export const SCREENING_LIVE_POST_FLOW_UI = {
  NO_RESPONSE_DIALOG_LABEL: "Screening session — awaiting response",
  PAUSED_RESUME_DIALOG_LABEL: "Screening session paused",
  RESUME_CTA: "Resume",
  ON_HOLD_VIDEO_MESSAGE: "Nisa AI is on hold, click resume to continue.",
} as const;

export const SCREENING_LIVE_POST_FLOW_MESSAGES = {
  AI_NUDGE_STILL_THERE: "Are you still with me?",
} as const;

const LIVE_SESSION_ACTIVE_MEDIA = "/video-resume-hub/live-session/active";

export const SCREENING_LIVE_POST_FLOW_NO_RESPONSE_ASSETS = {
  recordDot: `${LIVE_SESSION_ACTIVE_MEDIA}/record-dot.svg`,
  nisaStar1: `${LIVE_SESSION_ACTIVE_MEDIA}/nisa-star-1.svg`,
  nisaStar2: `${LIVE_SESSION_ACTIVE_MEDIA}/nisa-star-2.svg`,
  nisaStar3: `${LIVE_SESSION_ACTIVE_MEDIA}/nisa-star-3.svg`,
  endCallIcon: `${LIVE_SESSION_ACTIVE_MEDIA}/end-call.svg`,
} as const;

export const SCREENING_LIVE_POST_FLOW_RESUME_PLAY_ICON_URL =
  "/video-resume-entry-detail/play-icon.svg" as const;
