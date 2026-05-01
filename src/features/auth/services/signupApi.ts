import type { ApiResult } from "../../../app/types/global";
import type { SignupPayload } from "../types";
export async function signup(
  params: SignupPayload,
): Promise<ApiResult<{ userId: string }>> {
  // Mock implementation - in real app, would use params
  return { ok: true, data: { userId: "mock-user" } };
}
