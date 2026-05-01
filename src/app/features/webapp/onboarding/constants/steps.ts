export const ONBOARDING_TOTAL_PROGRESS_SEGMENTS = 6 as const;

export const ONBOARDING_STEP_ABOUT_YOU = {
  stepNumber: 1,
  totalProgressSegments: ONBOARDING_TOTAL_PROGRESS_SEGMENTS,
  label: "About you",
} as const;

export const ONBOARDING_STEP_DIRECTION = {
  stepNumber: 2,
  totalProgressSegments: ONBOARDING_TOTAL_PROGRESS_SEGMENTS,
  label: "Direction",
} as const;

export const ONBOARDING_STEP_WHERE_YOU_AT = {
  stepNumber: 3,
  totalProgressSegments: ONBOARDING_TOTAL_PROGRESS_SEGMENTS,
  label: "Where you’re at",
} as const;

export const ONBOARDING_STEP_DRIVING_CHANGE = {
  stepNumber: 4,
  totalProgressSegments: ONBOARDING_TOTAL_PROGRESS_SEGMENTS,
  label: "What’s driving this",
} as const;

export const ONBOARDING_STEP_FOCUS_YOUR_WANTS = {
  stepNumber: 5,
  totalProgressSegments: ONBOARDING_TOTAL_PROGRESS_SEGMENTS,
  label: "Focus on your wants",
} as const;

export const ONBOARDING_STEP_VIDEO_RESUME = {
  stepNumber: 6,
  totalProgressSegments: ONBOARDING_TOTAL_PROGRESS_SEGMENTS,
  label: "Focus on video resume",
} as const;

export function stepLabelText(
  step: number,
  total: number,
  name: string,
): string {
  return `Step ${step} of ${total} — ${name}`;
}
