import {
  JOURNALING_AI_QUESTION_REVEAL_DELAY_MS,
  JOURNALING_AUDIO_PHASE_ADVANCE_MS,
  JOURNALING_USER_FOLLOWUP_REVEAL_DELAY_MS,
  JOURNALING_USER_TRANSCRIPT_REVEAL_DELAY_MS,
} from "./journaling-audio-session.constants";
import { VIDEO_RESUME_HUB_USER_PREVIEW_IMAGE_URL } from "./video-resume-hub-user-preview.constants";

export enum ScreeningLiveSessionPhase {
  ActiveTranscript = 1,
  AiThinking = 2,
  Closing = 3,
}

export const SCREENING_LIVE_SESSION_DEMO = {
  PHASE_1_TO_2_MS: 14_000,
  PHASE_2_TO_3_MS: 12_000,
} as const;

export const SCREENING_LIVE_TRANSCRIPT_TIMING = {
  ACTIVE_AI_OPENING_AT_MS:
    JOURNALING_AUDIO_PHASE_ADVANCE_MS + JOURNALING_AI_QUESTION_REVEAL_DELAY_MS,
  ACTIVE_USER_PRIMARY_AT_MS:
    JOURNALING_AUDIO_PHASE_ADVANCE_MS +
    JOURNALING_AI_QUESTION_REVEAL_DELAY_MS +
    JOURNALING_USER_TRANSCRIPT_REVEAL_DELAY_MS,
  ACTIVE_USER_FOLLOWUP_AT_MS:
    JOURNALING_AUDIO_PHASE_ADVANCE_MS +
    JOURNALING_AI_QUESTION_REVEAL_DELAY_MS +
    JOURNALING_USER_TRANSCRIPT_REVEAL_DELAY_MS +
    JOURNALING_USER_FOLLOWUP_REVEAL_DELAY_MS,
} as const;

export const SCREENING_LIVE_CLOSING_TRANSCRIPT_TIMING = {
  AI_FOLLOW_UP_AT_MS: 600,
  USER_SHORT_AT_MS: 600 + 1_400,
  AI_CLOSING_AT_MS: 600 + 1_400 + 1_800,
} as const;

export const SCREENING_LIVE_THINKING_BUBBLE_AT_MS =
  JOURNALING_USER_TRANSCRIPT_REVEAL_DELAY_MS;

export const SCREENING_LIVE_SESSION_HERO_IMAGE_URL =
  VIDEO_RESUME_HUB_USER_PREVIEW_IMAGE_URL;

export const SCREENING_LIVE_SESSION_UI = {
  DIALOG_LABEL: "Live screening session",
  NISA_AI: "Nisa AI",
  END_CALL: "End call",
  RECORDING_STATUS_TEMPLATE: "Screening   |   {elapsed} / {max}",
  TIME_WARNING: "1 min and  30 secs left",
  TOPIC_STRIP_TITLE: "Healthcare Program Manager",
} as const;

const LIVE_SESSION_MEDIA = "/video-resume-hub/live-session";

export const SCREENING_LIVE_SESSION_PHASE_ASSETS: Record<
  ScreeningLiveSessionPhase,
  {
    videoCover: string;
    recordDot: string;
    nisaStar1: string;
    nisaStar2: string;
    nisaStar3: string;
    endCallIcon: string;
  }
