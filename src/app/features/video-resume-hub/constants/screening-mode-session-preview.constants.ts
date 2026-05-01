import type { ScreeningSessionTopicTag } from "../types/screening-hub.types";

export const SCREENING_MODE_SESSION_PREVIEW_ASSETS = {
  VIDEO_TRANSCRIPT_COVER: "/video-resume-hub/landing/thumb-large.jpg",
  STATS_SEPARATOR_ICON: "/video-resume-entry-detail/record-dot.svg",
} as const;

export const SCREENING_MODE_SESSION_PREVIEW_DEFAULT_HERO_URL =
  "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1600&q=80" as const;

export const SCREENING_MODE_SESSION_PREVIEW_COLORS = {
  TEXT_PRIMARY: "#001a32",
  TEXT_TERTIARY: "#6e6e6e",
  ACTION_PRIMARY: "#001a32",
  ACTION_LABEL: "#ffffff",
  CHIP_MINT_BG: "#dcfce7",
  CHIP_MINT_TEXT: "#166534",
  CHIP_PEACH_BG: "#f7dfd5",
  CHIP_PEACH_TEXT: "#7a2400",
  CHIP_AMBER_BG: "#fef9c3",
  CHIP_AMBER_TEXT: "#735900",
  CHIP_ROSE_BG: "#fbdfed",
  CHIP_ROSE_TEXT: "#940048",
} as const;

export const SCREENING_MODE_SESSION_PREVIEW_LAYOUT = {
  ROOT_PADDING_PX: 40,
  SECTION_GAP_PX: 36,
  HERO_HEIGHT_PX: 495,
  VIDEO_FRAME_MAX_WIDTH_PX: 1012,
  VIDEO_INNER_PADDING_PX: 14,
  VIDEO_CORNER_RADIUS_PX: 15,
  CARD_MAX_WIDTH_PX: 900,
  CARD_MIN_HEIGHT_PX: 420,
  CARD_PADDING_PX: 25,
  CARD_CORNER_RADIUS_PX: 12,
  CARD_MAJOR_GAP_PX: 30,
  HEADER_STACK_GAP_PX: 5,
  TOPICS_KIT_PADDING_X_PX: 24,
  TOPICS_KIT_PADDING_Y_PX: 16,
  TOPICS_KIT_RADIUS_PX: 8,
  TOPICS_KIT_MAX_WIDTH_PX: 586,
  TOPICS_WRAP_GAP_PX: 8,
  CHIP_HEIGHT_PX: 24,
  CHIP_PADDING_X_PX: 12,
  CHIP_PADDING_Y_PX: 4,
  CHIP_RADIUS_PX: 8,
  STATS_ICON_PX: 5,
  CTA_WIDTH_PX: 180,
  CTA_HEIGHT_PX: 44,
} as const;

export const SCREENING_MODE_SESSION_PREVIEW_UI = {
  DIALOG_LABEL: "Screening mode",
  CLOSE_ARIA: "Close screening mode",
  TOPICS_SECTION_LABEL: "TOPICS YOU'LL COVER",
  START_SESSION_CTA: "Start session",
} as const;

export const SCREENING_MODE_SESSION_PREVIEW_MESSAGES = {
  START_SESSION_PLACEHOLDER:
    "Recording will connect here when the screening media API is ready.",
} as const;

export const SCREENING_MODE_SESSION_PREVIEW_DEFAULT_TOPIC_TAGS: readonly ScreeningSessionTopicTag[] =
  [
    {
      id: "patient-assessment",
      label: "Patient Assessment & Clinical Judgement",
      variant: "mint",
    },
    {
      id: "care-coordination",
      label: "Care Coordination & Communication",
      variant: "peach",
    },
    {
      id: "prioritization",
      label: "Prioritization",
      variant: "amber",
    },
    {
      id: "patient-education",
      label: "Patient & Family Education",
      variant: "rose",
    },
  ] as const;
