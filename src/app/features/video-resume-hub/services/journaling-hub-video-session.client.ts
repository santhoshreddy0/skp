export type HubVideoSessionJoinInput = {
  sessionId: string;
};

export interface JournalingHubVideoSessionClient {
  joinSession(input: HubVideoSessionJoinInput): Promise<void>;
  leaveSession(): Promise<void>;
}

export function createStubJournalingHubVideoSessionClient(options?: {
  delayMs?: number;
}): JournalingHubVideoSessionClient {
  const delayMs = options?.delayMs ?? 0;
  return {
    async joinSession() {
      if (delayMs > 0) {
        await new Promise((r) => setTimeout(r, delayMs));
      }
    },
    async leaveSession() {
      if (delayMs > 0) {
        await new Promise((r) => setTimeout(r, delayMs));
      }
    },
  };
}

export const defaultJournalingHubVideoSessionClient: JournalingHubVideoSessionClient =
  createStubJournalingHubVideoSessionClient();
