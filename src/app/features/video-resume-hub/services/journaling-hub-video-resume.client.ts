import { HubJournalRecordingIntent } from "../types/journaling-hub-video-resume.types";

export type StartHubJournalSessionInput = {
  intent: HubJournalRecordingIntent;
};

export type StartHubJournalSessionResult = {
  sessionId: string;
};

export interface JournalingHubVideoResumeClient {
  startSession(
    input: StartHubJournalSessionInput,
  ): Promise<StartHubJournalSessionResult>;
}

export function createStubJournalingHubVideoResumeClient(options?: {
  delayMs?: number;
}): JournalingHubVideoResumeClient {
  const delayMs = options?.delayMs ?? 0;
  return {
    async startSession(input: StartHubJournalSessionInput) {
      if (delayMs > 0) {
        await new Promise((r) => setTimeout(r, delayMs));
      }
      return {
        sessionId: `hub-journal-${input.intent}-${Date.now()}`,
      };
    },
  };
}

export const defaultJournalingHubVideoResumeClient: JournalingHubVideoResumeClient =
  createStubJournalingHubVideoResumeClient();
