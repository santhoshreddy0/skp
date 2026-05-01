/**
 * ARCHIVED — not imported anywhere. Preserved for reference only.
 *
 * Removed from the active `videoResume.ts` on 2026-04-19 as part of the
 * video-resume production hardening. Covers the old contract against the
 * pre-hardening backend:
 *   - createSession accepted {mode: "text"|"audio"|"video", user_id, role_id,
 *     candidate_name} and returned {session_id, ws: {url, ticket, expires_at},
 *     policy: 7 fields, voice_agent: {enabled, ...}}.
 *   - WebSocket URL was pre-built by the backend; frontend helpers checked
 *     expiry timestamps.
 *   - Legacy WS protocol carried question/silence/summary events for the
 *     Deepgram-scripted interview path.
 */

type InputMode = "text" | "audio" | "video";

interface WebSocketInfo {
  url: string;
  ticket: string;
  expires_at: string;
}

interface CreateSessionRequest {
  mode: InputMode;
  user_id: string;
  role_id: string;
  candidate_name?: string;
}

interface SessionPolicy {
  answer_time_limit_seconds: number;
  total_session_limit_seconds: number;
  number_of_questions: number;
  silence_detection_enabled: boolean;
  silence_threshold_seconds: number;
  silence_countdown_seconds: number;
  pause_enabled: boolean;
}

export interface VoiceAgentConfig {
  enabled: boolean;
  session_limit_seconds: number | null;
  wrapup_warning_seconds: number | null;
}

interface CreateSessionResponse {
  session_id: string;
  ws: WebSocketInfo;
  policy: SessionPolicy;
  voice_agent?: VoiceAgentConfig | null;
}

export type WSMessageType =
  | "question.present"
  | "question.complete"
  | "transcript.live"
  | "session.ready"
  | "session.timeout"
  | "session.closing"
  | "silence.detected"
  | "silence.cancelled"
  | "voice_agent.ready"
  | "voice_agent.transcript"
  | "voice_agent.end"
  | "error";

export interface WSMessage {
  type: WSMessageType;
  turn_id?: string;
  question_number?: number;
  total_questions?: number;
  payload?: {
    text?: string;
    message?: string;
    error?: string;
    summary?: string;
    chunk?: string;
    accumulated?: string;
    question_id?: string;
    is_final?: boolean;
    reason?: string;
    transcript?: string;
    countdown_seconds?: number;
    time_limit_seconds?: number;
    extracted_skills?: Record<string, string>;
    role?: string;
    session_id?: string;
    policy?: SessionPolicy;
    code?: string;
  };
}

// Old legacy createSession — identity came from the request body, ticket URL
// was pre-baked by the backend and expiry was checked on the client.
export const legacyCreateSession = async (
  _mode: InputMode,
  _userId: string,
  _roleId: string,
  _candidateName?: string,
): Promise<CreateSessionResponse> => {
  throw new Error(
    "legacyCreateSession: archived — the backend no longer speaks this contract",
  );
};

// Expiry helpers — the new backend does not return expires_at.
export const legacyIsTicketExpiringSoon = (
  expiresAt: string,
  thresholdMs: number = 60000,
): boolean => {
  const expiry = new Date(expiresAt);
  const now = new Date();
  const timeUntilExpiry = expiry.getTime() - now.getTime();
  return timeUntilExpiry > 0 && timeUntilExpiry < thresholdMs;
};

export const legacyGetTimeUntilExpiry = (expiresAt: string): number => {
  const expiry = new Date(expiresAt);
  const now = new Date();
  return expiry.getTime() - now.getTime();
};
