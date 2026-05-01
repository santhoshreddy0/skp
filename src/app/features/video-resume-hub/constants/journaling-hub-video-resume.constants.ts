import type {
  HubJournalDevicePreflightRow,
  HubJournalInfoTip,
} from "../types/journaling-hub-video-resume.types";

export const JOURNALING_HUB_VIDEO_RESUME_DEFAULT_FRAME_IMAGE_URL =
  "/video-resume-hub/landing/thumb-large.jpg" as const;

export const JOURNALING_HUB_VIDEO_RESUME_LAYOUT = {
  MODAL_PADDING_PX: 40,
  SECTION_STACK_GAP_PX: 43,
  HEADER_BLOCK_MAX_WIDTH_PX: 840,
  HEADER_TITLE_BADGE_GAP_PX: 15,
  HEADER_TITLE_SUB_GAP_PX: 10,
  MAIN_ROW_HEIGHT_PX: 374,
  VIDEO_FRAME_WIDTH_PX: 580,
  INFO_COLUMN_WIDTH_PX: 374,
  INFO_ROW_GAP_PX: 20,
  INFO_ICON_TEXT_GAP_PX: 20,
  INFO_TITLE_BODY_GAP_PX: 4,
  DEVICE_STRIP_MAX_WIDTH_PX: 568,
  DEVICE_COLUMNS_GAP_PX: 25,
  DEVICE_STACK_GAP_PX: 4,
  CTA_GAP_PX: 16,
  CTA_BUTTON_WIDTH_PX: 180,
  CTA_BUTTON_HEIGHT_PX: 44,
  CTA_BUTTON_INNER_GAP_PX: 8,
  CLOSE_CONTROL_PX: 29,
} as const;

export const JOURNALING_HUB_VIDEO_RESUME_UI = {
  DIALOG_LABEL: "Journaling video resume setup",
  TITLE: "Journaling",
  DURATION_BADGE: "10 mins",
  TOPIC_LEDE:
    "Today\u2019s topics - a day in your life as a Care Coordinator. Use this as a starting point, don\u2019t stress and go wherever feels right.",
  RECORD_AUDIO_CTA: "Record Audio",
  RECORD_VIDEO_CTA: "Record Video",
  CLOSE_ARIA: "Close journaling video resume",
  MESSAGES: {
    VIDEO_BACKEND_PENDING:
      "Video journaling is almost ready — session reserved locally until the API is connected.",
    DEVICE_ACTION_PLACEHOLDER:
      "Device actions will use hardware APIs once the backend is ready.",
    VIDEO_SESSION_RESERVE_ERROR:
      "Could not reserve a video session. Try again shortly.",
  },
} as const;

export const JOURNALING_HUB_VIDEO_RESUME_INFO_TIPS: readonly HubJournalInfoTip[] =
  [
    {
      id: "no-wrong-answers",
      title: "No right or wrong answers",
      description: "Rambling, thinking out loud, all of it is welcome",
    },
    {
      id: "pause-restart",
      title: "You can pause or start over",
      description: "Nothing is locked until you hit save",
    },
    {
      id: "auto-redact",
      title: "Sensitive info is auto-redacted",
      description:
        "Patient details are removed before storage; avoid sharing sensitive information",
    },
    {
      id: "private",
      title: "Only you can see this",
      description:
        "Journaling entries are private, never shared without your say",
    },
    {
      id: "own-time",
      title: "Interview on your own time",
      description: "Share whenever feels right to you",
    },
  ] as const;

export const JOURNALING_HUB_VIDEO_RESUME_DEVICE_PREFLIGHT: readonly HubJournalDevicePreflightRow[] =
  [
    {
      id: "mic",
      statusLabel: "No device selected",
      actionLabel: "Test your mic",
    },
    {
      id: "speaker",
      statusLabel: "MacBook Pro Speakers",
      actionLabel: "Play test sound",
    },
    {
      id: "camera",
      statusLabel: "FaceTime HD Camera",
      actionLabel: "Restart device",
    },
  ] as const;
