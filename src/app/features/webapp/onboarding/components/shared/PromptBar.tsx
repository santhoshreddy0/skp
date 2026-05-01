"use client";

import { useCallback } from "react";
import { ArrowUp, X } from "lucide-react";
import { cn } from "@lib/utils";

export interface PromptBarProps {
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  disabled?: boolean;
  readOnly?: boolean;
  submitDisabled?: boolean;
  errorMessage?: string | null;
  minRows?: number;
  acknowledgement?: React.ReactNode;
  acknowledgementTone?: "default" | "flat" | "talent-lite-feedback";
  promptPill?: { label: string; onDismiss?: () => void } | null;
  stackAbovePrompt?: React.ReactNode;
  abovePromptField?: React.ReactNode;
  showGlow?: boolean;
  talentLiteVisual?: boolean;
  talentLiteTallGlow?: boolean;
}

export function PromptBar({
  placeholder,
  value,
  onChange,
  onSubmit,
  disabled = false,
  readOnly = false,
  submitDisabled = false,
  errorMessage,
  minRows = 2,
  acknowledgement,
  acknowledgementTone = "default",
  promptPill = null,
  stackAbovePrompt,
  abovePromptField,
  showGlow = true,
  talentLiteVisual = false,
  talentLiteTallGlow = false,
}: PromptBarProps) {
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        if (!disabled && !readOnly && !submitDisabled) onSubmit();
      }
    },
    [disabled, readOnly, submitDisabled, onSubmit],
  );

  const promptField = (
    <div
      className={cn(
        "onboarding-prompt-inner flex flex-col",
        talentLiteVisual ? "onboarding-prompt-inner--talent-lite" : "gap-4 p-4",
        (disabled || readOnly) && "opacity-95",
      )}
    >
      <textarea
        rows={minRows}
        readOnly={readOnly}
        className={cn(
          "onboarding-prompt-textarea font-body min-h-[54px] w-full text-sm font-normal leading-[1.5] text-[#001a32]",
          talentLiteVisual && "onboarding-prompt-textarea--talent-lite",
        )}
        placeholder={placeholder}
        value={value}
        disabled={disabled && !readOnly}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        aria-invalid={!!errorMessage}
        aria-readonly={readOnly}
        aria-describedby={errorMessage ? "onboarding-prompt-error" : undefined}
      />
      <div className="flex items-center justify-end">
        <button
          type="button"
          disabled={disabled || submitDisabled}
          onClick={onSubmit}
          className={cn(
            "flex size-8 shrink-0 items-center justify-center rounded-full transition-colors",
            submitDisabled || disabled
              ? talentLiteVisual
                ? "bg-[#D1D5DB] text-white"
                : "bg-[#cbcbcb] text-white"
              : "bg-[#001a32] text-white hover:bg-[#002a4d]",
          )}
          aria-label="Submit"
        >
          <ArrowUp className="h-4 w-4" strokeWidth={2.5} />
        </button>
      </div>
    </div>
  );

  const stackedPrompt = (
    <>
      {acknowledgement != null && acknowledgement !== "" ? (
        <div
          key="onboarding-acknowledgement"
          className={cn(
            acknowledgementTone === "flat"
              ? "onboarding-ai-bubble--flat"
              : "onboarding-ai-bubble",
            "onboarding-ai-bubble--enter",
          )}
        >
          {acknowledgementTone === "talent-lite-feedback" ? (
            <span className="onboarding-lite-feedback-bubble__text">
              {acknowledgement}
            </span>
          ) : (
            acknowledgement
          )}
        </div>
      ) : null}
      {promptPill ? (
        <div className="onboarding-prompt-pill max-w-full">
          <span className="min-w-0 flex-1 truncate">{promptPill.label}</span>
          {promptPill.onDismiss ? (
            <button
              type="button"
              className="onboarding-prompt-pill__dismiss"
              onClick={promptPill.onDismiss}
              aria-label="Dismiss"
            >
              <X className="h-4 w-4" strokeWidth={2} />
            </button>
          ) : null}
        </div>
      ) : null}
      {stackAbovePrompt ? (
        <div className="w-full">{stackAbovePrompt}</div>
      ) : null}
      {abovePromptField ? (
        <div className="w-full">{abovePromptField}</div>
      ) : null}
      {promptField}
    </>
  );

  return (
    <div className="flex w-full flex-col gap-3">
      {showGlow ? (
        <div className="onboarding-prompt-stack-wrap">
          <div
            className={cn(
              "onboarding-prompt-glow-backdrop",
              talentLiteVisual &&
                (talentLiteTallGlow
                  ? "onboarding-prompt-glow-backdrop--talent-lite-tall"
                  : "onboarding-prompt-glow-backdrop--talent-lite"),
            )}
            aria-hidden
          />
          <div className="onboarding-prompt-stack-front">{stackedPrompt}</div>
        </div>
      ) : (
        <div className="onboarding-prompt-flat onboarding-prompt-stack-wrap">
          <div className="onboarding-prompt-stack-front">{stackedPrompt}</div>
        </div>
      )}
      {errorMessage ? (
        <p
          id="onboarding-prompt-error"
          className="text-sm text-red-600"
          role="alert"
        >
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
}
