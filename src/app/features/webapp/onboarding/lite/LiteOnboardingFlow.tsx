"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useAppDispatch } from "@app/lib/redux/hooks";
import {
  fetchCurrentUser,
  markOnboardingComplete,
} from "@app/lib/redux/slices/authSlice";
import {
  ONBOARDING_INTAKE_SESSION_STORAGE_KEY,
  ONBOARDING_WORKSPACE_SESSION_STORAGE_KEY,
  talentIntakeAPI,
} from "@app/lib/api/endpoints/talentIntake";
import { prepareOnboardingWorkspaceSession } from "../config/prepare-onboarding-workspace-session";
import { cn } from "@lib/utils";
import { LoadingState } from "../components/shared/LoadingState";
import { PromptBar } from "../components/shared/PromptBar";
import "../styles/onboarding.css";
import "../styles/prompt-bar.css";
import "../styles/option-cards.css";
import "./lite-prompt.css";
import "./lite-priorities.css";
import "./lite-onboarding-responsive.css";
import { LITE_NOT_WANT_OPTIONS } from "./constants";
import { LiteChrome } from "./LiteChrome";
import { LiteJobConfirmPanel } from "./LiteJobConfirmPanel";
import { LiteOptionCard } from "./LiteOptionCard";
import { ScreeningPreflightLiveShell } from "./ScreeningPreflightLiveShell";
import {
  LITE_NAV_LOADER_THRESHOLD_MS,
  LITE_POST_FEEDBACK_HOLD_MS,
  liteRandomFeedbackDelayMs,
} from "./lite-onboarding-timing";
import {
  buildPrioritiesFieldDisplay,
  buildPrioritiesReviewText,
  syncPrioritiesFieldInput,
} from "./utils/build-priorities-review-text";
import { videoResumeHubPath } from "../config/talent-onboarding-mode";

/** After screening preflight/live/summary, land on hub (onboarding already finalized at step 4). */
function liteCompleteDestinationHref(): string {
  const path = videoResumeHubPath;
  return path.includes("?") ? `${path}&welcome=true` : `${path}?welcome=true`;
}

type LiteStep = 1 | 2 | 3 | 4;

type NameUiPhase = "typing" | "pending_feedback" | "feedback_visible";
type RoleUiPhase = "typing" | "pending_feedback" | "feedback_visible";
type PrioritiesUiPhase = "typing" | "pending_feedback" | "feedback_visible";

function firstNameFromDisplay(name: string): string {
  const t = name.trim();
  if (!t) return "there";
  return t.split(/\s+/)[0] ?? t;
}

function titleCaseFirst(word: string): string {
  if (!word) return word;
  return word.slice(0, 1).toUpperCase() + word.slice(1);
}

