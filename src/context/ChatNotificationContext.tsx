"use client";

import * as React from "react";
import {
  createContext,
  useContext,
  useState,
  useCallback,
  useRef,
} from "react";

interface ChatNotificationContextType {
  hasNotification: boolean;
  showPopup: boolean;
  triggerNotification: () => void;
  dismissPopup: () => void;
  clearNotification: () => void;
}

const ChatNotificationContext = createContext<
  ChatNotificationContextType | undefined
>(undefined);

export function ChatNotificationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [hasNotification, setHasNotification] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Trigger notification: show red dot and popup, auto-hide popup after 15s
  const triggerNotification = useCallback(() => {
    // Clear any existing timer
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    setHasNotification(true);
    setShowPopup(true);

    // Auto-hide popup after 5 seconds
    timerRef.current = setTimeout(() => {
      setShowPopup(false);
    }, 5000);
  }, []);

  // Dismiss popup (red dot stays)
  const dismissPopup = useCallback(() => {
    setShowPopup(false);
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
  }, []);

  // Clear notification completely (called when navigating to chat page)
  const clearNotification = useCallback(() => {
    setHasNotification(false);
    setShowPopup(false);
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
  }, []);

  // Cleanup timer on unmount
  React.useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  return (
    <ChatNotificationContext.Provider
      value={{
        hasNotification,
        showPopup,
        triggerNotification,
        dismissPopup,
        clearNotification,
      }}
    >
      {children}
    </ChatNotificationContext.Provider>
  );
}

export function useChatNotification() {
  const context = useContext(ChatNotificationContext);
  if (context === undefined) {
    throw new Error(
      "useChatNotification must be used within a ChatNotificationProvider",
    );
  }
  return context;
}