> = {
  [ScreeningLiveSessionPhase.ActiveTranscript]: {
    videoCover: `${LIVE_SESSION_MEDIA}/active/video-cover.jpg`,
    recordDot: `${LIVE_SESSION_MEDIA}/active/record-dot.svg`,
    nisaStar1: `${LIVE_SESSION_MEDIA}/active/nisa-star-1.svg`,
    nisaStar2: `${LIVE_SESSION_MEDIA}/active/nisa-star-2.svg`,
    nisaStar3: `${LIVE_SESSION_MEDIA}/active/nisa-star-3.svg`,
    endCallIcon: `${LIVE_SESSION_MEDIA}/active/end-call.svg`,
  },
  [ScreeningLiveSessionPhase.AiThinking]: {
    videoCover: `${LIVE_SESSION_MEDIA}/thinking/video-cover.jpg`,
    recordDot: `${LIVE_SESSION_MEDIA}/thinking/record-dot.svg`,
    nisaStar1: `${LIVE_SESSION_MEDIA}/thinking/nisa-star-1.svg`,
    nisaStar2: `${LIVE_SESSION_MEDIA}/thinking/nisa-star-2.svg`,
    nisaStar3: `${LIVE_SESSION_MEDIA}/thinking/nisa-star-3.svg`,
    endCallIcon: `${LIVE_SESSION_MEDIA}/thinking/end-call.svg`,
  },
  [ScreeningLiveSessionPhase.Closing]: {
    videoCover: `${LIVE_SESSION_MEDIA}/closing/video-cover.jpg`,
    recordDot: `${LIVE_SESSION_MEDIA}/closing/record-dot.svg`,
    nisaStar1: `${LIVE_SESSION_MEDIA}/closing/nisa-star-1.svg`,
    nisaStar2: `${LIVE_SESSION_MEDIA}/closing/nisa-star-2.svg`,
    nisaStar3: `${LIVE_SESSION_MEDIA}/closing/nisa-star-3.svg`,
    endCallIcon: `${LIVE_SESSION_MEDIA}/closing/end-call.svg`,
  },
};

export const SCREENING_LIVE_SESSION_LAYOUT = {
  ROOT_PADDING_PX: 40,
  SECTION_GAP_PX: 36,
  VIDEO_COL_WIDTH_PX: 720,
  VIDEO_HEIGHT_PX: {
    [ScreeningLiveSessionPhase.ActiveTranscript]: 423,
    [ScreeningLiveSessionPhase.AiThinking]: 423,
    [ScreeningLiveSessionPhase.Closing]: 423,
  },
  TOPIC_STRIP_HEIGHT_PX: 49,
  SIDEBAR_WIDTH_PX: 272,
  SIDEBAR_MAX_WIDTH_PX: 324,
  SIDEBAR_HEIGHT_PX: 493,
} as const;

export const SCREENING_LIVE_SESSION_MESSAGES = {
  AI_OPENING_TEMPLATE:
    "{name}, tell me more about this new skill that you\u2019ve acquired.",
  USER_TRANSCRIPT_LONG:
    "I worked with a multidisciplinary team to adapt a care plan for a teenager with cystic fibrosis, making sure their treatments fit around school and social activities without compromising their health. I kept timely, detailed records of their lung function, weight, and adherence, which helped us catch subtle signs of decline early. This allowed us to adjust their plan quickly and keep them active in school and with friends.",
  USER_FOLLOW_UP:
    "The experience reinforced for me how accurate documentation isn\u2019t just paperwork \u2014 it\u2019s a tool that directly impacts patient outcomes, and it\u2019s something I consistently bring to my practice.",
  USER_TRANSCRIPT_MID:
    "I worked with a multidisciplinary team to adapt a care plan for a teenager with cystic fibrosis, making sure their treatments fit around school and social activities without compromising their health. I kept timely, detailed records of their lung function, weight, and adherence, which helped us catch subtle signs of decline early. This allowed us to adjust their plan quickly.",
  AI_THINKING: "Thinking...",
  AI_FOLLOW_UP_QUESTION: "How will you use this skill in your future roles?",
  USER_TRANSCRIPT_SHORT:
    "I worked with a multidisciplinary team to adapt a care plan for a teenager with cystic fibrosis, making sure their treatments fit around school and social activities without compromising their health.",
  AI_CLOSING:
    "Thank you so much. Your progress will be saved, and you can redo whenever you\u2019re ready.",
} as const;

export function buildScreeningLiveAiOpening(firstName: string): string {
  const name = firstName.trim() || "there";
  return SCREENING_LIVE_SESSION_MESSAGES.AI_OPENING_TEMPLATE.replace(
    "{name}",
    name,
  );
}
