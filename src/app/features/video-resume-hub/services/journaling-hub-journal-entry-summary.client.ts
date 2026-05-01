import type { JournalingPostSessionSummaryPart } from "../types/journaling-post-session-summary.types";

/**
 * When the backend is ready, return structured summary for `sessionId`
 */
export type HubJournalEntrySummaryPayload = {
  title?: string;
  whatYouCoveredParts?: readonly JournalingPostSessionSummaryPart[];
  skillTags?: readonly string[];
  howWeUseLines?: readonly string[];
};

export type FetchHubJournalEntrySummaryInput = {
  sessionId: string;
};

export interface JournalingHubJournalEntrySummaryClient {
  fetchSummary(
    input: FetchHubJournalEntrySummaryInput,
  ): Promise<HubJournalEntrySummaryPayload | null>;
}

export function createStubJournalingHubJournalEntrySummaryClient(options?: {
  delayMs?: number;
}): JournalingHubJournalEntrySummaryClient {
  const delayMs = options?.delayMs ?? 0;
  return {
    async fetchSummary() {
      if (delayMs > 0) {
        await new Promise((r) => setTimeout(r, delayMs));
      }
      return null;
    },
  };
}

export const defaultJournalingHubJournalEntrySummaryClient: JournalingHubJournalEntrySummaryClient =
  createStubJournalingHubJournalEntrySummaryClient();
