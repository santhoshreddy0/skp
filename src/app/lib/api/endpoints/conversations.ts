import { apiClient } from "../client";

/**
 * Conversations API
 *
 * Handles all API interactions for the conversations/chat feature.
 * Uses Axios client with automatic CSRF token handling and 401 error handling.
 * Backend handles authentication via FastAPI middleware - no user_id needed.
 *
 * All methods return the data directly. Errors are thrown and handled by
 * the Axios interceptors in the apiClient.
 */

// ────────────────────────────────────────────────────────────────────────────────
// TypeScript Interfaces (matching backend Pydantic models)
// ────────────────────────────────────────────────────────────────────────────────

export interface ContactInfo {
  name: string;
  company: string;
  avatar?: string | null;
}

export interface JobInfo {
  title: string;
  salary: string;
  match_percentage: number;
  location: string;
  applied_time: string;
  applied_time_hours: number;
  job_logo_url?: string | null;
}

export interface FileInfo {
  name: string;
  size: string;
}

export interface MessageInfo {
  message_id: string;
  sender: string;
  content: string;
  time: string;
  attachments?: FileInfo[] | null;
}

export interface ConversationItem {
  conversation_id: string;
  contact: ContactInfo;
  job: JobInfo;
  summary: string;
  files: FileInfo[];
  attachment_count: number;
  status?: string | null;
  time: string;
}

export interface ConversationDetail {
  conversation_id: string;
  contact: ContactInfo;
  job: JobInfo;
  summary: string;
  files: FileInfo[];
  attachment_count: number;
  status?: string | null;
  time: string;
  messages: MessageInfo[];
}

export interface ConversationHistoryResponse {
  conversations: ConversationItem[];
}

export interface ConversationDetailResponse {
  conversation: ConversationDetail;
}

// ────────────────────────────────────────────────────────────────────────────────
// API Methods
// ────────────────────────────────────────────────────────────────────────────────

export const conversationsAPI = {
  /**
   * Get conversation history
   * Returns list of all conversations (metadata only, no messages) sorted by most recent first
   * GET /conversations/history
   */
  getConversationHistory: async (): Promise<ConversationHistoryResponse> => {
    const { data } = await apiClient.get<ConversationHistoryResponse>(
      "/conversations/history",
    );
    return data;
  },

  /**
   * Get full conversation details including messages
   * Returns complete conversation data with messages array
   * GET /conversations/conversation-details/{conversation_id}
   */
  getConversationDetails: async (
    conversationId: string,
  ): Promise<ConversationDetailResponse> => {
    const { data } = await apiClient.get<ConversationDetailResponse>(
      `/conversations/conversation-details/${encodeURIComponent(conversationId)}`,
    );
    return data;
  },
};
