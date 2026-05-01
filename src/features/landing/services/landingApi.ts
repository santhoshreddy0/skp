import type { ApiResult } from "../../../app/types/global";
import type { LandingData } from "../types";
import { http } from "@services/http/client";
import { endpoints } from "@services/endpoints";
import { isMock } from "@lib/env";
export async function getLanding(): Promise<ApiResult<LandingData>> {
  if (isMock)
    return {
      ok: true,
      data: { hero: "Talentix — Land faster with great campaigns" },
    };
  return http.get<LandingData>(endpoints.landing());
}
