import type { ApiResult } from "../../../app/types/global";
import type { LoginPayload } from "../types";
export async function login(
  params: LoginPayload,
): Promise<ApiResult<{ token: string }>> {
  // Mock implementation - in real app, would use params
  return { ok: true, data: { token: "mock-token" } };
}
