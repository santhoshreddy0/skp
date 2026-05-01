"use client";

import React, { useEffect, useState } from "react";

interface UndoToastProps {
  message: string;
  onUndo: () => void;
  onDismiss: () => void;
  duration?: number; // Auto-dismiss duration in ms (default: 5000)
}

/**
 * UndoToast Component
 *
 * A toast notification that appears at the bottom center of the screen
 * when an item is deleted, allowing the user to undo the action.
 *
 * @param message - The message to display (e.g., "Pediatric Assessment has been removed from your skills")
 * @param onUndo - Callback when Undo is clicked
 * @param onDismiss - Callback when toast is dismissed (auto or manual)
 * @param duration - Auto-dismiss duration in ms (default: 5000)
 */
export function UndoToast({
  message,
  onUndo,
  onDismiss,
  duration = 5000,
}: UndoToastProps) {
  const [isVisible, setIsVisible] = useState(true);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      handleDismiss();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration]);

  const handleDismiss = () => {
    setIsExiting(true);
    setTimeout(() => {
      setIsVisible(false);
      onDismiss();
    }, 300); // Animation duration
  };

  const handleUndo = () => {
    onUndo();
    handleDismiss();
  };

  if (!isVisible) return null;

  return (
    <div
      className={`
        fixed bottom-8 left-1/2 -translate-x-1/2 z-50
        flex items-center gap-4 px-6 py-4
        bg-[#F7FDFD] border-2 border-[rgba(70,233,217,0.4)] rounded-[8px]
        shadow-[2px_2px_7px_2px_rgba(191,191,191,0.25)]
        transition-all duration-300 ease-out
        ${isExiting ? "opacity-0 translate-y-4" : "opacity-100 translate-y-0"}
      `}
      role="alert"
      aria-live="polite"
    >
      <span className="text-[14px] font-normal text-[#001A32] font-[family-name:var(--font-be-vietnam-pro)]">
        {message}
      </span>
      <button
        onClick={handleUndo}
        className="text-[14px] font-medium text-[#001A32] font-[family-name:var(--font-be-vietnam-pro)] underline underline-offset-2 hover:text-[#4E3AA6] transition-colors"
      >
        Undo
      </button>
    </div>
  );
}

export default UndoToast;
