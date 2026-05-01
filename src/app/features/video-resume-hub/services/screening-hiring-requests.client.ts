import { SCREENING_HUB_DEFAULT_PREFLIGHT } from "../constants/screening-hub.constants";
import type { ScreeningModePreflightPayload } from "../types/screening-hub.types";
import { mergeScreeningPreflightPayload } from "../utils/merge-screening-preflight-payload";

export interface ScreeningPreflightClient {
  getScreeningPreflight(): Promise<ScreeningModePreflightPayload>;
}

export function createStubScreeningPreflightClient(options?: {
  delayMs?: number;
}): ScreeningPreflightClient {
  const delayMs = options?.delayMs ?? 0;
  return {
    async getScreeningPreflight() {
      if (delayMs > 0) {
        await new Promise((r) => setTimeout(r, delayMs));
      }
      return mergeScreeningPreflightPayload(SCREENING_HUB_DEFAULT_PREFLIGHT);
    },
  };
}

export const defaultScreeningPreflightClient: ScreeningPreflightClient =
  createStubScreeningPreflightClient();

/** @deprecated Use `ScreeningPreflightClient` — kept name for incremental refactors. */
export type ScreeningHiringRequestsClient = ScreeningPreflightClient;

/** @deprecated Use `defaultScreeningPreflightClient`. */
export const defaultScreeningHiringRequestsClient =
  defaultScreeningPreflightClient;
