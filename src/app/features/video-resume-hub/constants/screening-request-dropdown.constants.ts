const BASE = "/video-resume-hub/screening-request-dropdown";

export const SCREENING_REQUEST_DROPDOWN_ASSETS = {
  orgLogo: `${BASE}/org-logo.png`,
  location: `${BASE}/location.svg`,
} as const;

export const SCREENING_REQUEST_DROPDOWN_UI = {
  TAG_DURATION: "10 mins",
  TAG_QUESTIONS: "10 questions",
  LOCATION: "Stanford Health, Palo Alto, CA",
  DESCRIPTION:
    "Stanford Health came across your profile and thinks you\u2019d be a strong fit but they\u2019d like to hear from you about some experiences?",
  START: "Start Screening",
  DECLINE: "Decline",
} as const;

export type ScreeningRequestDropdownRow = {
  id: string;
  roleTitle: string;
  titleAsButton?: boolean;
};

export const SCREENING_REQUEST_DROPDOWN_ROWS: readonly ScreeningRequestDropdownRow[] =
  [
    { id: "req-1", roleTitle: "Care Coordinator" },
    {
      id: "req-2",
      roleTitle: "Healthcare Program Manager - Maternal & Child Health",
      titleAsButton: true,
    },
  ] as const;
