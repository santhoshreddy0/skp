"use client";

import React, { useCallback, useEffect } from "react";
import { usePromptBarAnalytics } from "../hooks/usePromptBarAnalytics";

interface PromptBarProps {
  selectedChip: string;
  value: string;
  onChange: (value: string) => void;
  onSubmit: (value: string) => void;
}

export default function PromptBar({
  selectedChip,
  value,
  onChange,
  onSubmit,
}: PromptBarProps) {
  const { track } = usePromptBarAnalytics();

  const placeholder = `Ask about ${selectedChip}...`;

  const handleFocus = useCallback(() => {
    track("prompt_focus", {
      chip: selectedChip,
      placeholder,
    });
  }, [selectedChip, placeholder, track]);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      onChange(e.target.value);
      track("prompt_change", {
        chip: selectedChip,
        value: e.target.value,
      });
    },
    [selectedChip, onChange, track],
  );

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      onSubmit(value);
      track("prompt_submit", {
        chip: selectedChip,
        value,
      });
    },
    [selectedChip, value, onSubmit, track],
  );

  const handleClear = useCallback(() => {
    onChange("");
    track("prompt_clear", {
      chip: selectedChip,
    });
  }, [selectedChip, onChange, track]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        handleSubmit(e);
      } else if (e.key === "Escape") {
        e.preventDefault();
        handleClear();
      }
    },
    [handleSubmit, handleClear],
  );

  // Emit autofill event when chip changes
  useEffect(() => {
    track("prompt_autofill", {
      chip: selectedChip,
      placeholder,
      ts: Date.now(),
    });
  }, [selectedChip, placeholder, track]);

  return (
    <div className="mt-2 w-full max-w-7xl">
      <form onSubmit={handleSubmit} className="relative">
        <div className="relative">
          <textarea
            value={value}
            onChange={(e) =>
              handleChange({
                target: { value: e.target.value },
              } as React.ChangeEvent<HTMLInputElement>)
            }
            onFocus={handleFocus}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className="w-full text-sm border-none outline-none placeholder-gray-500 text-gray-900 pr-16 resize-none"
            aria-label="Ask about career path"
            rows={3}
            style={{
              background: "#ffffff",
              borderRadius: "12px",
              padding: "12px 12px",
              border: "1px solid rgba(70, 233, 217, 0.3)",
              minHeight: "124px",
              verticalAlign: "top",
              boxShadow: "none",
            }}
          />
          <button
            type="submit"
            className="absolute right-2 bottom-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#46E9D9] text-white shadow-lg hover:bg-[#46E9D9]/90 transition-all duration-200 hover:scale-105 cursor-pointer"
            aria-label="Explore career path"
            style={{
              backgroundColor: "#46E9D9",
              border: "none",
            }}
          >
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </form>
    </div>
  );
}
