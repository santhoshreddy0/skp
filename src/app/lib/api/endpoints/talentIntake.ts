import { apiClient } from "../client";
import {
  SIGNUP_VERIFY_PENDING_TOKEN_KEY,
  SIGNUP_VERIFY_OTP_RESUME_PASSWORD_KEY,
} from "@app/lib/auth/signup-verify-storage";
import { getAuthInstance } from "@app/lib/firebase";

export type IntakeMode = "max" | "light" | "lite";
export type IntakeInputSource = "prompt_bar" | "canvas_component";
export type VideoResumeOutcome = "accepted" | "skipped";
export const ONBOARDING_WORKSPACE_SESSION_STORAGE_KEY =
  "talentix_onboarding_workspace_session_id";
/** Logical intake session id (client-generated); Postgres row uses same PK at completion. */
export const ONBOARDING_INTAKE_SESSION_STORAGE_KEY =
  "talentix_onboarding_intake_session_id";

export {
  SIGNUP_VERIFY_PENDING_TOKEN_KEY,
  SIGNUP_VERIFY_OTP_RESUME_PASSWORD_KEY,
};

export interface IntakeStageDetails {
  step: string;
  value?: string;
  selected_ids?: string[];
  summary?: string;
  free_text?: string;
  extra?: Record<string, unknown>;
}

export interface IntakeSessionOut {
  session_id: string;
  workspace_session_id: string;
  user_id: string;
  intake_mode: IntakeMode;
  job_context_id: string | null;
  stage: string;
  status: boolean;
  video_resume_outcome: boolean | null;
  abandoned_at: string | null;
  created_at: string;
  completed_at: string | null;
}

export interface IntakeSessionBootstrapOut extends IntakeSessionOut {
  component_payload: Record<string, unknown>;
  reused_session: boolean;
}

export interface PromptBarStartOut {
  ok: boolean;
  workspace_session_id: string;
  intake_session_id?: string | null;
  stage?: string | null;
  component_payload?: Record<string, unknown> | null;
  reused_session?: boolean;
  message?: string | null;
}

export interface PromptBarWorkspaceInitOut {
  workspace_session_id: string;
}

export interface PromptBarReceiveOut {
  accepted: boolean;
  request_id: string;
  intake?: {
    response: {
      response_id: string;
      session_id: string;
      stage: string;
      sequence: number;
      response_text: string;
      input_source: string;
      created_at: string;
    };
    session: IntakeSessionOut;
    next_component_payload: Record<string, unknown>;
    intake_complete: boolean;
  } | null;
  message?: string | null;
}

