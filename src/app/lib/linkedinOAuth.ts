export type LinkedInFlow = "signup" | "login";
export type LinkedInSource = "page" | "modal";

type LinkedInStatePayload = {
  nonce: string;
  flow: LinkedInFlow;
  source: LinkedInSource;
};

function randomNonce(): string {
  return Math.random().toString(36).slice(2, 14);
}

export function buildLinkedInOAuthState(
  flow: LinkedInFlow,
  source: LinkedInSource,
): string {
  const nonce = randomNonce();
  const payload: LinkedInStatePayload = { nonce, flow, source };
  return `${nonce}.${encodeURIComponent(JSON.stringify(payload))}`;
}

export function parseLinkedInOAuthState(state: string | null): {
  nonce?: string;
  flow?: LinkedInFlow;
  source?: LinkedInSource;
} {
  if (!state || typeof state !== "string") return {};
  const dot = state.indexOf(".");
  if (dot <= 0 || dot >= state.length - 1) return {};
  const nonce = state.slice(0, dot);
  const encoded = state.slice(dot + 1);
  try {
    const raw = decodeURIComponent(encoded);
    const parsed = JSON.parse(raw) as Partial<LinkedInStatePayload>;
    const flow = parsed.flow;
    const source = parsed.source;
    if (
      parsed.nonce === nonce &&
      (flow === "signup" || flow === "login") &&
      (source === "page" || source === "modal")
    ) {
      return { nonce, flow, source };
    }
  } catch {
    return {};
  }
  return {};
}
