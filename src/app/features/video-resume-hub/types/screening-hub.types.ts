export type ScreeningInstructionIconKind =
  | "pulse"
  | "timer"
  | "repeat"
  | "shield"
  | "user";

export type ScreeningInstructionTip = {
  id: string;
  icon: ScreeningInstructionIconKind;
  title: string;
  description: string;
};

export type ScreeningDevicePreflightRow = {
  id: "mic" | "speaker" | "camera";
  statusLabel: string;
  actionLabel: string;
};

export type ScreeningTopicChipVariant = "mint" | "peach" | "amber" | "rose";

export type ScreeningSessionTopicTag = {
  id: string;
  label: string;
  variant: ScreeningTopicChipVariant;
};

export type ScreeningModePreflightPayload = {
  roleTitle: string;
  durationBadgeLabel: string;
  questionCountBadgeLabel: string;
  topicLede: string;
  instructions: readonly ScreeningInstructionTip[];
  devices: readonly ScreeningDevicePreflightRow[];
  sessionPreviewHeroImageUrl: string | null;
  sessionPreviewTopicTags: readonly ScreeningSessionTopicTag[];
};