export function LiteOnboardingFlow() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [step, setStep] = useState<LiteStep>(1);
  const [nameUiPhase, setNameUiPhase] = useState<NameUiPhase>("typing");
  const [roleUiPhase, setRoleUiPhase] = useState<RoleUiPhase>("typing");
  const [prioritiesUiPhase, setPrioritiesUiPhase] =
    useState<PrioritiesUiPhase>("typing");
  const [displayName, setDisplayName] = useState("");
  const [currentRole, setCurrentRole] = useState("");
  const [draftName, setDraftName] = useState("");
  const [draftRole, setDraftRole] = useState("");
  const [draftFeeling, setDraftFeeling] = useState("");
  const [selectedNotWantIds, setSelectedNotWantIds] = useState<string[]>([]);
  const [prioritiesReviewText, setPrioritiesReviewText] = useState("");
  const [liteNavLoading, setLiteNavLoading] = useState(false);
  const [videoResumeOpen, setVideoResumeOpen] = useState(false);
  const [liteCompleteBusy, setLiteCompleteBusy] = useState(false);
  const liteCompleteInFlightRef = useRef(false);

  const nameAutoAdvanceGenRef = useRef(0);
  const roleAutoAdvanceGenRef = useRef(0);
  const prioritiesAutoAdvanceGenRef = useRef(0);

  const firstName = useMemo(
    () => titleCaseFirst(firstNameFromDisplay(displayName)),
    [displayName],
  );

  const nameAckLabel = draftName.trim() || displayName;
  const roleFeedbackLabel = draftRole.trim() || currentRole;

  const prioritiesFieldDisplay = useMemo(
    () => buildPrioritiesFieldDisplay(selectedNotWantIds, draftFeeling),
    [selectedNotWantIds, draftFeeling],
  );

  useEffect(() => {
    if (nameUiPhase !== "pending_feedback") return;
    const delayMs = liteRandomFeedbackDelayMs();
    const id = window.setTimeout(() => {
      setNameUiPhase("feedback_visible");
    }, delayMs);
    return () => window.clearTimeout(id);
  }, [nameUiPhase]);

  useEffect(() => {
    if (roleUiPhase !== "pending_feedback") return;
    const delayMs = liteRandomFeedbackDelayMs();
    const id = window.setTimeout(() => {
      setRoleUiPhase("feedback_visible");
    }, delayMs);
    return () => window.clearTimeout(id);
  }, [roleUiPhase]);

  useEffect(() => {
    if (prioritiesUiPhase !== "pending_feedback") return;
    const delayMs = liteRandomFeedbackDelayMs();
    const id = window.setTimeout(() => {
      setPrioritiesUiPhase("feedback_visible");
    }, delayMs);
    return () => window.clearTimeout(id);
  }, [prioritiesUiPhase]);

  useEffect(() => {
    if (nameUiPhase !== "feedback_visible") return;
    const myId = ++nameAutoAdvanceGenRef.current;
    const holdId = window.setTimeout(() => {
      void (async () => {
        let loaderTimer: number | undefined;
        try {
          const navPromise = Promise.resolve().then(() => {
            if (nameAutoAdvanceGenRef.current !== myId) return;
            setDraftName("");
            setNameUiPhase("typing");
            setRoleUiPhase("typing");
            setStep(2);
          });
          loaderTimer = window.setTimeout(() => {
            if (nameAutoAdvanceGenRef.current === myId) {
              setLiteNavLoading(true);
            }
          }, LITE_NAV_LOADER_THRESHOLD_MS);
          await navPromise;
        } finally {
          if (loaderTimer !== undefined) {
            window.clearTimeout(loaderTimer);
          }
          if (nameAutoAdvanceGenRef.current === myId) {
            setLiteNavLoading(false);
          }
        }
      })();
    }, LITE_POST_FEEDBACK_HOLD_MS);
    return () => window.clearTimeout(holdId);
  }, [nameUiPhase]);

  useEffect(() => {
    if (roleUiPhase !== "feedback_visible") return;
    const myId = ++roleAutoAdvanceGenRef.current;
    const holdId = window.setTimeout(() => {
      void (async () => {
        let loaderTimer: number | undefined;
        try {
          const navPromise = Promise.resolve().then(() => {
            if (roleAutoAdvanceGenRef.current !== myId) return;
            setDraftRole("");
            setRoleUiPhase("typing");
            setPrioritiesUiPhase("typing");
            setStep(3);
          });
          loaderTimer = window.setTimeout(() => {
            if (roleAutoAdvanceGenRef.current === myId) {
              setLiteNavLoading(true);
            }
          }, LITE_NAV_LOADER_THRESHOLD_MS);
          await navPromise;
        } finally {
          if (loaderTimer !== undefined) {
            window.clearTimeout(loaderTimer);
          }
          if (roleAutoAdvanceGenRef.current === myId) {
            setLiteNavLoading(false);
          }
        }
      })();
    }, LITE_POST_FEEDBACK_HOLD_MS);
    return () => window.clearTimeout(holdId);
  }, [roleUiPhase]);

  useEffect(() => {
    if (prioritiesUiPhase !== "feedback_visible") return;
    const myId = ++prioritiesAutoAdvanceGenRef.current;
    const holdId = window.setTimeout(() => {
      void (async () => {
        let loaderTimer: number | undefined;
        try {
          const navPromise = Promise.resolve().then(() => {
            if (prioritiesAutoAdvanceGenRef.current !== myId) return;
            setDraftFeeling("");
            setSelectedNotWantIds([]);
            setPrioritiesReviewText("");
            setPrioritiesUiPhase("typing");
            setStep(4);
          });
          loaderTimer = window.setTimeout(() => {
            if (prioritiesAutoAdvanceGenRef.current === myId) {
              setLiteNavLoading(true);
            }
          }, LITE_NAV_LOADER_THRESHOLD_MS);
          await navPromise;
        } finally {
          if (loaderTimer !== undefined) {
            window.clearTimeout(loaderTimer);
          }
          if (prioritiesAutoAdvanceGenRef.current === myId) {
            setLiteNavLoading(false);
          }
        }
      })();
    }, LITE_POST_FEEDBACK_HOLD_MS);
    return () => window.clearTimeout(holdId);
  }, [prioritiesUiPhase]);

  const toggleNotWant = useCallback((id: string) => {
    setSelectedNotWantIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }, []);

  const goBack = useCallback(() => {
    if (step === 1 && nameUiPhase === "feedback_visible") {
      nameAutoAdvanceGenRef.current += 1;
      setLiteNavLoading(false);
      setNameUiPhase("typing");
      return;
    }
    if (step === 2 && roleUiPhase === "feedback_visible") {
      roleAutoAdvanceGenRef.current += 1;
      setLiteNavLoading(false);
      setRoleUiPhase("typing");
      return;
    }
    if (step === 3 && prioritiesUiPhase === "feedback_visible") {
      prioritiesAutoAdvanceGenRef.current += 1;
      setLiteNavLoading(false);
      setPrioritiesUiPhase("typing");
      return;
    }
    if (step === 2) {
      nameAutoAdvanceGenRef.current += 1;
      roleAutoAdvanceGenRef.current += 1;
      setDraftName(displayName);
      setNameUiPhase("typing");
      setRoleUiPhase("typing");
    } else if (step === 3) {
      prioritiesAutoAdvanceGenRef.current += 1;
      setDraftRole(currentRole);
      setRoleUiPhase("typing");
    } else if (step === 4) {
      prioritiesAutoAdvanceGenRef.current += 1;
      setPrioritiesUiPhase("typing");
    }
    setStep((s) => (s <= 1 ? s : ((s - 1) as LiteStep)));
  }, [
    step,
    nameUiPhase,
    roleUiPhase,
    prioritiesUiPhase,
    currentRole,
    displayName,
  ]);

  const handleLiteComplete = useCallback(async () => {
    if (liteCompleteInFlightRef.current) return;
    liteCompleteInFlightRef.current = true;
    setLiteCompleteBusy(true);
    try {
      let ws =
        typeof sessionStorage !== "undefined"
          ? (sessionStorage
              .getItem(ONBOARDING_WORKSPACE_SESSION_STORAGE_KEY)
              ?.trim() ?? "")
          : "";
      if (!ws) {
        const wsResult = await prepareOnboardingWorkspaceSession();
        if (!wsResult.ok) {
          toast.error(
            "Workspace not ready. Refresh the page or sign in again, then continue.",
          );
          return;
        }
        ws = wsResult.workspace_session_id;
      }
      let intakeId =
        typeof sessionStorage !== "undefined"
          ? (sessionStorage
              .getItem(ONBOARDING_INTAKE_SESSION_STORAGE_KEY)
              ?.trim() ?? "")
          : "";
      if (!intakeId) {
        intakeId =
          typeof crypto !== "undefined" && crypto.randomUUID
            ? crypto.randomUUID()
            : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
        sessionStorage.setItem(ONBOARDING_INTAKE_SESSION_STORAGE_KEY, intakeId);
      }
      await talentIntakeAPI.completeFromWorkspace({
        workspace_session_id: ws,
        intake_session_id: intakeId,
        intake_mode: "lite",
      });
      dispatch(markOnboardingComplete());
      await dispatch(fetchCurrentUser());
      setVideoResumeOpen(true);
    } catch (e) {
      console.warn("[lite onboarding] complete-from-workspace failed", e);
      toast.error(
        "Could not save onboarding. Check your connection and try again.",
      );
    } finally {
      liteCompleteInFlightRef.current = false;
      setLiteCompleteBusy(false);
    }
  }, [dispatch]);

  const handleExitPreflight = useCallback(() => {
    window.location.href = liteCompleteDestinationHref();
  }, []);

  const handleExitLiveSession = useCallback(() => {
    window.location.href = liteCompleteDestinationHref();
  }, []);

  const handleNavigateAfterSummary = useCallback(() => {
    router.push(liteCompleteDestinationHref());
  }, [router]);

  const submitNameStep = useCallback(() => {
    const n = draftName.trim();
    if (!n || nameUiPhase !== "typing") return;
    setDisplayName(n);
    setNameUiPhase("pending_feedback");
  }, [draftName, nameUiPhase]);

  const submitRoleStep = useCallback(() => {
    const r = draftRole.trim();
    if (!r || roleUiPhase !== "typing") return;
    setCurrentRole(r);
    setRoleUiPhase("pending_feedback");
  }, [draftRole, roleUiPhase]);

  const submitPrioritiesStep = useCallback(() => {
    if (prioritiesUiPhase !== "typing") return;
    const composed = buildPrioritiesReviewText(
      selectedNotWantIds,
      draftFeeling,
    );
    if (!composed.trim()) return;
    setPrioritiesReviewText(composed);
    setPrioritiesUiPhase("pending_feedback");
  }, [draftFeeling, selectedNotWantIds, prioritiesUiPhase]);

  const handlePrioritiesFieldChange = useCallback((v: string) => {
    const { selectedIds, manual } = syncPrioritiesFieldInput(v);
    setSelectedNotWantIds(selectedIds);
    setDraftFeeling(manual);
  }, []);

  const showPromptFooter = step !== 4;
  const hasFeedbackVisible =
    nameUiPhase === "feedback_visible" ||
    roleUiPhase === "feedback_visible" ||
    prioritiesUiPhase === "feedback_visible";
  const showBack =
    step > 1 ||
    (step === 1 && nameUiPhase === "feedback_visible") ||
    (step === 2 && roleUiPhase === "feedback_visible") ||
    (step === 3 && prioritiesUiPhase === "feedback_visible");

  const nameHero = (
    <div className="lite-onboarding-step-one-hero flex min-h-[min(260px,42dvh)] w-full max-w-[832px] flex-col items-center justify-center gap-4 md:min-h-[min(300px,45dvh)] md:gap-5 lg:min-h-[300px] lg:gap-[25px]">
      <p className="w-full max-w-[788px] px-1 font-display text-[15px] font-semibold leading-[1.25] tracking-[-0.36px] text-[#001a32] sm:text-base md:text-lg md:leading-[1.2]">
        Hello! Before we get to the good stuff—
      </p>
      <p className="min-h-0 w-full max-w-[788px] px-1 font-body text-[15px] font-medium leading-[1.25] tracking-[-0.36px] text-[#001a32] sm:text-base md:text-lg md:leading-[1.2] lg:min-h-[84px]">
        What’s your name?
      </p>
    </div>
  );

  return (
    <div
      className={cn(
        "onboarding-page onboarding-page--direction onboarding-page--lite-responsive",
        showBack && "onboarding-page--lite-has-back",
        step === 4 && "onboarding-page--lite-step-confirm",
        showPromptFooter &&
          hasFeedbackVisible &&
          "onboarding-page--lite-mobile-feedback-visible",
      )}
    >
      <LiteChrome showBack={showBack} onBack={showBack ? goBack : undefined} />

      <main className="onboarding-main">
        <div className="lite-onboarding-main-shell flex w-full max-w-[832px] flex-col items-center px-3 pb-6 max-[767px]:grow-0 max-[767px]:justify-start min-[768px]:flex-1 min-[768px]:justify-center min-[400px]:px-4 sm:px-6 sm:pb-8">
          {step === 1 ? (
            <div className="lite-onboarding-step-one-main flex w-full max-w-[832px] flex-col items-center text-center">
              {nameHero}
            </div>
          ) : null}

          {step === 2 ? (
            <div className="lite-onboarding-step-two-main flex w-full max-w-[832px] flex-col items-center text-center">
              <div className="lite-onboarding-step-two-hero flex min-h-[min(260px,42dvh)] w-full max-w-[832px] flex-col items-center justify-center gap-4 md:min-h-[min(300px,45dvh)] md:gap-5 lg:min-h-[300px] lg:gap-[25px]">
                <p className="w-full max-w-[788px] px-1 font-display text-[15px] font-semibold leading-[1.25] tracking-[-0.36px] text-[#001a32] sm:text-base md:text-lg md:leading-[1.2]">
                  Nice to meet you, {firstName}. What do you do right now?
                </p>
                <p className="min-h-0 w-full max-w-[788px] px-1 font-body text-[15px] font-medium leading-[1.25] tracking-[-0.36px] text-[#001a32] sm:text-base md:text-lg md:leading-[1.2] lg:min-h-[84px]">
                  What’s your current role?
                </p>
              </div>
            </div>
          ) : null}

          {step === 3 ? (
            <div className="lite-onboarding-step-three-main flex w-full max-w-[832px] flex-col items-center text-center">
              <div className="lite-onboarding-step-three-shell flex w-full max-w-[832px] flex-col items-center gap-4 md:gap-5 lg:gap-[25px]">
                <p className="w-full max-w-[788px] px-1 font-display text-[15px] font-semibold leading-[1.25] tracking-[-0.36px] text-[#001a32] sm:text-base md:text-lg md:leading-[1.2]">
                  This one’s just between us. No wrong answers—
                </p>
                <p className="flex min-h-0 w-full max-w-[788px] items-center justify-center px-1 font-body text-[15px] font-medium leading-[1.25] tracking-[-0.36px] text-[#001a32] sm:text-base md:text-lg md:leading-[1.2] md:min-h-[30px]">
                  What do you not want to lose in this next move?
                </p>
                <div className="onboarding-option-grid onboarding-lite-priorities-grid w-full">
                  {LITE_NOT_WANT_OPTIONS.map((opt) => (
                    <LiteOptionCard
                      key={opt.id}
                      option={opt}
                      selected={selectedNotWantIds.includes(opt.id)}
                      onToggle={() => {
                        if (prioritiesUiPhase === "typing") {
                          toggleNotWant(opt.id);
                        }
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          ) : null}

          {step === 4 ? (
            <div className="lite-onboarding-step-four-main flex w-full max-w-[832px] flex-col items-center gap-4 md:gap-5 lg:gap-[25px]">
              <p className="lite-onboarding-step-four-heading w-full max-w-[788px] px-2 text-center font-display text-base font-semibold leading-[1.25] tracking-[-0.36px] text-[#001a32] sm:px-3 md:text-lg md:leading-[1.2]">
                Just to confirm— is this the role you&apos;re screening for?
              </p>
              <div className="lite-onboarding-step-four-panel-wrap flex min-h-[min(200px,35dvh)] w-full flex-col items-center justify-center md:min-h-[min(280px,40dvh)] lg:min-h-[300px]">
                <LiteJobConfirmPanel />
              </div>
              <button
                type="button"
                onClick={() => void handleLiteComplete()}
                disabled={liteCompleteBusy}
                className="lite-onboarding-step-four-cta lite-onboarding-step-four-cta--inline flex h-12 w-full max-w-[280px] shrink-0 touch-manipulation items-center justify-center rounded-[9999px] bg-[#001a32] px-4 font-display text-sm font-medium leading-[1.2] text-white transition-colors hover:bg-[#002a4d] enabled:opacity-100 disabled:cursor-not-allowed disabled:opacity-60 sm:h-11 sm:w-[120px] sm:max-w-none sm:px-2"
              >
                {liteCompleteBusy ? "Saving…" : <>Yes, let&apos;s go</>}
              </button>
            </div>
          ) : null}
        </div>
      </main>

      {showPromptFooter ? (
        <div className="onboarding-footer-slot">
          {step === 1 ? (
            <div className="onboarding-lite-footer-column flex w-full flex-col gap-3">
              <div className="onboarding-prompt-stack-wrap">
                <div
                  className={cn(
                    "onboarding-prompt-glow-backdrop",
                    nameUiPhase === "feedback_visible"
                      ? "onboarding-prompt-glow-backdrop--talent-lite-tall"
                      : "onboarding-prompt-glow-backdrop--talent-lite",
                  )}
                  aria-hidden
                />
                <div className="onboarding-prompt-stack-front">
                  <div className="flex w-full flex-col gap-3">
                    {nameUiPhase === "feedback_visible" ? (
                      <div
                        className={cn(
                          "onboarding-lite-feedback-bubble",
                          "onboarding-lite-feedback-bubble--enter",
                        )}
                        aria-live="polite"
                      >
                        <span className="onboarding-lite-feedback-bubble__text">
                          <span className="font-semibold">{nameAckLabel}</span>
                          <span className="font-normal">
                            {" "}
                            – love that. Let&apos;s do this.
                          </span>
                        </span>
                      </div>
                    ) : null}
                    <PromptBar
                      placeholder="Your full name. If its just your first name, that works too."
                      value={draftName}
                      onChange={(v) => {
                        if (nameUiPhase === "typing") setDraftName(v);
                      }}
                      onSubmit={submitNameStep}
                      submitDisabled={
                        !draftName.trim() || nameUiPhase !== "typing"
                      }
                      minRows={2}
                      showGlow={false}
                      talentLiteVisual
                    />
                  </div>
                </div>
              </div>
            </div>
          ) : null}
          {step === 2 ? (
            <div className="onboarding-lite-footer-column flex w-full flex-col gap-3">
              <div className="onboarding-prompt-stack-wrap">
                <div
                  className={cn(
                    "onboarding-prompt-glow-backdrop",
                    roleUiPhase === "feedback_visible"
                      ? "onboarding-prompt-glow-backdrop--talent-lite-tall"
                      : "onboarding-prompt-glow-backdrop--talent-lite",
                  )}
                  aria-hidden
                />
                <div className="onboarding-prompt-stack-front">
                  <div className="flex w-full flex-col gap-3">
                    {roleUiPhase === "feedback_visible" ? (
                      <div
                        className={cn(
                          "onboarding-lite-feedback-bubble",
                          "onboarding-lite-feedback-bubble--enter",
                        )}
                        aria-live="polite"
                      >
                        <span className="onboarding-lite-feedback-bubble__text font-body text-sm font-semibold leading-[1.4] tracking-normal text-[#001a32]">
                          Got it — {roleFeedbackLabel} is a great foundation.
                        </span>
                      </div>
                    ) : null}
                    <PromptBar
                      placeholder="e.g. ICU Nurse, CRC, Medical Assitant, lab Tech..."
                      value={draftRole}
                      onChange={(v) => {
                        if (roleUiPhase === "typing") setDraftRole(v);
                      }}
                      onSubmit={submitRoleStep}
                      submitDisabled={
                        !draftRole.trim() || roleUiPhase !== "typing"
                      }
                      minRows={2}
                      showGlow={false}
                      talentLiteVisual
                    />
                  </div>
                </div>
              </div>
            </div>
          ) : null}
          {step === 3 ? (
            <div className="onboarding-lite-footer-column flex w-full flex-col gap-3">
              <div className="onboarding-prompt-stack-wrap">
                <div
                  className={cn(
                    "onboarding-prompt-glow-backdrop",
                    prioritiesUiPhase === "feedback_visible"
                      ? "onboarding-prompt-glow-backdrop--talent-lite-tall"
                      : "onboarding-prompt-glow-backdrop--talent-lite",
                  )}
                  aria-hidden
                />
                <div className="onboarding-prompt-stack-front">
                  <div className="flex w-full flex-col gap-3">
                    {prioritiesUiPhase === "feedback_visible" ? (
                      <div
                        className={cn(
                          "onboarding-lite-feedback-bubble",
                          "onboarding-lite-feedback-bubble--enter",
                        )}
                        aria-live="polite"
                      >
                        <span className="onboarding-lite-feedback-bubble__text block whitespace-normal break-words text-left font-body text-sm font-semibold leading-[1.4] tracking-normal text-[#001a32]">
                          {prioritiesReviewText}
                        </span>
                      </div>
                    ) : null}
                    <PromptBar
                      placeholder="Or just tell me how you’re feeling.."
                      value={
                        prioritiesUiPhase === "feedback_visible"
                          ? prioritiesReviewText
                          : prioritiesFieldDisplay
                      }
                      onChange={(v) => {
                        if (prioritiesUiPhase === "typing") {
                          handlePrioritiesFieldChange(v);
                        }
                      }}
                      onSubmit={submitPrioritiesStep}
                      submitDisabled={
                        prioritiesUiPhase !== "typing" ||
                        !prioritiesFieldDisplay.trim()
                      }
                      minRows={2}
                      showGlow={false}
                      talentLiteVisual
                    />
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      {step === 4 ? (
        <div className="onboarding-footer-slot">
          <div className="lite-onboarding-step-four-footer flex w-full">
            <button
              type="button"
              onClick={() => void handleLiteComplete()}
              disabled={liteCompleteBusy}
              className="lite-onboarding-step-four-cta lite-onboarding-step-four-cta--footer flex h-12 w-full max-w-[280px] shrink-0 touch-manipulation items-center justify-center rounded-[9999px] bg-[#001a32] px-4 font-display text-sm font-medium leading-[1.2] text-white transition-colors hover:bg-[#002a4d] enabled:opacity-100 disabled:cursor-not-allowed disabled:opacity-60 sm:h-11 sm:w-[120px] sm:max-w-none sm:px-2"
            >
              {liteCompleteBusy ? "Saving…" : <>Yes, let&apos;s go</>}
            </button>
          </div>
        </div>
      ) : null}

      {liteNavLoading ? (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-white/70"
          role="status"
          aria-live="polite"
          aria-busy="true"
        >
          <LoadingState />
        </div>
      ) : null}

      <ScreeningPreflightLiveShell
        preflightOpen={videoResumeOpen}
        setPreflightOpen={setVideoResumeOpen}
        roleTitle={currentRole.trim() || "Your role"}
        firstName={firstName}
        onExitPreflight={handleExitPreflight}
        onExitLiveSession={handleExitLiveSession}
        onNavigateAfterSummary={handleNavigateAfterSummary}
        screeningHubModalClassNames={{
          backdropClassName: "!bg-white !p-0",
          shellClassName:
            "!w-[1092px] !h-[655px] !max-w-[calc(100vw-48px)] !max-h-[calc(100dvh-48px)] !rounded-[24px] !bg-white !p-[40px] !gap-[43px] !shadow-none",
          instructionDescriptionClassName:
            "font-lexend text-xs font-normal leading-tight tracking-[-0.48px] text-[#001a32]",
        }}
      />
    </div>
  );
}
