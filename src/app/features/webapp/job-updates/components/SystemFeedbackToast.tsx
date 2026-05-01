/**
 * System Feedback Toast Component
 *
 * Displays a feedback notification at the bottom of the screen when a user
 * selects an option from the match-tuning dropdown.
 * Based on Figma design: node-id=10542-19024
 */

"use client";

import { useEffect, useState } from "react";
import { Icon } from "@components/ui/Icon";
import { cn } from "@lib/utils";

interface SystemFeedbackToastProps {
  message?: string; // Optional - will use default if not provided
  undoLabel?: string;
  onUndo?: () => void;
  onDismiss: () => void;
  autoHideDuration?: number; // in milliseconds
  className?: string;
}

export function SystemFeedbackToast({
  message = "Your feedback was sent. We'll show you better Job Matches based on your feedback.",
  undoLabel = "Undo",
  onUndo,
  onDismiss,
  autoHideDuration = 7000,
  className,
}: SystemFeedbackToastProps) {
  const [isVisible, setIsVisible] = useState(false);

  // Animate in on mount
  useEffect(() => {
    // Small delay to trigger animation
    const timer = setTimeout(() => setIsVisible(true), 10);
    return () => clearTimeout(timer);
  }, []);

  // Auto-dismiss after duration
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      // Wait for animation to complete before calling onDismiss
      setTimeout(() => onDismiss(), 300);
    }, autoHideDuration);

    return () => clearTimeout(timer);
  }, [autoHideDuration, onDismiss]);

  const handleUndo = () => {
    if (onUndo) {
      onUndo();
    }
    setIsVisible(false);
    setTimeout(() => onDismiss(), 300);
  };

  // Parse message: first sentence is bold, rest is regular
  const firstPeriodIndex = message.indexOf(".");
  const boldPart =
    firstPeriodIndex > 0 ? message.substring(0, firstPeriodIndex + 1) : "";
  const regularPart =
    firstPeriodIndex > 0
      ? message.substring(firstPeriodIndex + 1).trim()
      : message;

  return (
    <div
      className={cn(
        "fixed bottom-[30px] left-1/2 z-50 transition-all duration-300 ease-in-out",
        isVisible ? "opacity-100" : "opacity-0",
        className,
      )}
      style={{
        transform: isVisible ? "translate(-50%, 0)" : "translate(-50%, 100%)",
        width: "100vw",
        maxWidth: "1370px", // Reduced by 20%: 1712px * 0.8 = 1370px
        minWidth: "480px", // Reduced by 20%: 600px * 0.8 = 480px
      }}
    >
      {/* Main container - reduced by 20%: h-[52px] (65px * 0.8) */}
      <div
        className={cn(
          "relative h-[52px] w-full rounded-lg shadow-[2px_2px_7px_2px_rgba(191,191,191,0.25)]",
          "border-[2px] border-solid box-border",
          "text-center text-[#001a32]",
        )}
        style={{
          // Background: #f7fdfd (light blue/white) - from Figma gray-100
          backgroundColor: "#f7fdfd",
          // Border: rgba(70, 233, 217, 0.4) (teal with 0.4 opacity) - from Figma turquoise
          borderColor: "rgba(70, 233, 217, 0.4)",
          fontFamily: "var(--font-be-vietnam-pro), sans-serif",
          fontSize: "11.2px", // text-sm (14px) * 0.8 = 11.2px
          lineHeight: "125.36%",
        }}
      >
        {/* Content centered horizontally */}
        <div
          className="absolute top-[35.38%] left-1/2 -translate-x-1/2"
          style={{
            fontFamily: "var(--font-be-vietnam-pro), sans-serif",
            fontSize: "11.2px", // Reduced by 20%
            lineHeight: "125.36%",
          }}
        >
          {boldPart && (
            <>
              <b className="font-be-vietnam-pro">{boldPart} </b>
              <span className="font-be-vietnam-pro whitespace-pre-wrap">
                {regularPart}
                {onUndo && "  "}
              </span>
              {onUndo && (
                <span className="font-medium whitespace-pre-wrap">
                  <span
                    className="[text-decoration:underline] cursor-pointer hover:opacity-80 transition-opacity"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleUndo();
                    }}
                  >
                    {undoLabel}
                  </span>
                </span>
              )}
            </>
          )}
          {!boldPart && (
            <>
              <span className="font-be-vietnam-pro">{message}</span>
              {onUndo && (
                <span className="font-medium whitespace-pre-wrap ml-2">
                  <span
                    className="[text-decoration:underline] cursor-pointer hover:opacity-80 transition-opacity"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleUndo();
                    }}
                  >
                    {undoLabel}
                  </span>
                </span>
              )}
            </>
          )}
        </div>

        {/* Dismiss Icon - positioned absolutely on the right, reduced by 20% */}
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setIsVisible(false);
            setTimeout(() => onDismiss(), 300);
          }}
          className="absolute top-1/2 right-[19.2px] -translate-y-1/2 flex items-center justify-center w-[16px] h-[16px] text-[#001a32] hover:opacity-70 transition-opacity cursor-pointer flex-shrink-0"
          aria-label="Dismiss"
        >
          <Icon name="X" width={12.8} height={12.8} />
        </button>
      </div>
    </div>
  );
}
