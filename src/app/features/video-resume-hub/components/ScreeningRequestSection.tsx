"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { useLaptopDesktop } from "@app/lib/hooks/useResponsive";
import { JobCard } from "@components/ui/job-cards";
import { cn } from "@lib/utils";
import { getScreeningJobDetailCardContent } from "../constants/screening-request-job-detail.mock";
import {
  SCREENING_REQUEST_DROPDOWN_ASSETS,
  SCREENING_REQUEST_DROPDOWN_ROWS,
  SCREENING_REQUEST_DROPDOWN_UI,
} from "../constants/screening-request-dropdown.constants";
import {
  VIDEO_RESUME_HUB_LANDING_ASSETS,
  VIDEO_RESUME_HUB_LANDING_UI,
} from "../constants/video-resume-hub-landing.constants";
import type { ScreeningDeclineReasonId } from "../constants/screening-decline-popup.constants";
import type { ScreeningDeclineConfirmPayload } from "./ScreeningDeclinePopup";
import { ScreeningDeclinePopup } from "./ScreeningDeclinePopup";
import { VrAiDurationBadge } from "./VrAiDurationBadge";

const CARD_SHADOW = "shadow-[1px_1px_8px_0px_rgba(191,191,191,0.4)]";

function ScreeningPendingPill({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center justify-center rounded-full border border-[#7E67E5] bg-white px-3 py-1">
      <span className="font-[family-name:var(--font-lexend)] text-xs font-normal leading-[1.2] tracking-[-0.48px] text-[#4e3aa6]">
        {label}
      </span>
    </span>
  );
}

export type ScreeningDeclineRequestDetail = {
  reasonIds: ScreeningDeclineReasonId[];
  note: string;
};

export type ScreeningRequestSectionProps = {
  onStartScreening: () => void;

  onDeclineRequest?: (
    requestId: string,
    detail?: ScreeningDeclineRequestDetail,
  ) => void;
  className?: string;
};

export function ScreeningRequestSection({
  onStartScreening,
  onDeclineRequest,
  className,
}: ScreeningRequestSectionProps) {
  const [open, setOpen] = React.useState(false);
  const [jobDetailRowId, setJobDetailRowId] = React.useState<string | null>(
    null,
  );
  const [declineRowId, setDeclineRowId] = React.useState<string | null>(null);
  const [declineOverlayPhase, setDeclineOverlayPhase] = React.useState<
    "form" | "thankYou"
  >("form");
  const rootRef = React.useRef<HTMLDivElement>(null);
  const panelAssets = SCREENING_REQUEST_DROPDOWN_ASSETS;
  const hubIcons = VIDEO_RESUME_HUB_LANDING_ASSETS;
  const { isDesktop } = useLaptopDesktop();

  const closeJobDetail = React.useCallback(() => setJobDetailRowId(null), []);
  const closeDecline = React.useCallback(() => {
    setDeclineOverlayPhase("form");
    setDeclineRowId(null);
  }, []);

  const declineRow = React.useMemo(
    () => SCREENING_REQUEST_DROPDOWN_ROWS.find((r) => r.id === declineRowId),
    [declineRowId],
  );

  const handleDeclineConfirm = React.useCallback(
    (payload: ScreeningDeclineConfirmPayload) => {
      setDeclineOverlayPhase("thankYou");
      onDeclineRequest?.(payload.requestId, {
        reasonIds: payload.reasonIds,
        note: payload.note,
      });
    },
    [onDeclineRequest],
  );

  React.useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      const el = rootRef.current;
      if (!el || el.contains(e.target as Node)) return;
      if (jobDetailRowId || declineRowId) return;
      setOpen(false);
    };
    document.addEventListener("click", onDocClick);
    return () => document.removeEventListener("click", onDocClick);
  }, [open, jobDetailRowId, declineRowId]);

  React.useEffect(() => {
    if (!jobDetailRowId && !declineRowId) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [jobDetailRowId, declineRowId]);

  React.useEffect(() => {
    if (!jobDetailRowId && !declineRowId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (declineRowId) {
        closeDecline();
        return;
      }
      if (jobDetailRowId) closeJobDetail();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [jobDetailRowId, declineRowId, closeJobDetail, closeDecline]);

  return (
    <div
      ref={rootRef}
      className={cn("w-full min-w-0", className)}
      data-name="Screening Request"
    >
      <div
        className={cn(
          "overflow-hidden rounded-[15px] border border-[#8c72ff]",
          CARD_SHADOW,
        )}
      >
        <div
          className={cn(
            "flex h-[50px] w-full min-w-0 items-center gap-2 bg-[#ede9ff] px-4 py-2 sm:gap-3",
            open ? "rounded-t-[10px]" : "rounded-[10px]",
          )}
          data-name="SR Bar"
          data-node-id="15883:3103"
        >
          <span className="relative size-6 shrink-0 overflow-hidden">
            <Image
              alt=""
              src={hubIcons.screeningBarVideo}
              width={24}
              height={24}
              className="block size-full"
              unoptimized
            />
          </span>
          <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
            <span className="min-w-0 truncate font-[family-name:var(--font-lexend)] text-base font-semibold leading-[1.2] tracking-[-0.36px] text-[#4e3aa6] sm:text-lg">
              {VIDEO_RESUME_HUB_LANDING_UI.SCREENING_REQUEST_TITLE}
            </span>
            {!open ? (
              <span className="shrink-0">
                <ScreeningPendingPill
                  label={VIDEO_RESUME_HUB_LANDING_UI.SCREENING_REQUEST_PENDING}
                />
              </span>
            ) : null}
          </div>
          <button
            type="button"
            aria-expanded={open}
            aria-label={
              open ? "Collapse screening requests" : "Expand screening requests"
            }
            className="relative ml-auto size-6 shrink-0 opacity-80 transition hover:opacity-100"
            onClick={(e) => {
              e.stopPropagation();
              setOpen((v) => !v);
            }}
          >
            <span
              className={cn(
                "relative block size-6 transition-transform duration-200",
                open && "scale-y-[-1]",
              )}
            >
              <Image
                alt=""
                src={hubIcons.dropdownChevron}
                width={24}
                height={24}
                className="block size-full object-contain"
                unoptimized
              />
            </span>
          </button>
        </div>

        <div
          className={cn(
            "grid overflow-hidden transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none",
            open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
          )}
        >
          <div
            className={cn(
              "min-h-0 overflow-hidden",
              !open && "pointer-events-none",
            )}
            aria-hidden={!open}
          >
            <div className="h-px w-full shrink-0 bg-[#8c72ff]" aria-hidden />
            <div
              className="flex flex-col gap-6 border-x border-b border-[#f4f4f4] bg-[#fcfcfc] px-4 py-6 sm:gap-6 sm:rounded-b-[10px] sm:px-6 sm:py-6"
              data-name="Main Content"
              data-node-id="15883:3119"
            >
              {SCREENING_REQUEST_DROPDOWN_ROWS.map((row) => (
                <div
                  key={row.id}
                  className="flex flex-col gap-4 lg:flex-row lg:items-center lg:gap-[30px]"
                  data-name="Request Box"
                >
                  <div
                    role="button"
                    tabIndex={0}
                    className="min-w-0 flex-1 cursor-pointer rounded-[10px] bg-[#f4f4f4] p-2.5 outline-none ring-[#8c72ff] transition hover:brightness-[0.99] focus-visible:ring-2"
                    onClick={() => setJobDetailRowId(row.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setJobDetailRowId(row.id);
                      }
                    }}
                    aria-label={`View job details for ${row.roleTitle}`}
                  >
                    <div className="flex flex-col gap-3">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-[15px]">
                        <div className="relative size-12 shrink-0 overflow-hidden rounded-[38.4px] shadow-[2.743px_2.743px_9.6px_2.743px_rgba(191,191,191,0.25)]">
                          <Image
                            alt=""
                            src={panelAssets.orgLogo}
                            fill
                            className="object-cover"
                            sizes="48px"
                            unoptimized
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2.5">
                            {row.titleAsButton ? (
                              <span className="max-w-full text-left font-[family-name:var(--font-lexend)] text-xl font-semibold leading-[1.2] tracking-[-0.4px] text-[#001a32] underline decoration-solid">
                                {row.roleTitle}
                              </span>
                            ) : (
                              <p className="font-[family-name:var(--font-lexend)] text-xl font-semibold leading-[1.2] tracking-[-0.4px] text-[#001a32]">
                                {row.roleTitle}
                              </p>
                            )}
                            <VrAiDurationBadge
                              variant="duration"
                              label={SCREENING_REQUEST_DROPDOWN_UI.TAG_DURATION}
                            />
                            <VrAiDurationBadge
                              variant="questions"
                              label={
                                SCREENING_REQUEST_DROPDOWN_UI.TAG_QUESTIONS
                              }
                            />
                          </div>
                          <div className="mt-2 inline-flex h-[26px] max-w-full items-center gap-1 rounded border-[0.5px] border-[#cbcbcb] px-1.5 py-1">
                            <span className="relative size-[18px] shrink-0">
                              <Image
                                alt=""
                                src={panelAssets.location}
                                width={18}
                                height={18}
                                className="block size-full object-contain"
                                unoptimized
                              />
                            </span>
                            <span className="font-[family-name:var(--font-lexend)] text-xs font-normal leading-[1.2] tracking-[-0.48px] text-[#4a4a4a]">
                              {SCREENING_REQUEST_DROPDOWN_UI.LOCATION}
                            </span>
                          </div>
                        </div>
                      </div>
                      <p className="max-w-[872px] font-[family-name:var(--font-be-vietnam-pro)] text-sm font-light italic leading-[1.4] text-[#001a32]">
                        {SCREENING_REQUEST_DROPDOWN_UI.DESCRIPTION}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-row items-center justify-start gap-3 lg:justify-center">
                    <button
                      type="button"
                      className="flex h-9 w-[120px] shrink-0 items-center justify-center rounded-full bg-[#001a32] font-[family-name:var(--font-lexend)] text-xs font-medium leading-[1.2] text-white"
                      onClick={() => {
                        setOpen(false);
                        onStartScreening();
                      }}
                    >
                      {SCREENING_REQUEST_DROPDOWN_UI.START}
                    </button>
                    <button
                      type="button"
                      className="flex h-9 w-[100px] shrink-0 items-center justify-center rounded-full bg-[#f4f4f4] font-[family-name:var(--font-lexend)] text-xs font-medium leading-[1.2] text-[#001a32]"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeclineOverlayPhase("form");
                        setDeclineRowId(row.id);
                      }}
                    >
                      {SCREENING_REQUEST_DROPDOWN_UI.DECLINE}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {jobDetailRowId
        ? createPortal(
            <div
              className="fixed inset-0 z-[100] flex min-w-0 items-start justify-center overflow-y-auto bg-black/40 p-4 sm:items-center sm:p-6"
              role="dialog"
              aria-modal="true"
              aria-label="Job details"
              onClick={closeJobDetail}
            >
              <div
                className="my-6 mx-auto w-full min-w-0 max-w-[min(900px,100%)] sm:my-8"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="max-h-[min(90vh,900px)] overflow-auto rounded-[15px]">
                  <JobCard
                    variant={isDesktop ? "desktop-expanded" : "laptop-expanded"}
                    {...getScreeningJobDetailCardContent(jobDetailRowId)}
                    onSave={closeJobDetail}
                    onApply={closeJobDetail}
                  />
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}

      {declineRowId && declineRow ? (
        <ScreeningDeclinePopup
          overlayPhase={declineOverlayPhase}
          requestId={declineRowId}
          roleTitle={declineRow.roleTitle}
          onClose={closeDecline}
          onConfirm={handleDeclineConfirm}
        />
      ) : null}
    </div>
  );
}
