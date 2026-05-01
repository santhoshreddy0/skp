import type { ScreeningPreflightClient } from "@app/features/video-resume-hub/services/screening-hiring-requests.client";
import type { ScreeningModePreflightPayload } from "@app/features/video-resume-hub/types/screening-hub.types";

const LITE_BASE_INSTRUCTIONS: ScreeningModePreflightPayload["instructions"] = [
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
    id: "no-redo",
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
];

const LITE_BASE_DEVICES: ScreeningModePreflightPayload["devices"] = [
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
];

export function createLiteScreeningPreflightClient(
  roleTitle: string,
): ScreeningPreflightClient {
  const payload: ScreeningModePreflightPayload = {
    roleTitle: roleTitle || "Your Video Resume",
    durationBadgeLabel: "10 mins",
    questionCountBadgeLabel: "10 questions",
    topicLede: `Today\u2019s topic: your experience as ${roleTitle || "a healthcare professional"}\u2014use this as a starting point and share what feels most relevant.`,
    instructions: LITE_BASE_INSTRUCTIONS,
    devices: LITE_BASE_DEVICES,
    sessionPreviewHeroImageUrl: null,
    sessionPreviewTopicTags: [],
  };

  return {
    async getScreeningPreflight(): Promise<ScreeningModePreflightPayload> {
      return payload;
    },
  };
}
