/**
 * Custom hook for managing conversations data fetching
 * Consolidates all API calls and state management for conversations/chat feature
 */

import { useState, useEffect, useCallback } from "react";
import { conversationsAPI } from "../api/endpoints/conversations";
import type {
  ConversationItem,
  ConversationDetail,
} from "../api/endpoints/conversations";

export function useConversations() {
  // API Data State (raw API data only - no transformation)
  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [selectedConversation, setSelectedConversation] =
    useState<ConversationDetail | null>(null);
  const [selectedConversationId, setSelectedConversationId] = useState<
    string | null
  >(null);

  // Loading and Error States
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch conversation history on mount
  useEffect(() => {
    const fetchHistory = async () => {
      setIsLoadingHistory(true);
      setError(null);

      try {
        const response = await conversationsAPI.getConversationHistory();
        setConversations(response.conversations);

        // Auto-select first conversation if available
        if (response.conversations.length > 0 && response.conversations[0]) {
          setSelectedConversationId(response.conversations[0].conversation_id);
        }
      } catch (err) {
        console.error("[useConversations] Failed to fetch history:", err);
        const errorMessage =
          err && typeof err === "object" && "response" in err
            ? (err as { response?: { data?: { detail?: string } } }).response
                ?.data?.detail || "Failed to load conversations"
            : "Failed to load conversations";
        setError(errorMessage);
        setConversations([]);
      } finally {
        setIsLoadingHistory(false);
      }
    };

    fetchHistory();
  }, []);

  // Fetch conversation details when selectedConversationId changes
  useEffect(() => {
    if (!selectedConversationId) {
      setSelectedConversation(null);
      return;
    }

    const fetchDetails = async () => {
      setIsLoadingDetails(true);
      setError(null);

      try {
        const response = await conversationsAPI.getConversationDetails(
          selectedConversationId,
        );
        setSelectedConversation(response.conversation);
      } catch (err) {
        console.error(
          "[useConversations] Failed to fetch conversation details:",
          err,
        );
        const errorMessage =
          err && typeof err === "object" && "response" in err
            ? (err as { response?: { data?: { detail?: string } } }).response
                ?.data?.detail || "Failed to load conversation details"
            : "Failed to load conversation details";
        setError(errorMessage);
        setSelectedConversation(null);
      } finally {
        setIsLoadingDetails(false);
      }
    };

    fetchDetails();
  }, [selectedConversationId]);

  // Function to select a conversation
  const selectConversation = useCallback((conversationId: string) => {
    setSelectedConversationId(conversationId);
  }, []);

  // Function to refetch conversation history
  const refetchHistory = useCallback(async () => {
    setIsLoadingHistory(true);
    setError(null);

    try {
      const response = await conversationsAPI.getConversationHistory();
      setConversations(response.conversations);
    } catch (err) {
      console.error("[useConversations] Failed to refetch history:", err);
      const errorMessage =
        err && typeof err === "object" && "response" in err
          ? (err as { response?: { data?: { detail?: string } } }).response
              ?.data?.detail || "Failed to reload conversations"
          : "Failed to reload conversations";
      setError(errorMessage);
    } finally {
      setIsLoadingHistory(false);
    }
  }, []);

  return {
    // Raw API data
    conversations,
    selectedConversation,
    selectedConversationId,
    // Actions
    selectConversation,
    refetchHistory,
    // Loading states
    isLoadingHistory,
    isLoadingDetails,
    // Error state
    error,
  };
}
