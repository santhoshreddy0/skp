import { useCallback, useRef } from "react";

import {
  videoResumeAPI,
  type WSMessage,
} from "@app/lib/api/endpoints/videoResume";
import { useVoiceSession } from "@app/lib/hooks/useVoiceSession";
import { ONBOARDING_WORKSPACE_SESSION_STORAGE_KEY } from "@app/lib/api/endpoints/talentIntake";

/** Read the active HTX workspace session id from sessionStorage.
 *
 * Threaded into POST /video-resume/sessions so video_resume_controller
 * can link the VR session row to the active talent_onboarding row
 * (see backend-api/app/controllers/video_resume.py:656 →
 * talent_intake_crud.link_video_resume_to_latest_onboarding).
 *
 * Returns null when the workspace hasn't been minted yet (e.g.
 * pre-auth, or htx-services unavailable at login). The backend treats
 * an absent workspace_session_id as "no linkage" and still creates
 * the VR session, so this is a soft enrichment.
 */
function readWorkspaceSessionId(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return (
      sessionStorage
        .getItem(ONBOARDING_WORKSPACE_SESSION_STORAGE_KEY)
        ?.trim() || null
    );
  } catch {
    return null;
  }
}

export const WS_CONNECT_TIMEOUT_MS = 20_000;
export const WS_TICKET_INVALID_CLOSE_CODE = 1008;

export type VideoResumeBridgeEvent =
  | Readonly<{
      type: "voice_agent.ready";
      sessionLimitSeconds: number;
      wrapupWarningSeconds: number;
    }>
  | Readonly<{
      type: "voice_agent.transcript";
      role?: string;
      text: string;
      isFinal: boolean;
    }>
  | Readonly<{
      type: "transcript.live";
      accumulated: string;
      isFinal: boolean;
    }>
  | Readonly<{ type: "error"; message: string }>
  | Readonly<{ type: "voice_agent.end" }>;

function dispatchWsJson(
  raw: string,
  emit: (e: VideoResumeBridgeEvent) => void,
): void {
  let msg: WSMessage;
  try {
    msg = JSON.parse(raw) as WSMessage;
  } catch {
    return;
  }

  switch (msg.type) {
    case "voice_agent.ready": {
      const lim = msg.payload?.session_limit_seconds;
      const w = msg.payload?.wrapup_warning_seconds;
      if (typeof lim === "number" && typeof w === "number") {
        emit({
          type: "voice_agent.ready",
          sessionLimitSeconds: lim,
          wrapupWarningSeconds: w,
        });
      }
      break;
    }
    case "voice_agent.transcript": {
      const text = (msg.payload?.text ?? "").trim();
      if (!text) break;
      emit({
        type: "voice_agent.transcript",
        role: msg.payload?.role,
        text,
        isFinal: Boolean(msg.payload?.is_final),
      });
      break;
    }
    case "transcript.live": {
      const acc = (msg.payload?.accumulated ?? msg.payload?.chunk ?? "").trim();
      const isFinal = Boolean(msg.payload?.is_final);
      if (!acc && !isFinal) break;
      emit({
        type: "transcript.live",
        accumulated: acc,
        isFinal,
      });
      break;
    }
    case "error": {
      const message =
        msg.payload?.message ?? msg.payload?.error ?? "Voice session error";
      emit({ type: "error", message });
      break;
    }
    case "voice_agent.end": {
      emit({ type: "voice_agent.end" });
      break;
    }
    default:
      break;
  }
}

export type ConnectScreeningParams = Readonly<{
  screeningId: string;
  micStream: MediaStream;
  onBinaryFrame: () => void;
}>;

export type ConnectScreeningResult = Readonly<{
  sessionId: string;
  policy: { session_limit_seconds: number; wrapup_warning_seconds: number };
}>;

export type UseVideoResumeSessionOptions = Readonly<{
  onBridgeEvent: (event: VideoResumeBridgeEvent) => void;
  onTransportError: (message: string) => void;
  onTicketInvalid: () => void;
  shouldSuppressTransportToasts?: () => boolean;
}>;

export function useVideoResumeSession(options: UseVideoResumeSessionOptions) {
  const voiceSession = useVoiceSession();
  const voiceRef = useRef(voiceSession);
  voiceRef.current = voiceSession;

  const wsRef = useRef<WebSocket | null>(null);
  const sessionIdRef = useRef<string | null>(null);
  const optionsRef = useRef(options);
  optionsRef.current = options;

  const sendSessionClose = useCallback(() => {
    try {
      wsRef.current?.send(JSON.stringify({ type: "session.close" }));
    } catch {
      /* noop */
    }
  }, []);

  const closeSocket = useCallback(() => {
    try {
      wsRef.current?.close();
    } catch {
      /* noop */
    }
    wsRef.current = null;
  }, []);

  const connectScreening = useCallback(
    async (params: ConnectScreeningParams): Promise<ConnectScreeningResult> => {
      const created = await videoResumeAPI.createSession(
        "video",
        "screening",
        params.screeningId.trim(),
        readWorkspaceSessionId(),
      );
      sessionIdRef.current = created.session_id;

      const wsUrl = videoResumeAPI.buildVoiceAgentWsUrl(
        created.session_id,
        created.ticket_id,
      );
      const ws = new WebSocket(wsUrl);
      ws.binaryType = "arraybuffer";
      wsRef.current = ws;

      ws.onmessage = (ev: MessageEvent<string | ArrayBuffer>) => {
        if (ev.data instanceof ArrayBuffer) {
          voiceRef.current.handleAudioData(ev.data);
          params.onBinaryFrame();
          return;
        }
        if (typeof ev.data === "string") {
          dispatchWsJson(ev.data, optionsRef.current.onBridgeEvent);
        }
      };

      await new Promise<void>((resolve, reject) => {
        const t = window.setTimeout(() => {
          reject(new Error("WebSocket connection timed out"));
        }, WS_CONNECT_TIMEOUT_MS);
        ws.onopen = () => {
          window.clearTimeout(t);
          resolve();
        };
        ws.onerror = () => {
          window.clearTimeout(t);
          reject(new Error("WebSocket connection failed"));
        };
      });

      ws.onerror = () => {
        if (optionsRef.current.shouldSuppressTransportToasts?.()) return;
        optionsRef.current.onTransportError(
          "Connection error. Please try again.",
        );
      };

      ws.onclose = (ev) => {
        if (optionsRef.current.shouldSuppressTransportToasts?.()) return;
        if (ev.code === WS_TICKET_INVALID_CLOSE_CODE) {
          optionsRef.current.onTicketInvalid();
        }
      };

      voiceRef.current.start(
        {
          sessionLimitSeconds: created.policy.session_limit_seconds,
          wrapupWarningSeconds: created.policy.wrapup_warning_seconds,
        },
        ws,
        params.micStream,
      );

      return {
        sessionId: created.session_id,
        policy: created.policy,
      };
    },
    [],
  );

  const stopVoiceAndSocket = useCallback(
    (opts?: Readonly<{ sendClose?: boolean }>) => {
      const sendClose = opts?.sendClose !== false;
      if (sendClose) sendSessionClose();
      closeSocket();
      voiceRef.current.stop();
    },
    [closeSocket, sendSessionClose],
  );

  const resetSessionId = useCallback(() => {
    sessionIdRef.current = null;
  }, []);

  return {
    voiceSession,
    sessionIdRef,
    wsRef,
    connectScreening,
    stopVoiceAndSocket,
    sendSessionClose,
    closeSocket,
    resetSessionId,
  };
}
