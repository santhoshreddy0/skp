import { apiClient } from "../client";

type RecordingType = "audio" | "video";
type InterviewMode = "screening" | "journal" | "pivot";

interface CreateSessionRequest {
  type: RecordingType;
  mode: InterviewMode;
  screening_id?: string;
  // Optional. Sent so video_resume_controller can link the new VR session
  // to the active talent_onboarding row via
  // talent_intake_crud.link_video_resume_to_latest_onboarding (see
  // backend-api/app/controllers/video_resume.py:656).
  workspace_session_id?: string;
}

interface SessionPolicy {
  session_limit_seconds: number;
  wrapup_warning_seconds: number;
}

interface CreateSessionResponse {
  session_id: string;
  ticket_id: string;
  policy: SessionPolicy;
}

export type WSMessageType =
  | "voice_agent.ready"
  | "voice_agent.transcript"
  | "transcript.live"
  | "voice_agent.end"
  | "error";

export interface WSMessage {
  type: WSMessageType;
  payload?: {
    text?: string;
    message?: string;
    error?: string;
    chunk?: string;
    accumulated?: string;
    is_final?: boolean;
    role?: string;
    session_id?: string;
    turn_index?: number;
    refined?: boolean;
    session_limit_seconds?: number;
    wrapup_warning_seconds?: number;
  };
}

interface SaveArtifactResponse {
  status: "saved" | "discarded" | "complete" | "failed";
  message?: string;
  session_id?: string;
}

interface UploadInitiateResponse {
  upload_id: string;
  s3_key: string;
  part_number: number;
  presigned_url: string;
  expires_in: number;
}

interface UploadPresignResponse {
  part_number: number;
  presigned_url: string;
  expires_in: number;
}

interface UploadCompleteResponse {
  status: string;
  s3_key: string;
}

const WS_BASE_URL = process.env.NEXT_PUBLIC_WS_URL ?? "ws://127.0.0.1:8000";

export const videoResumeAPI = {
  createSession: async (
    type: RecordingType,
    mode: InterviewMode,
    screeningId?: string,
    workspaceSessionId?: string | null,
  ): Promise<CreateSessionResponse> => {
    const requestBody: CreateSessionRequest = { type, mode };
    if (mode === "screening" && screeningId) {
      requestBody.screening_id = screeningId;
    }
    // Optional. Threaded through so the backend can link the VR session to
    // the active talent_onboarding row (see video_resume.py:656). Trim and
    // drop empty strings so we never send "" — the backend treats absent
    // and empty as the same "no linkage" path, but cleaner to omit.
    const wsid = workspaceSessionId?.trim();
    if (wsid) {
      requestBody.workspace_session_id = wsid;
    }

    const { data } = await apiClient.post<CreateSessionResponse>(
      "/video-resume/sessions",
      requestBody,
      { headers: { "Content-Type": "application/json" } },
    );
    return data;
  },

  buildVoiceAgentWsUrl: (sessionId: string, ticketId: string): string =>
    `${WS_BASE_URL}/video-resume/sessions/${sessionId}/ws?ticket=${encodeURIComponent(ticketId)}`,

  saveArtifact: async (
    sessionId: string,
    data: {
      save: boolean;
      mode: RecordingType;
      videoBlob?: Blob;
      audioBlob?: Blob;
    },
  ): Promise<SaveArtifactResponse> => {
    const formData = new FormData();
    formData.append("save", String(data.save));
    formData.append("mode", data.mode);

    const getFileExtension = (blob: Blob, defaultExt: string): string => {
      const mimeType = blob.type.toLowerCase();
      if (mimeType.includes("ogg")) return "ogg";
      if (mimeType.includes("mp4")) return "mp4";
      if (mimeType.includes("webm")) return "webm";
      return defaultExt;
    };

    if (data.mode === "video" && data.videoBlob) {
      const extension = getFileExtension(data.videoBlob, "webm");
      const filename = `video-resume.${extension}`;
      formData.append("video", data.videoBlob, filename);
    }

    if (data.mode === "audio" && data.audioBlob) {
      const extension = getFileExtension(data.audioBlob, "webm");
      const filename = `audio-resume.${extension}`;
      formData.append("audio", data.audioBlob, filename);
    }

    const { data: response } = await apiClient.post<SaveArtifactResponse>(
      `/video-resume/sessions/${sessionId}/finalize`,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } },
    );
    return response;
  },

  finalizeSessionMarkComplete: async (
    sessionId: string,
    mode: RecordingType,
  ): Promise<SaveArtifactResponse> => {
    const formData = new FormData();
    formData.append("save", "true");
    formData.append("mode", mode);
    const { data } = await apiClient.post<SaveArtifactResponse>(
      `/video-resume/sessions/${sessionId}/finalize`,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } },
    );
    return data;
  },

  initiateUpload: async (
    sessionId: string,
    userId: string,
    mode: RecordingType,
  ): Promise<UploadInitiateResponse> => {
    const { data } = await apiClient.post<UploadInitiateResponse>(
      `/video-resume/sessions/${sessionId}/upload/initiate`,
      { mode, user_id: userId },
      { headers: { "Content-Type": "application/json" } },
    );
    return data;
  },

  getPresignedUrl: async (
    sessionId: string,
    uploadId: string,
    s3Key: string,
    partNumber: number,
  ): Promise<UploadPresignResponse> => {
    const { data } = await apiClient.get<UploadPresignResponse>(
      `/video-resume/sessions/${sessionId}/upload/presign`,
      {
        params: { upload_id: uploadId, s3_key: s3Key, part_number: partNumber },
      },
    );
    return data;
  },

  completeUpload: async (
    sessionId: string,
    uploadId: string,
    s3Key: string,
    mode: RecordingType,
    parts: { part_number: number; etag: string }[],
  ): Promise<UploadCompleteResponse> => {
    const { data } = await apiClient.post<UploadCompleteResponse>(
      `/video-resume/sessions/${sessionId}/upload/complete`,
      { upload_id: uploadId, s3_key: s3Key, mode, parts },
      { headers: { "Content-Type": "application/json" } },
    );
    return data;
  },

  discardArtifact: async (sessionId: string): Promise<SaveArtifactResponse> => {
    const formData = new FormData();
    formData.append("save", "false");
    formData.append("has_audio", "false");
    formData.append("has_video", "false");

    const { data: response } = await apiClient.post<SaveArtifactResponse>(
      `/video-resume/sessions/${sessionId}/finalize`,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } },
    );
    return response;
  },
};
