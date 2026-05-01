export const SCREENING_DECLINE_THANK_YOU_UI = {
  TITLE: "Thank you for letting them know!",
  BODY_PREFIX: "We\u2019ve shared your decision with ",
  BODY_SUFFIX: ".",
} as const;

export const SCREENING_DECLINE_POPUP_UI = {
  TITLE: "Let them know why",
  BODY_AFTER_EMPLOYER:
    " will be notified of your decision and any reason you choose to share. Sharing a reason can help give them more context.",
  WHY_LABEL: "Why are you declining?",
  ANYTHING_ELSE_LABEL: "Anything else?",
  NOTE_PLACEHOLDER: "You can share more if you\u2019d like.",
  CONFIRM: "Confirm Decline",
  EMPLOYER_DEFAULT: "Stanford Health Care",
} as const;

export type ScreeningDeclineReasonId =
  | "not-right-fit"
  | "not-interested"
  | "location-far"
  | "pay"
  | "role-details"
  | "something-else";

export const SCREENING_DECLINE_REASON_OPTIONS: ReadonlyArray<{
  id: ScreeningDeclineReasonId;
  label: string;
}> = [
  { id: "not-right-fit", label: "Not the right fit for me" },
  { id: "not-interested", label: "Not interested" },
  { id: "location-far", label: "Location is too far" },
  { id: "pay", label: "Pay doesn't work for me" },
  { id: "role-details", label: "Role details don't align" },
  { id: "something-else", label: "Something else" },
] as const;
