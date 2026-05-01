import { env } from "@lib/env";
import type { ApiError, ApiResult } from "../../app/types/global";
const BASE = env.NEXT_PUBLIC_API_BASE;
function err(status: number, message: string, details?: unknown): ApiError {
  return { status, message, details };
}
async function request<T>(
  url: string,
  init?: RequestInit,
): Promise<ApiResult<T>> {
  if (!BASE)
    return { ok: false, error: err(503, "Mock mode: no API base set") };
  const res = await fetch(`${BASE}${url}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
    cache: init?.cache ?? "no-store",
  });
  if (!res.ok) {
    let msg = res.statusText;
    try {
      const j = await res.json();
      msg = j?.message ?? msg;
    } catch {}
    return { ok: false, error: err(res.status, msg) };
  }
  try {
    return { ok: true, data: (await res.json()) as T };
  } catch (e) {
    return { ok: false, error: err(500, "Invalid JSON response", e) };
  }
}
export const http = {
  get: <T>(u: string) => request<T>(u, { method: "GET" }),
  post: <T>(u: string, b?: unknown) =>
    request<T>(u, { method: "POST", body: b ? JSON.stringify(b) : undefined }),
  delete: <T>(u: string) => request<T>(u, { method: "DELETE" }),
};