export interface PromptStreamEvent {
  type: string;
  request_id?: string;
  session_id?: string;
  intake_complete?: boolean;
  stage?: string;
  detail?: string;
  component_payload?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface PromptStreamOpenOptions {
  onEvent: (event: PromptStreamEvent) => void;
  onError?: (error: Event) => void;
}

interface PromptSubmissionOut {
  submission_id: string;
  consumer: string;
  correlation_id?: string | null;
  body: Record<string, unknown>;
  created_at: string;
}

async function getAuthRequestConfig() {
  if (typeof window === "undefined") return {};
  try {
    // 1) Prefer Redux pending token when available (signup/login pre-session window).
    let pendingToken: string | null = null;
    try {
      const mod = await import("@app/lib/redux/store");
      pendingToken = mod.store.getState().auth.pendingToken;
    } catch {
      pendingToken = null;
    }
    // 2) Fallback to session storage (survives verify-page navigation/refresh).
    if (!pendingToken) {
      pendingToken = sessionStorage.getItem(SIGNUP_VERIFY_PENDING_TOKEN_KEY);
    }
    if (pendingToken) {
      return {
        headers: {
          Authorization: `Bearer ${pendingToken}`,
        },
      };
    }

    // 3) Finally fallback to Firebase current user token.
    const auth = getAuthInstance();
    if (!auth) return {};
    await auth.authStateReady();
    const user = auth.currentUser;
    if (!user) return {};
    const idToken = await user.getIdToken();
    return {
      headers: {
        Authorization: `Bearer ${idToken}`,
      },
    };
  } catch {
    return {};
  }
}

export const talentIntakeAPI = {
  async createSession(params: {
    workspace_session_id: string;
    intake_mode: IntakeMode;
    job_context_id?: string | null;
    stage?: string;
  }) {
    const config = await getAuthRequestConfig();
    const { data } = await apiClient.post<IntakeSessionBootstrapOut>(
      "/intake-session",
      params,
      config,
    );
    return data;
  },

  async startPromptBarSession(workspaceSessionId: string) {
    const config = await getAuthRequestConfig();
    const { data } = await apiClient.post<PromptBarStartOut>(
      `/api/v1/prompt-bar/sessions/${workspaceSessionId}/start`,
      undefined,
      config,
    );
    return data;
  },

  async initWorkspaceSession() {
    const config = await getAuthRequestConfig();
    const { data } = await apiClient.post<PromptBarWorkspaceInitOut>(
      "/api/v1/prompt-bar/sessions/init",
      undefined,
      config,
    );
    return data;
  },

  async submitPromptOperation(params: {
    workspace_session_id: string;
    intake_session_id?: string;
    intake_mode?: IntakeMode;
    input_source: IntakeInputSource;
    input?: string;
    stage_details?: IntakeStageDetails;
    advance_after_save?: boolean;
  }) {
    const config = await getAuthRequestConfig();
    const { data } = await apiClient.post<PromptBarReceiveOut>(
      "/api/v1/prompt-bar/receive",
      params,
      config,
    );
    return data;
  },

  // Backward-compatible alias for existing callers.
  async receiveResponse(params: {
    workspace_session_id: string;
    input_source: IntakeInputSource;
    input?: string;
    stage_details?: IntakeStageDetails;
    advance_after_save?: boolean;
  }) {
    return this.submitPromptOperation(params);
  },

  async listPromptStreamEvents(
    workspaceSessionId: string,
    params: { limit?: number } = {},
  ): Promise<PromptStreamEvent[]> {
    const config = await getAuthRequestConfig();
    const { data } = await apiClient.get<PromptSubmissionOut[]>(
      "/crud/prompt-submissions",
      {
        ...config,
        params: {
          consumer: "onboarding_prompt_stream",
          limit: params.limit ?? 100,
        },
      },
    );
    return data
      .map((row) => row.body)
      .filter((body) => body?.workspace_session_id === workspaceSessionId)
      .map((body) => body.event)
      .filter(
        (event): event is PromptStreamEvent =>
          !!event && typeof event === "object",
      );
  },

  openPromptStream(
    workspaceSessionId: string,
    options: PromptStreamOpenOptions,
  ): () => void {
    if (typeof window === "undefined") return () => {};
    const base = String(apiClient.defaults.baseURL ?? "").replace(/\/$/, "");
    const url = base
      ? `${base}/api/v1/prompt-bar/stream/${workspaceSessionId}`
      : `/api/v1/prompt-bar/stream/${workspaceSessionId}`;
    const source = new EventSource(url, { withCredentials: true });

    source.onmessage = (event) => {
      try {
        const parsed = JSON.parse(event.data) as PromptStreamEvent;
        if (parsed && typeof parsed === "object") {
          options.onEvent(parsed);
        }
      } catch {
        // Ignore malformed/non-JSON events from upstream keepalive.
      }
    };
    source.onerror = (event) => {
      options.onError?.(event);
    };

    return () => {
      source.close();
    };
  },

  async setVideoResumeOutcome(params: {
    sessionId: string;
    outcome: VideoResumeOutcome;
  }) {
    const config = await getAuthRequestConfig();
    const { data } = await apiClient.patch<IntakeSessionOut>(
      `/intake-session/${params.sessionId}/video-resume-outcome`,
      { outcome: params.outcome },
      config,
    );
    return data;
  },

  async markComplete(sessionId: string) {
    const config = await getAuthRequestConfig();
    const { data } = await apiClient.patch<IntakeSessionOut>(
      `/intake-session/${sessionId}/complete`,
      undefined,
      config,
    );
    return data;
  },

  async completeFromWorkspace(params: {
    workspace_session_id: string;
    intake_session_id?: string;
    outcome?: VideoResumeOutcome;
    intake_mode?: IntakeMode;
  }) {
    const config = await getAuthRequestConfig();
    const { data } = await apiClient.post<IntakeSessionOut>(
      "/intake-session/complete-from-workspace",
      {
        workspace_session_id: params.workspace_session_id,
        intake_session_id: params.intake_session_id,
        outcome: params.outcome,
        intake_mode: params.intake_mode ?? "max",
      },
      config,
    );
    return data;
  },
};
