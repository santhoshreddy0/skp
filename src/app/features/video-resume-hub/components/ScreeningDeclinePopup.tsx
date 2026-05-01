"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { Icon } from "@components/ui/Icon";
import { cn } from "@lib/utils";
import {
  SCREENING_DECLINE_POPUP_UI,
  SCREENING_DECLINE_REASON_OPTIONS,
  SCREENING_DECLINE_THANK_YOU_UI,
  type ScreeningDeclineReasonId,
} from "../constants/screening-decline-popup.constants";

export type ScreeningDeclineConfirmPayload = {
  requestId: string;

  reasonIds: ScreeningDeclineReasonId[];
  note: string;
};

export type ScreeningDeclinePopupProps = {
  overlayPhase: "form" | "thankYou";
  requestId: string;
  roleTitle: string;
  employerName?: string;
  onClose: () => void;
  onConfirm: (payload: ScreeningDeclineConfirmPayload) => void;
};

export function ScreeningDeclinePopup({
  overlayPhase,
  requestId,
  roleTitle,
  employerName = SCREENING_DECLINE_POPUP_UI.EMPLOYER_DEFAULT,
  onClose,
  onConfirm,
}: ScreeningDeclinePopupProps) {
  const [selectedReasonIds, setSelectedReasonIds] = React.useState<
    Set<ScreeningDeclineReasonId>
  >(() => new Set());
  const [note, setNote] = React.useState("");
  const [noteFocused, setNoteFocused] = React.useState(false);

  React.useEffect(() => {
    if (overlayPhase === "form") {
      setSelectedReasonIds(new Set());
      setNote("");
      setNoteFocused(false);
    }
  }, [overlayPhase]);

  const toggleReason = (id: ScreeningDeclineReasonId) => {
    setSelectedReasonIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleConfirm = () => {
    if (selectedReasonIds.size === 0) return;
    const reasonIds = SCREENING_DECLINE_REASON_OPTIONS.filter((o) =>
      selectedReasonIds.has(o.id),
    ).map((o) => o.id);
    onConfirm({ requestId, reasonIds, note: note.trim() });
  };

  const isThankYou = overlayPhase === "thankYou";
  const noteBorderNavy = note.length > 0 || noteFocused;

  return createPortal(
    <div
      className="fixed inset-0 z-[101] flex min-w-0 items-start justify-center overflow-y-auto bg-black/40 p-4 sm:items-center sm:p-6"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={
          isThankYou
            ? "screening-decline-thank-you-title"
            : "screening-decline-title"
        }
        className="my-6 w-full min-w-0 max-w-[min(900px,100%)] shrink-0 rounded-[12px] bg-white shadow-[1px_1px_8px_rgba(191,191,191,0.4)] sm:my-8"
        onMouseDown={(e) => e.stopPropagation()}
      >
        {isThankYou ? (
          <div className="flex flex-col items-center justify-center gap-[5px] px-6 py-16 text-center sm:px-12 sm:py-20 md:px-24 md:py-28 lg:px-[194px] lg:py-[189px]">
            <p
              id="screening-decline-thank-you-title"
              className="font-[family-name:var(--font-lexend)] text-lg font-semibold leading-[1.2] tracking-[-0.36px] text-[#001a32]"
            >
              {SCREENING_DECLINE_THANK_YOU_UI.TITLE}
            </p>
            <p className="w-full max-w-[512px] font-[family-name:var(--font-be-vietnam-pro)] text-sm font-normal leading-[1.4] tracking-normal text-[#001a32]">
              {SCREENING_DECLINE_THANK_YOU_UI.BODY_PREFIX}
              {employerName}
              {SCREENING_DECLINE_THANK_YOU_UI.BODY_SUFFIX}
            </p>
          </div>
        ) : (
          <div className="flex w-full flex-col gap-5 px-[30px] py-5">
            <div className="flex w-full items-center justify-between gap-4">
              <h2
                id="screening-decline-title"
                className="font-[family-name:var(--font-lexend)] text-xl font-semibold leading-[1.2] tracking-[-0.4px] text-[#001a32]"
              >
                {SCREENING_DECLINE_POPUP_UI.TITLE}
              </h2>
              <button
                type="button"
                className="flex size-6 shrink-0 items-center justify-center rounded-full text-[#001a32] transition hover:bg-[#f4f4f4]"
                aria-label="Close"
                onClick={onClose}
              >
                <Icon name="x" size="lg" />
              </button>
            </div>

            <div className="flex w-full flex-col gap-2.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-[family-name:var(--font-lexend)] text-lg font-semibold leading-[1.2] tracking-[-0.36px] text-[#001a32]">
                  {roleTitle}
                </span>
                <span
                  className="size-[5px] shrink-0 rounded-full bg-[#001a32]"
                  aria-hidden
                />
                <span className="font-[family-name:var(--font-lexend)] text-lg font-semibold leading-[1.2] tracking-[-0.36px] text-[#001a32]">
                  {employerName}
                </span>
              </div>
              <p className="font-[family-name:var(--font-be-vietnam-pro)] text-sm font-normal leading-[1.4] tracking-normal text-[#001a32]">
                {employerName}
                {SCREENING_DECLINE_POPUP_UI.BODY_AFTER_EMPLOYER}
              </p>
            </div>

            <div className="flex w-full flex-row flex-wrap items-start gap-2.5">
              <p className="max-w-[140px] shrink-0 pt-2.5 font-[family-name:var(--font-lexend)] text-xs font-normal leading-[1.2] tracking-[-0.48px] text-[#6e6e6e]">
                {SCREENING_DECLINE_POPUP_UI.WHY_LABEL}
              </p>
              <div className="flex min-w-0 max-w-[689px] flex-1 flex-wrap gap-x-2.5 gap-y-2.5">
                {SCREENING_DECLINE_REASON_OPTIONS.map((opt) => {
                  const selected = selectedReasonIds.has(opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleReason(opt.id)}
                      className={cn(
                        "relative flex w-[150px] max-w-full shrink-0 flex-col content-stretch items-center justify-center rounded-[5px] border border-solid p-[10px] text-left transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#001a32]",
                        "font-[family-name:var(--font-lexend)] text-xs font-normal leading-[1.2] tracking-[-0.48px]",
                        selected
                          ? "border-[#001a32] bg-[#001a32] text-white hover:bg-[#001a32]/90"
                          : "border-[#cbcbcb] bg-white text-[#001a32] hover:bg-[#fcfcfc]",
                      )}
                    >
                      <span className="flex w-full flex-col items-start justify-center">
                        <span className="w-full whitespace-normal text-pretty leading-[1.2]">
                          {opt.label}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex w-full flex-col gap-2.5">
              <p className="font-[family-name:var(--font-lexend)] text-xs font-normal leading-[1.2] tracking-[-0.48px] text-[#6e6e6e]">
                {SCREENING_DECLINE_POPUP_UI.ANYTHING_ELSE_LABEL}
              </p>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                onFocus={() => setNoteFocused(true)}
                onBlur={() => setNoteFocused(false)}
                placeholder={SCREENING_DECLINE_POPUP_UI.NOTE_PLACEHOLDER}
                aria-label={SCREENING_DECLINE_POPUP_UI.NOTE_PLACEHOLDER}
                className={cn(
                  "box-border h-[102px] min-h-[102px] w-full max-w-[840px] resize-none overflow-y-auto rounded-[5px] border border-solid bg-[#fcfcfc]",
                  "px-[15px] pb-[15px] pt-[14px]",
                  "font-[family-name:var(--font-lexend)] text-xs font-normal leading-[1.2] tracking-[-0.48px] text-[#001a32]",
                  "caret-[#001a32] placeholder:text-[#6e6e6e] placeholder:font-[family-name:var(--font-lexend)] placeholder:text-xs placeholder:font-normal placeholder:leading-[1.2] placeholder:tracking-[-0.48px]",
                  "focus-visible:outline-none",
                  noteBorderNavy ? "border-[#001a32]" : "border-[#6e6e6e]",
                )}
              />
            </div>

            <div className="flex w-full justify-end pt-0">
              <button
                type="button"
                aria-disabled={selectedReasonIds.size === 0}
                onClick={handleConfirm}
                className={cn(
                  "flex h-9 min-w-[120px] shrink-0 items-center justify-center rounded-full bg-[#001a32] px-5 font-[family-name:var(--font-lexend)] text-xs font-medium leading-[1.2] text-white transition",
                  selectedReasonIds.size === 0
                    ? "cursor-not-allowed hover:bg-[#001a32]"
                    : "cursor-pointer hover:bg-[#001a32]/90 active:bg-[#001a32]/95",
                )}
              >
                {SCREENING_DECLINE_POPUP_UI.CONFIRM}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
