import { SCREENING_MODE_SESSION_PREVIEW_DEFAULT_TOPIC_TAGS } from "./screening-mode-session-preview.constants";
import type { ScreeningModePreflightPayload } from "../types/screening-hub.types";

export const SCREENING_HUB_UI = {
  DIALOG_LABEL: "Screening mode setup",
  CLOSE_ARIA: "Close screening setup",
  RECORD_VIDEO_CTA: "Record Video",
} as const;

export const SCREENING_HUB_MESSAGES = {
  PREFLIGHT_LOAD_FAILED:
    "Could not refresh screening details. Showing saved copy.",
  DEVICE_MENU_PLACEHOLDER: "Device picker will open when the backend is ready.",
  DEVICE_ACTION_PLACEHOLDER:
    "Device test actions will use hardware APIs once the backend is ready.",
} as const;

export const SCREENING_HUB_DEFAULT_PREFLIGHT: ScreeningModePreflightPayload = {
  roleTitle: "Healthcare Program Manager - Maternal & Child Health",
  durationBadgeLabel: "10 mins",
  questionCountBadgeLabel: "10 questions",
  topicLede:
    "Today\u2019s topic: your experience as a Healthcare Program Manager\u2014use this as a starting point and share what feels most relevant.",
  instructions: [
    {
      id: "no-wrong-answers",
      icon: "pulse",
      title: "No right or wrong answers",
      description: "Rambling, thinking out loud, all of it is welcome",
    },
    {
      id: "time-limit",
      icon: "timer",
      title: "60 seconds to finish before time runs out",
      description: "You\u2019ll be prompted as the session is about to end",
    },
    {
      id: "redo-session",
      icon: "repeat",
      title: "No redo per questions",
      description: "You get only 3 tries to redo the session not per question",
    },
    {
      id: "auto-redact",
      icon: "shield",
      title: "Sensitive info is auto-redacted",
      description:
        "Patient details are removed before storage; avoid sharing sensitive information",
    },
    {
      id: "data-control",
      icon: "user",
      title: "Your data is in your control",
      description:
        "You can delete any entry at any time, nothing stays without your permission",
    },
  ],
  devices: [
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
  ],
  sessionPreviewHeroImageUrl: null,
  sessionPreviewTopicTags: SCREENING_MODE_SESSION_PREVIEW_DEFAULT_TOPIC_TAGS,
} as const;
