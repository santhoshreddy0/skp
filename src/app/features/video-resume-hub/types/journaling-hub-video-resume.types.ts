export enum HubJournalRecordingIntent {
  Audio = "audio",
  Video = "video",
}

export type HubJournalInfoTip = {
  readonly id: string;
  readonly title: string;
  readonly description: string;
};

export type HubJournalDevicePreflightRow = {
  readonly id: string;
  readonly statusLabel: string;
  readonly actionLabel: string;
};
