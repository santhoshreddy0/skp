"use client";

import * as React from "react";
import { Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@app/lib/redux/hooks";
import {
  createSession as createSessionThunk,
  login,
  resendSignupOtp,
  sendSignupOtp,
  verifySignupOtp,
} from "@app/lib/redux/slices/authSlice";
import {
  SIGNUP_VERIFY_OTP_RESUME_PASSWORD_KEY,
  SIGNUP_VERIFY_PENDING_TOKEN_KEY,
} from "@app/lib/auth/signup-verify-storage";
// import { screeningsAPI } from "@app/lib/api/endpoints/screenings"; // moved into resolveAndPersistScreeningRequestId
// import { SCREENING_REQUEST_ID_STORAGE_KEY } from "@app/lib/screening/screening-storage"; // unused after refactor — kept for traceability
import { resolveAndPersistScreeningRequestId } from "@app/lib/screening/screening-storage";
import { store } from "@app/lib/redux/store";
import {
  hasScreeningSignupContextInStorage,
  onboardingHrefWhenScreeningStorage,
  postAuthRedirectPath,
  SCREENING_CTX_STORAGE_KEY,
} from "@app/features/webapp/onboarding/config/talent-onboarding-mode";
import { prepareOnboardingWorkspaceSession } from "@app/features/webapp/onboarding/config/prepare-onboarding-workspace-session";
import toast from "react-hot-toast";

/**
 * Screening follow-up: `localStorage` key `screening_ctx` (set on /auth from email
 * `payload`) holds `slug` and `token`. After email verification, read them and call
 * `POST /screenings/resolve` to obtain `screening_request_id` (e.g. as `sr_id`) for
 * `/video-resume/sessions`.
 */

type Phase = "loading" | "invalid" | "expired" | "resent";
type VerifyErrorKind = "expired" | "invalid" | "wrong_code";

const OTP_DIGITS = 6;
const OTP_PURPOSE = "signup";
const OTP_CALLER_SERVICE = "talent-backend";
const OTP_TEMPLATE_KEY = "auth.talent_signup_otp";

/**
 * One in-flight initial OTP send per normalized email. React Strict Mode remounts
 * the component twice in dev; sharing this promise avoids duplicate POSTs to HTX.
 */
const verifyEmailInitialOtpInflight = new Map<string, Promise<unknown>>();

function secondsUntil(iso: string | null): number {
  if (!iso) return 0;
  const t = new Date(iso).getTime();
  if (!Number.isFinite(t)) return 0;
  return Math.max(0, Math.ceil((t - Date.now()) / 1000));
}

function VerifyEmailShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen w-full bg-white">
      <div className="flex min-h-screen w-full flex-col md:flex-row">
        <div
          className="relative hidden min-h-screen shrink-0 items-center justify-center overflow-hidden md:flex md:min-h-screen"
          style={{
            width: "499px",
            minWidth: "499px",
            background: "#F4F4F4",
            borderRadius: "10px",
          }}
          aria-hidden
        >
          <p className="font-[family-name:var(--font-be-vietnam-pro)] text-[30px] italic leading-[1.4] text-black">
            Visuals
          </p>
        </div>
        <div
          className="h-20 shrink-0 rounded-b-2xl bg-[#DCE1E5] md:hidden"
          aria-hidden
        />
        <div className="flex min-h-0 flex-1 flex-col items-center justify-start overflow-y-auto bg-white px-4 py-6 sm:px-8 sm:py-12 md:justify-center">
          <div
            className="flex w-full flex-col items-center gap-5"
            style={{ maxWidth: "min(100%, 431px)" }}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

const termsFooter = (
  <p className="w-full text-center text-sm font-[family-name:var(--font-be-vietnam-pro)] text-[#001A32]">
    <span className="block leading-[1.4]">By signing up, you agree to our</span>
    <span className="block leading-[1.4]">
      <a href="#" className="underline decoration-solid">
        Terms, Policies and Data Processing Addendum
      </a>
    </span>
  </p>
);

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [phase, setPhase] = React.useState<Phase>("loading");
  const [verifyErrorKind, setVerifyErrorKind] =
    React.useState<VerifyErrorKind | null>(null);
  const [email, setEmail] = React.useState("");
  const [resendBusy, setResendBusy] = React.useState(false);
  const [resendErr, setResendErr] = React.useState<string | null>(null);
  const [cooldownRemaining, setCooldownRemaining] = React.useState(0);
  const [expiresIn, setExpiresIn] = React.useState(0);
  const [code, setCode] = React.useState("");
  const [verifyBusy, setVerifyBusy] = React.useState(false);
  const [attemptMessage, setAttemptMessage] = React.useState<string | null>(
    null,
  );
  const submittedCodeRef = React.useRef<string>("");
  const otpInputRef = React.useRef<HTMLInputElement | null>(null);
  const otpState = useAppSelector((state) => state.auth);
  const remainingAttempts = otpState.otpRemainingAttempts;

  // Inline implementation moved to lib/screening/screening-storage so the
  // login flow (returning screening users) can reuse it. Kept here, commented,
  // as a pointer for traceability.
  //
  // const resolveAndPersistScreeningId = React.useCallback(async () => {
  //   ... see lib/screening/screening-storage:resolveAndPersistScreeningRequestId
  // }, []);
  const resolveAndPersistScreeningId = React.useCallback(
    () => resolveAndPersistScreeningRequestId(),
    [],
  );

  React.useEffect(() => {
    const pending = store.getState().auth.pendingToken;
    if (!pending || typeof sessionStorage === "undefined") return;
    sessionStorage.setItem(SIGNUP_VERIFY_PENDING_TOKEN_KEY, pending);
  }, [otpState.pendingToken]);

  React.useEffect(() => {
    if (typeof sessionStorage !== "undefined") {
      setEmail(sessionStorage.getItem("signup_verify_email") || "");
    }
  }, []);

  const emailFromQuery = (searchParams.get("email") || "").trim();

  React.useEffect(() => {
    const targetEmail = (emailFromQuery || email).trim();
    if (!targetEmail) {
      setVerifyErrorKind("invalid");
      setPhase("invalid");
      return;
    }
    const emailKey = targetEmail.toLowerCase();
    let cancelled = false;

    let sendPromise = verifyEmailInitialOtpInflight.get(emailKey);
    if (!sendPromise) {
      const idempotencyKey = `talent-signup-otp-${targetEmail}-${Date.now()}`;
      const userName = targetEmail.split("@")[0] || "User";
      sendPromise = dispatch(
        sendSignupOtp({
          email: targetEmail,
          purpose: OTP_PURPOSE,
          caller_service: OTP_CALLER_SERVICE,
          notification_template_key: OTP_TEMPLATE_KEY,
          extra_variables: { user_name: userName },
          idempotency_key: idempotencyKey,
        }),
      );
      verifyEmailInitialOtpInflight.set(emailKey, sendPromise);
      void sendPromise.finally(() => {
        verifyEmailInitialOtpInflight.delete(emailKey);
      });
    }

    void (async () => {
      const r = await sendPromise;
      if (cancelled) return;
      if (sendSignupOtp.fulfilled.match(r)) {
        setPhase("resent");
        setResendErr(null);
        // Initial OTP send should not start resend cooldown UI.
        // Cooldown countdown starts only after user clicks "Resend".
        setCooldownRemaining(0);
        setExpiresIn(secondsUntil(r.payload.expires_at));
        return;
      }
      const err = String(
        r && typeof r === "object" && "payload" in r
          ? ((r as { payload?: unknown }).payload ?? "")
          : "",
      );
      if (err.includes("429")) {
        setVerifyErrorKind("expired");
        setPhase("expired");
      } else {
        setVerifyErrorKind("invalid");
        setPhase("invalid");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [dispatch, email, emailFromQuery]);

  React.useEffect(() => {
    if (cooldownRemaining <= 0) return;
    const intervalId = window.setInterval(() => {
      setCooldownRemaining((prev) => {
        if (prev <= 1) return 0;
        return prev - 1;
      });
    }, 1000);
    return () => {
      window.clearInterval(intervalId);
    };
  }, [cooldownRemaining]);

  React.useEffect(() => {
    if (expiresIn <= 0) return;
    const intervalId = window.setInterval(() => {
      setExpiresIn((prev) => {
        if (prev <= 1) return 0;
        return prev - 1;
      });
    }, 1000);
    return () => {
      window.clearInterval(intervalId);
    };
  }, [expiresIn]);

  const handleVerify = async () => {
    const trimmedEmail = (emailFromQuery || email).trim();
    if (!trimmedEmail || code.length !== OTP_DIGITS) return;
    setVerifyBusy(true);
    setResendErr(null);
    setAttemptMessage(null);
    const r = await dispatch(
      verifySignupOtp({
        email: trimmedEmail,
        purpose: OTP_PURPOSE,
        caller_service: OTP_CALLER_SERVICE,
        code,
      }),
    );
    setVerifyBusy(false);
    if (verifySignupOtp.fulfilled.match(r)) {
      if (!r.payload.verified) {
        setVerifyErrorKind("wrong_code");
        setPhase("invalid");
        if (typeof r.payload.remaining_attempts === "number") {
          setAttemptMessage(
            `${r.payload.remaining_attempts} attempt(s) remaining.`,
          );
        }
        return;
      }
      const pendingToken =
        store.getState().auth.pendingToken ||
        (typeof sessionStorage !== "undefined"
          ? sessionStorage.getItem(SIGNUP_VERIFY_PENDING_TOKEN_KEY)
          : null);
      if (pendingToken) {
        if (typeof sessionStorage !== "undefined") {
          sessionStorage.removeItem(SIGNUP_VERIFY_OTP_RESUME_PASSWORD_KEY);
        }
        await dispatch(
          createSessionThunk({
            idToken: pendingToken,
            rememberMe: false,
          }),
        );
        // Keep SIGNUP_VERIFY_PENDING_TOKEN_KEY in sessionStorage after session-login.
        // Email/password signup never creates a Firebase *client* session, so intake
        // /api/v1/prompt-bar/sessions/init still needs this JWT in Authorization
        // when the session cookie is not sent (e.g. cross-origin API URL). Cleared on logout.
      } else if (typeof sessionStorage !== "undefined") {
        const resumePwd = sessionStorage.getItem(
          SIGNUP_VERIFY_OTP_RESUME_PASSWORD_KEY,
        );
        if (resumePwd && trimmedEmail) {
          const loginResult = await dispatch(
            login({
              email: trimmedEmail,
              password: resumePwd,
            }),
          );
          if (login.fulfilled.match(loginResult)) {
            sessionStorage.removeItem(SIGNUP_VERIFY_OTP_RESUME_PASSWORD_KEY);
            const token = store.getState().auth.pendingToken;
            if (token) {
              await dispatch(
                createSessionThunk({
                  idToken: token,
                  rememberMe: false,
                }),
              );
            }
          }
        }
      }
      // After session-login, create workspace_session_id for ALL post-verify
      // flows — organic AND screening. Per platform spec, the workspace is
      // the runtime container for every interaction once the user is
      // authenticated; the prior `!hasScreeningSignupContextInStorage()`
      // short-circuit was wrong (kept commented for traceability).
      //
      // if (!onboardingDone && !hasScreeningSignupContextInStorage()) {
      //   ...workspace init...
      // }
      const wsResult = await prepareOnboardingWorkspaceSession();
      if (!wsResult.ok) {
        console.warn(
          "[verify-email] prepareOnboardingWorkspaceSession failed",
          wsResult.error,
        );
        toast.error(
          "Workspace not ready — some features may be unavailable. Please retry from the menu.",
        );
      }
      await resolveAndPersistScreeningId();
      const onboardingDoneAfterScreening =
        store.getState().auth.hasCompletedOnboarding;
      if (
        hasScreeningSignupContextInStorage() &&
        !onboardingDoneAfterScreening
      ) {
        router.replace(onboardingHrefWhenScreeningStorage());
        return;
      }
      router.replace(postAuthRedirectPath(onboardingDoneAfterScreening));
      return;
    }
    setVerifyErrorKind("wrong_code");
    setPhase("invalid");
    const msg =
      typeof r.payload === "string" ? r.payload : "Invalid or expired code";
    setResendErr(msg);
  };

  React.useEffect(() => {
    if (code.length !== OTP_DIGITS) {
      submittedCodeRef.current = "";
      return;
    }
    if (submittedCodeRef.current === code) return;
    submittedCodeRef.current = code;
    void handleVerify();
  }, [code]);

  const handleResend = async () => {
    const em = email.trim();
    if (!em) {
      setResendErr("Open the sign-up page and enter your email to resend.");
      return;
    }
    setResendErr(null);
    setResendBusy(true);
    try {
      const userName = em.split("@")[0] || "User";
      const r = await dispatch(
        resendSignupOtp({
          email: em,
          purpose: OTP_PURPOSE,
          caller_service: OTP_CALLER_SERVICE,
          notification_template_key: OTP_TEMPLATE_KEY,
          extra_variables: { user_name: userName },
        }),
      );
      if (resendSignupOtp.rejected.match(r)) {
        const msg =
          typeof r.payload === "string" ? r.payload : "Could not resend.";
        setResendErr(msg);
        if (msg.includes("429")) {
          setVerifyErrorKind("expired");
          setPhase("expired");
        }
        return;
      }
      setCooldownRemaining(secondsUntil(r.payload.resend_available_at));
      setExpiresIn(secondsUntil(r.payload.expires_at));
      setPhase("resent");
    } catch (e) {
      const msg =
        e && typeof e === "object" && "response" in e
          ? String(
              (e as { response?: { data?: { detail?: string } } }).response
                ?.data?.detail ?? "",
            )
          : "";
      setResendErr(msg || "Could not resend.");
    } finally {
      setResendBusy(false);
    }
  };

  if (phase === "loading") {
    return (
      <VerifyEmailShell>
        <div className="flex w-full flex-col items-center px-11">
          <img
            src="/Logo_PIVOTOR.png"
            alt="Pivotor"
            style={{ width: "130px", height: "40px" }}
          />
        </div>
        <p className="font-[family-name:var(--font-be-vietnam-pro)] text-sm text-[#001A32]">
          Verifying your email…
        </p>
      </VerifyEmailShell>
    );
  }

  const toastTone =
    phase === "invalid" || phase === "expired"
      ? {
          background: "#F8E3E3",
          borderColor: "#E45E5E",
        }
      : {
          background: "#F3FFFE",
          borderColor: "#46E9D9",
        };
  const toastTitle =
    phase === "expired"
      ? "Code expired"
      : phase === "invalid" && verifyErrorKind === "wrong_code"
        ? "Incorrect code"
        : "We've emailed you a code";
  const toastBody =
    phase === "expired"
      ? "Your code has expired. Request a new code and try again."
      : phase === "invalid" && verifyErrorKind === "wrong_code"
        ? `That code is incorrect.${remainingAttempts != null ? ` ${remainingAttempts} attempt(s) remaining.` : ""}`
        : `We sent a 6-digit code to [${email || "you@yourcompany.com"}].\n\nIf you don’t see the email, check your spam or junk folder.`;

  return (
    <VerifyEmailShell>
      <div className="flex w-full flex-col items-center px-11">
        <img
          src="/Logo_PIVOTOR.png"
          alt="Pivotor"
          style={{ width: "90px", height: "28px" }}
        />
      </div>
      <div
        className="w-full max-w-[430px]"
        style={{
          background: toastTone.background,
          border: `1px solid ${toastTone.borderColor}`,
          borderRadius: "8px",
          padding: "12px 18px",
          textAlign: "center",
        }}
      >
        <p
          className="font-[family-name:var(--font-lexend)] text-xs font-bold text-[#001A32]"
          style={{ letterSpacing: "-0.02em" }}
        >
          {toastTitle}
        </p>
        <p className="mt-2 whitespace-pre-line font-[family-name:var(--font-be-vietnam-pro)] text-xs font-medium leading-[1.4] text-[#001A32]">
          {toastBody}
        </p>
      </div>
      <div className="relative mt-1 flex w-full max-w-[430px] flex-col gap-3">
        <div
          className="relative flex w-full items-start justify-between gap-2"
          onClick={() => otpInputRef.current?.focus()}
          role="group"
          aria-label="Verification code input"
        >
          <input
            ref={otpInputRef}
            value={code}
            onChange={(e) =>
              setCode(e.target.value.replace(/\D/g, "").slice(0, OTP_DIGITS))
            }
            inputMode="numeric"
            maxLength={OTP_DIGITS}
            autoFocus
            className="absolute inset-0 z-10 h-full w-full cursor-text opacity-0"
            aria-label="Verification code"
          />
          {Array.from({ length: OTP_DIGITS }).map((_, idx) => {
            const char = code[idx] ?? "";
            const isActive = idx === code.length && code.length < OTP_DIGITS;
            return (
              <div
                key={`otp-slot-${idx}`}
                className="flex h-[72px] w-16 items-center justify-center rounded-lg border bg-white"
                style={{ borderColor: isActive ? "#001A32" : "#CBCBCB" }}
              >
                <span className="text-lg leading-[1.2] tracking-[-0.02em] text-[#001A32]">
                  {char || ""}
                </span>
              </div>
            );
          })}
        </div>
        {verifyBusy ? (
          <p className="text-center text-xs text-[#6E6E6E]">
            Verifying code...
          </p>
        ) : null}
        {attemptMessage ? (
          <p className="text-center text-xs text-[#001A32]">{attemptMessage}</p>
        ) : null}
        {resendErr ? (
          <p className="text-center text-xs text-[color:var(--text-danger,#A41414)]">
            {resendErr}
          </p>
        ) : null}
      </div>
      <p className="w-full text-center text-sm font-[family-name:var(--font-be-vietnam-pro)] text-[#001A32]">
        <span className="leading-[1.4]">Didn&apos;t receive an email? </span>
        {cooldownRemaining > 0 ? (
          <span className="leading-[1.4]">{cooldownRemaining}s</span>
        ) : (
          <button
            type="button"
            disabled={resendBusy}
            onClick={() => void handleResend()}
            className="underline decoration-solid disabled:opacity-50"
          >
            Resend
          </button>
        )}
      </p>
      {termsFooter}
    </VerifyEmailShell>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-white">
          <p className="text-sm text-[#001A32]">Loading…</p>
        </div>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}
