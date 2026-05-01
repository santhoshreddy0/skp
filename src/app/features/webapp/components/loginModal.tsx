"use client";

import * as React from "react";
import { authAPI } from "@app/lib/api/endpoints/auth";
import {
  FORGOT_PASSWORD_INVALID_EMAIL_MESSAGE,
  isEmailNotVerifiedMessage,
  isNoAccountError,
  isValidEmailFormat,
  parseResetRequiresVerificationDetail,
} from "@app/lib/authErrors";
import { buildLinkedInOAuthState } from "@app/lib/linkedinOAuth";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { useAuth } from "@app/lib/hooks/useAuth";
import { useSignup } from "./signupModal";
// import { authAPI } from "@app/lib/api/endpoints/auth";
import {
  getAuth,
  // sendPasswordResetEmail,
  verifyPasswordResetCode,
  confirmPasswordReset,
} from "firebase/auth";
import { store } from "@app/lib/redux/store";
import { postAuthRedirectPath } from "@app/features/webapp/onboarding/config/talent-onboarding-mode";
import { prepareOnboardingWorkspaceSession } from "@app/features/webapp/onboarding/config/prepare-onboarding-workspace-session";
import { Logo } from "@components/ui/Logo";
import { useForm } from "../../../../hooks/useForm";
import { FormField, FormGlobalError, Input } from "@components/ui/FormField";
import { PRESETS } from "@lib/validation";
import type { FormSchema } from "@lib/validation";

type LoginStep = 0 | 1 | 2 | 3 | 4 | 5 | 6;

const LOGIN_FORM_SCHEMA: FormSchema<{
  email: string;
  password: string;
  rememberMe: boolean;
}> = {
  email: PRESETS.email,
  password: PRESETS.password,
};

type LoginCtx = {
  isOpen: boolean;
  open: () => void;
  close: () => void;
};

const LoginCtx = React.createContext<LoginCtx | null>(null);

export function LoginProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = React.useState(false);

  const open = React.useCallback(() => setIsOpen(true), []);
  const close = React.useCallback(() => setIsOpen(false), []);

  const value = React.useMemo(
    () => ({ isOpen, open, close }),
    [isOpen, open, close],
  );

  return <LoginCtx.Provider value={value}>{children}</LoginCtx.Provider>;
}

export function useLogin() {
  const ctx = React.useContext(LoginCtx);
  if (!ctx) {
    throw new Error("useLogin must be used inside <LoginProvider>");
  }
  return ctx;
}

/** Handles URL params to auto-open login modal (e.g., after password reset link) */
export function LoginUrlHandler() {
  const { open } = useLogin();

  React.useEffect(() => {
    if (typeof window === "undefined") return;

    const params = new URLSearchParams(window.location.search);
    const mode = params.get("mode");
    const openLogin = params.get("openLogin");

    // Only open modal if explicitly requested
    if (mode === "resetPassword" && openLogin === "true") {
      open();
    }
  }, [open]);

  return null;
}

/** Renders the login modal via portal */
export function LoginRoot() {
  const { isOpen, close } = useLogin();
  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[1001] flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/40"
        onClick={close}
        aria-hidden
      />
      <LoginModal onClose={close} />
    </div>,
    document.body,
  );
}

function LoginModal({ onClose }: { onClose: () => void }) {
  const { open: openSignup } = useSignup();
  const router = useRouter();
  const { login, loginWithGoogle, isLoading, error, createSession } = useAuth();

  const [step, setStep] = React.useState<LoginStep>(0);
  const [isOAuthLoading, setIsOAuthLoading] = React.useState(false);
  const [use1920Style, setUse1920Style] = React.useState(false);
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);
  const [resetEmailSent, setResetEmailSent] = React.useState(false);
  const [forgotPasswordEmailError, setForgotPasswordEmailError] =
    React.useState<string | null>(null);
  const skipValidationForSignupRef = React.useRef(false);

  const loginForm = useForm({
    initialValues: { email: "", password: "", rememberMe: false },
    schema: LOGIN_FORM_SCHEMA,
    validateOnBlur: false,
    onSubmit: async (values) => {
      const trimmedEmail = String(values.email).trim();
      const result = await login({
        email: trimmedEmail,
        password: String(values.password),
      });
      if (result.type && result.type.includes("rejected")) {
        const message = (result.payload as string) || error || "Login failed";
        if (isEmailNotVerifiedMessage(message)) {
          onClose();
          router.push(
            `/auth/verify-email?email=${encodeURIComponent(trimmedEmail)}`,
          );
          return;
        }
        if (isNoAccountError(message)) {
          onClose();
          router.push(`/signup?email=${encodeURIComponent(trimmedEmail)}`);
          return;
        }
        throw new Error(message);
      }
      const authState = store.getState().auth;
      const hasCompletedOnboarding = authState.hasCompletedOnboarding;
      try {
        const sessionResult = await createSession(!!values.rememberMe);
        if (
          sessionResult &&
          typeof sessionResult === "object" &&
          "type" in sessionResult &&
          String(sessionResult.type).includes("rejected")
        ) {
          throw new Error("Session creation failed, please retry login.");
        }
        await prepareOnboardingWorkspaceSession();
        if (!hasCompletedOnboarding) {
          onClose();
          router.push(postAuthRedirectPath(false));
          return;
        }
        onClose();
        router.push(postAuthRedirectPath(true));
      } catch (sessionErr: unknown) {
        console.error("Session creation failed:", sessionErr);
        throw new Error("Session creation failed, please retry login.");
      }
    },
  });
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const {
    values,
    errors,
    touched,
    formError,
    handleChange,
    handleBlur,
    handleSubmit,
    setFieldValue,
    reset: resetLoginForm,
  } = loginForm;

  const handleBlurLogin = React.useCallback(
    (
      e: React.FocusEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >,
    ) => {
      if (skipValidationForSignupRef.current) {
        skipValidationForSignupRef.current = false;
        return;
      }
      handleBlur(e);
    },
    [handleBlur],
  );

  const email = values.email;
  const password = values.password;
  const rememberMe = !!values.rememberMe;
  const showStayLoggedIn = Boolean(email?.trim() && password);

  React.useEffect(() => {
    const checkScreenSize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      // Only use 1920 style when width >= 1440px AND height >= 920px
      setUse1920Style(width >= 1440 && height >= 920);
    };
    checkScreenSize();
    window.addEventListener("resize", checkScreenSize);
    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);

  // const [confirmPassword, setConfirmPassword] = React.useState("");
  // const [showPassword, setShowPassword] = React.useState(false);
  // const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);
  // const [resetEmailSent, setResetEmailSent] = React.useState(false);

  // Password validation state
  const [hasUppercase, setHasUppercase] = React.useState(false);
  const [hasLowercase, setHasLowercase] = React.useState(false);
  const [hasNumber, setHasNumber] = React.useState(false);
  const [hasMinLength, setHasMinLength] = React.useState(false);

  // Add desktop CSS class definition
  React.useEffect(() => {
    const style = document.createElement("style");
    style.textContent = `
      /* 1920 style: only when width >= 1440px AND height >= 920px */
      @media (min-width: 1440px) and (min-height: 920px) {
        .desktop\\:h-\\[200px\\] {
          height: 200px;
        }
        .desktop\\:h-\\[250px\\] {
          height: 250px;
        }
        .desktop\\:h-\\[18px\\] {
          height: 18px;
        }
        .desktop\\:w-\\[377px\\] {
          width: 377px;
        }
        .desktop\\:h-12 {
          height: 3rem;
        }
        .desktop\\:w-12 {
          width: 3rem;
        }
        .desktop\\:mt-2 {
          margin-top: 0.5rem;
        }
        .desktop\\:mt-\\[24px\\] {
          margin-top: 24px;
        }
        .desktop\\:px-12 {
          padding-left: 3rem;
          padding-right: 3rem;
        }
        .desktop\\:pt-12 {
          padding-top: 3rem;
        }
        .desktop\\:pb-12 {
          padding-bottom: 3rem;
        }
        .desktop\\:right-12 {
          right: 3rem;
        }
        .desktop\\:top-12 {
          top: 3rem;
        }
        .desktop\\:w-9 {
          width: 2.25rem;
        }
        .desktop\\:h-9 {
          height: 2.25rem;
        }
        .desktop\\:max-w-\\[500px\\] {
          max-width: 500px;
        }
        .desktop\\:gap-\\[20px\\] {
          gap: 20px;
        }
        .desktop\\:gap-\\[16px\\] {
          gap: 16px;
        }
        .desktop\\:mt-\\[20px\\] {
          margin-top: 20px;
        }
        .desktop\\:h-\\[56px\\] {
          height: 56px;
        }
        .desktop\\:left-\\[17px\\] {
          left: 17px;
        }
        .desktop\\:text-\\[16px\\] {
          font-size: 16px;
        }
        .desktop\\:text-\\[14px\\] {
          font-size: 14px;
        }
        .desktop\\:h-\\[64px\\] {
          height: 64px;
        }
        .desktop\\:text-\\[18px\\] {
          font-size: 18px;
        }
        .desktop\\:w-\\[1280px\\] {
          width: 1280px;
        }
        .desktop\\:w-\\[720px\\] {
          width: 720px;
        }
        .desktop\\:h-\\[780px\\] {
          height: 780px;
        }
        .desktop\\:h-\\[880px\\] {
          height: 880px;
        }
        .desktop\\:pb-3 {
          padding-bottom: 0.75rem;
        }
        .desktop\\:pt-3 {
          padding-top: 0.75rem;
        }
        .desktop\\:text-3xl {
          font-size: 1.875rem;
          line-height: 2.25rem;
        }
        .desktop\\:rounded-\\[24px\\] {
          border-radius: 24px;
        }
        .desktop\\:inline {
          display: inline;
        }
        .desktop\\:hidden {
          display: none;
        }
      }

      /* Force 1440 style: hide 2xl elements and show non-2xl elements */
      .force-1440-style .hidden.\\32xl\\:inline,
      .force-1440-style .hidden.\\32xl\\:flex,
      .force-1440-style .hidden.\\32xl\\:block {
        display: none !important;
      }
      .force-1440-style .\\32xl\\:hidden {
        display: initial !important;
      }
    `;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  React.useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const mode = query.get("mode");

    if (mode === "resetPassword") {
      setStep(3); // jump directly to reset password form
    }
  }, []);

  // Handle Google login
  async function handleGoogleLogin() {
    setIsOAuthLoading(true);
    console.log("🔵 [1] Google login (modal): Starting");

    try {
      const result = await loginWithGoogle({ loginOnly: true });
      console.log("🔵 [2] Google login result:", result);

      if (result && "type" in result && result.type === "cancelled") {
        console.log("🟡 [3] User cancelled");
        setIsOAuthLoading(false);
        return;
      }

      if (result && "type" in result && result.type.includes("fulfilled")) {
        const authState = store.getState().auth;
        console.log("🔵 [4] Auth state after Google login:", authState);
        console.log(
          "🔵 [5] hasCompletedOnboarding:",
          authState.hasCompletedOnboarding,
        );
        console.log("🔵 [6] pendingToken exists:", !!authState.pendingToken);

        console.log("🔵 [8] Creating session...");
        try {
          const sessionResult = await createSession(true);
          if (
            sessionResult &&
            typeof sessionResult === "object" &&
            "type" in sessionResult &&
            String(sessionResult.type).includes("rejected")
          ) {
            throw new Error("Session creation failed, please retry login.");
          }
          await prepareOnboardingWorkspaceSession();
          if (!authState.hasCompletedOnboarding) {
            console.log("🟡 [7] Onboarding incomplete, redirecting");
            onClose();
            router.push(postAuthRedirectPath(false));
            return;
          }
          console.log("✅ [9] Session created, redirecting");
          onClose();
          router.push(postAuthRedirectPath(true));
        } catch (sessionErr) {
          console.error("🔴 [9] Session creation failed:", sessionErr);
        }
      } else if (
        result &&
        "type" in result &&
        result.type.includes("rejected")
      ) {
        const payload = "payload" in result ? result.payload : undefined;
        console.log("🔴 [10] Google login rejected:", payload);
        alert("Google sign-in failed. Please try again.");
      }
    } catch (err: unknown) {
      console.error("🔴 Google login error:", err);
      alert("Google login failed. Please try again.");
    } finally {
      setIsOAuthLoading(false);
    }
  }

  // Handle LinkedIn login
  function handleLinkedInLogin() {
    const clientId = process.env.NEXT_PUBLIC_LINKEDIN_CLIENT_ID;
    const redirectUri = `${window.location.origin}/auth/linkedin/callback`;
    const state = buildLinkedInOAuthState("login", "modal");

    sessionStorage.setItem("linkedin_oauth_state", state);
    sessionStorage.setItem("linkedin_login_flow", "true"); // 🔥 Mark as login
    sessionStorage.setItem("linkedin_login_source", "modal"); // 🔥 Track source

    const authUrl =
      `https://www.linkedin.com/oauth/v2/authorization?` +
      `response_type=code&` +
      `client_id=${clientId}&` +
      `redirect_uri=${encodeURIComponent(redirectUri)}&` +
      `state=${encodeURIComponent(state)}&` +
      `scope=${encodeURIComponent("openid profile email")}`;

    window.location.href = authUrl;
  }

  // Handle forgot password
  async function handleForgotPassword() {
    const trimmed = String(email ?? "").trim();
    if (!trimmed) {
      setForgotPasswordEmailError("Please enter your email");
      return;
    }
    if (!isValidEmailFormat(trimmed)) {
      setForgotPasswordEmailError(FORGOT_PASSWORD_INVALID_EMAIL_MESSAGE);
      return;
    }
    setForgotPasswordEmailError(null);
    setIsSubmitting(true);

    try {
      await authAPI.password_reset(trimmed, "modal");
      setResetEmailSent(true);
    } catch (err: unknown) {
      const detail =
        err &&
        typeof err === "object" &&
        "response" in err &&
        (err as { response?: { data?: { detail?: unknown } } }).response?.data
          ?.detail;
      if (detail === "RESET_EMAIL_NOT_FOUND") {
        setForgotPasswordEmailError(
          "Account with the email not found. Please signup.",
        );
      } else {
        const parsed = parseResetRequiresVerificationDetail(detail);
        if (parsed.matched) {
          const verifyEmail = (parsed.emailHint || trimmed).trim();
          if (typeof sessionStorage !== "undefined") {
            sessionStorage.setItem("signup_verify_email", verifyEmail);
          }
          onClose();
          router.push("/auth?email_verify_required=1");
        } else {
          alert("Failed to send reset email. Please try again.");
        }
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  // ----------------------------
  // 2️⃣ Password validation
  // ----------------------------
  React.useEffect(() => {
    const uppercase = /[A-Z]/.test(password);
    const lowercase = /[a-z]/.test(password);
    const number = /[0-9]/.test(password);
    const minLength = password.length >= 8;

    setHasUppercase(uppercase);
    setHasLowercase(lowercase);
    setHasNumber(number);
    setHasMinLength(minLength);
  }, [password]);

  // ----------------------------
  // 3️⃣ Reset password (Firebase + backend)
  // ----------------------------

  async function handleResetPassword() {
    if (!password) {
      alert("Please provide the password.");
      return;
    }
    if (!confirmPassword) {
      alert("Please confirm your password.");
      return;
    }
    if (password !== confirmPassword) return alert("Passwords do not match");
    if (!hasUppercase || !hasLowercase || !hasNumber || !hasMinLength) {
      return alert("Password does not meet requirements");
    }

    const query = new URLSearchParams(window.location.search);
    const oobCode = query.get("oobCode");
    if (!oobCode) return alert("Invalid reset link");

    setIsSubmitting(true);

    try {
      // Call your backend API directly - it handles both Firebase and DB update
      await authAPI.password_reset_confirm(oobCode, password);

      alert("Password reset successfully! You can now log in.");

      // Clear URL params
      const url = new URL(window.location.href);
      url.searchParams.delete("mode");
      url.searchParams.delete("oobCode");
      url.searchParams.delete("apiKey");
      url.searchParams.delete("lang");
      window.history.replaceState({}, document.title, url.toString());

      // Reset form and go back to login
      setStep(1);
      setFieldValue("password", "");
      setConfirmPassword("");
    } catch (err: unknown) {
      // Check if it's an invalid code error
      if (err instanceof Error && err.message.includes("invalid")) {
        alert(
          "This reset link is invalid or has expired. Please request a new one.",
        );
        setStep(2); // Go back to forgot password
      } else {
        alert(err instanceof Error ? err.message : "Failed to reset password.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  function StepHeader() {
    const title =
      step === 0
        ? "Welcome back!"
        : step === 1
          ? "Welcome back!"
          : step === 2
            ? "Reset Your Password"
            : step === 6
              ? "All done!"
              : "Set a new password";

    const sub =
      step === 0
        ? "Sign in to continue your personalized career journey."
        : step === 1
          ? "Sign in to continue your personalized career journey."
          : step === 2
            ? "Enter your email and we'll send you a link to reset your password."
            : step === 6
              ? "Your password has been reset."
              : "";

    return (
      <div
        className={`relative ${
          step >= 2
            ? "px-9 pt-9 pb-3 desktop:px-12 desktop:pt-12 desktop:pb-3"
            : step < 2
              ? "px-9 pt-9 pb-0 desktop:px-12 desktop:pt-12"
              : "px-6 pt-6 pb-4"
        }`}
      >
        <button
          className={`absolute text-gray-500 hover:text-gray-700 ${
            step >= 2
              ? "right-9 top-9 desktop:right-12 desktop:top-12 w-8 h-8 desktop:w-9 desktop:h-9"
              : step < 2
                ? "right-9 top-9 w-8 h-8 desktop:right-12 desktop:top-12 desktop:w-9 desktop:h-9"
                : "right-6 top-6"
          } flex items-center justify-center text-2xl desktop:text-3xl font-light`}
          onClick={onClose}
          aria-label="Close"
        >
          ✕
        </button>
        {/* Logo - absolute positioned so size changes don't affect other elements */}
        <Logo variant="light" className="h-14 w-14 desktop:h-16 desktop:w-16" />
      </div>
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Login"
      className={`relative z-[1000] bg-white shadow-xl flex flex-col overflow-hidden ${
        !use1920Style ? "force-1440-style" : ""
      } ${
        step >= 2
          ? "w-[480px] max-h-[90vh] h-[560px] desktop:w-[720px] desktop:h-[780px] rounded-2xl"
          : "w-[960px] h-[720px] max-h-[90vh] rounded-[16px] desktop:w-[1280px] desktop:h-[880px] desktop:rounded-[24px]"
      }`}
    >
      {/* Loading overlay */}
      {(isSubmitting || isLoading || isOAuthLoading) && (
        <div className="absolute inset-0 z-[9999] flex items-center justify-center bg-white/80">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-teal-500 border-t-transparent" />
        </div>
      )}

      {/* Header with logo and close button */}
      <StepHeader />

      {/* Body with flex-1 to take remaining space */}
      <div
        className={`flex-1 flex flex-col relative overflow-hidden ${
          step >= 2
            ? "px-9 pt-3 pb-9 desktop:px-12 desktop:pt-3 desktop:pb-12"
            : step === 1
              ? "px-9 pb-6 desktop:px-12"
              : "px-6 pb-6"
        }`}
      >
        {/* Content area with flex-1 and overflow */}
        <div
          className={`flex-1 overflow-y-auto relative z-10 pb-1 ${step === 0 || step === 1 ? "flex flex-col justify-center" : ""}`}
        >
          {/* Steps 0 and 1 without background wrapper */}
          {step === 0 && (
            <div className="mx-auto w-full max-w-[500px] flex flex-col items-center justify-center">
              {/* Title and subtitle for step 0 - moved here for vertical centering */}
              <div className="text-center">
                <h3 className="font-semibold whitespace-nowrap font-[family-name:var(--font-lexend)] text-[24px] text-text-primary leading-normal">
                  <span className="desktop:hidden">Welcome back!</span>
                  <span className="hidden desktop:inline text-[32px]">
                    Welcome back!
                  </span>
                </h3>
                <p className="mt-2 desktop:max-w-full text-center whitespace-nowrap h-[18px] font-[family-name:var(--font-be-vietnam-pro)] text-[14px] font-normal text-text-tertiary leading-normal">
                  Sign in to continue your personalized career journey.
                </p>
              </div>
              {/* Career path graphic - Desktop: 250px h, 377px w | Laptop: 200px h, 302px w */}
              <div className="flex h-[200px] desktop:h-[250px] w-[302px] desktop:w-[377px] items-center justify-center relative mt-[16px] desktop:mt-[24px] overflow-hidden">
                <img
                  src="/Career_Path.svg"
                  alt="Career Path"
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="flex flex-col gap-[24px] items-center w-full mt-[16px] desktop:mt-[24px]">
                {/* OAuth buttons - Desktop: 56px h, 16px text | Laptop: 44px h, 14px text */}
                <div className="flex flex-col gap-[16px] desktop:gap-[16px] items-start w-full">
                  {/* Google Button */}
                  <button
                    onClick={handleGoogleLogin}
                    disabled={isOAuthLoading}
                    className="w-full bg-white border border-border-brand rounded-[12px] h-[44px] desktop:h-[56px] relative disabled:opacity-50 disabled:cursor-not-allowed transition-colors hover:bg-gray-50"
                  >
                    <span className="absolute left-[15px] desktop:left-[17px] top-1/2 -translate-y-1/2">
                      <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24">
                        <path
                          fill="var(--color-text-primary)"
                          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                        />
                        <path
                          fill="var(--color-text-primary)"
                          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                        />
                        <path
                          fill="var(--color-text-primary)"
                          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                        />
                        <path
                          fill="var(--color-text-primary)"
                          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                        />
                      </svg>
                    </span>
                    <span className="absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 desktop:text-[16px] font-[family-name:var(--font-be-vietnam-pro)] text-[14px] font-medium text-text-primary">
                      {isOAuthLoading ? "Connecting..." : "Google"}
                    </span>
                  </button>

                  {/* LinkedIn Button */}
                  <button
                    onClick={handleLinkedInLogin}
                    disabled={isOAuthLoading}
                    className="w-full bg-white border border-border-brand rounded-[12px] h-[44px] desktop:h-[56px] relative disabled:opacity-50 disabled:cursor-not-allowed transition-colors hover:bg-gray-50"
                  >
                    <span className="absolute left-[15px] desktop:left-[17px] top-1/2 -translate-y-1/2">
                      <svg
                        className="h-[18px] w-[18px]"
                        viewBox="0 0 24 24"
                        fill="var(--color-text-primary)"
                      >
                        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                      </svg>
                    </span>
                    <span className="absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 desktop:text-[16px] font-[family-name:var(--font-be-vietnam-pro)] text-[14px] font-medium text-text-primary">
                      LinkedIn
                    </span>
                  </button>
                </div>

                {/* OR divider - Desktop: 18px h | Laptop: 15px h */}
                <div className="relative w-full h-[15px] desktop:h-[18px]">
                  <div className="absolute inset-0 flex items-center">
                    <div className="flex-1 h-px bg-gray-200" />
                  </div>
                  <div className="relative flex justify-center h-full items-center">
                    <span className="bg-white px-2 desktop:text-[14px] font-[family-name:var(--font-be-vietnam-pro)] text-[12px] font-medium text-[#878787]">
                      OR
                    </span>
                  </div>
                </div>

                {/* Email button - Desktop: 64px h, 18px text | Laptop: 48px h, 16px text */}
                <div className="w-full flex flex-col gap-[16px] desktop:gap-[16px] items-center">
                  <button
                    onClick={() => setStep(1)}
                    className="w-full bg-background-brand rounded-[12px] h-[48px] desktop:h-[64px] flex items-center justify-center px-[42px] disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-text-primary"
                  >
                    <span className="desktop:text-[18px] font-[family-name:var(--font-lexend)] text-[16px] font-medium">
                      Sign in with email
                    </span>
                  </button>

                  {/* Sign up link */}
                  <p className="font-[family-name:var(--font-be-vietnam-pro)] text-[14px] font-medium text-text-primary">
                    New to Talentix?{" "}
                    <button
                      type="button"
                      className="underline hover:text-gray-900"
                      onMouseDown={() => {
                        skipValidationForSignupRef.current = true;
                        resetLoginForm();
                      }}
                      onClick={() => {
                        onClose();
                        openSignup();
                      }}
                    >
                      Sign up for free
                    </button>
                  </p>
                </div>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="mx-auto w-full max-w-[500px] flex flex-col items-center">
              {/* Title and subtitle for step 1 */}
              <div className="text-center w-full">
                <h3 className="font-semibold text-text-primary leading-normal font-[family-name:var(--font-lexend)]">
                  <span className="block desktop:hidden text-[24px]">
                    Welcome back!
                  </span>
                  <span className="hidden desktop:block text-[32px]">
                    Welcome back!
                  </span>
                </h3>
                <p className="mt-2 h-[18px] font-[family-name:var(--font-be-vietnam-pro)] text-[14px] font-normal text-text-tertiary leading-normal">
                  Sign in to continue your personalized career journey.
                </p>
              </div>

              {/* Career path graphic */}
              <div className="flex h-[200px] desktop:h-[250px] w-[302px] desktop:w-[377px] items-center justify-center relative mt-[16px] desktop:mt-[24px] rounded-xl overflow-hidden">
                <img
                  src="/Career_Path.svg"
                  alt="Career Path"
                  className="w-full h-full object-contain"
                />
              </div>

              {/* Login form */}
              <form
                className="flex flex-col w-full mt-[16px] desktop:mt-[24px]"
                onSubmit={handleSubmit}
              >
                <div className="flex flex-col gap-[24px]">
                  <FormField
                    label="Email"
                    name="email"
                    error={errors.email}
                    touched={touched.email}
                    required
                    className="flex flex-col gap-[4px]"
                  >
                    <Input
                      type="email"
                      name="email"
                      value={email}
                      onChange={handleChange}
                      onBlur={handleBlurLogin}
                      placeholder="name@example.com"
                      hasError={!!(touched.email && errors.email)}
                      className="rounded-lg h-[44px] desktop:h-[56px] text-[12px] desktop:text-[14px] px-[16px]"
                    />
                  </FormField>

                  <FormField
                    label="Password"
                    name="password"
                    error={errors.password}
                    touched={touched.password}
                    required
                    className="flex flex-col gap-[4px]"
                  >
                    <div className="relative">
                      <Input
                        type={showPassword ? "text" : "password"}
                        name="password"
                        value={password}
                        onChange={handleChange}
                        onBlur={handleBlurLogin}
                        placeholder="Enter your password"
                        hasError={!!(touched.password && errors.password)}
                        className="rounded-lg pr-10 h-[44px] desktop:h-[56px] text-[12px] desktop:text-[14px] px-[16px]"
                      />
                      <button
                        type="button"
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-600"
                        onClick={() => setShowPassword((v) => !v)}
                      >
                        <svg
                          className="w-5 h-5"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          {showPassword ? (
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                            />
                          ) : (
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                            />
                          )}
                        </svg>
                      </button>
                    </div>
                    <div className="flex items-center justify-between h-[18px] mt-[12px]">
                      {showStayLoggedIn && (
                        <label className="flex items-center gap-2 h-[18px]">
                          <input
                            type="checkbox"
                            className="w-5 h-5 rounded border-[#cbcbcb] bg-white"
                            checked={rememberMe}
                            onChange={(e) =>
                              setFieldValue("rememberMe", e.target.checked)
                            }
                          />
                          <span className="text-[#6e6e6e] h-[18px] font-[family-name:var(--font-be-vietnam-pro)] text-[14px]">
                            Stay logged in
                          </span>
                        </label>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setForgotPasswordEmailError(null);
                          setStep(2);
                        }}
                        className="text-[#6e6e6e] underline hover:text-gray-900 h-[18px] font-[family-name:var(--font-be-vietnam-pro)] text-[14px]"
                      >
                        Forgot password?
                      </button>
                    </div>
                  </FormField>
                </div>

                {(formError || error) && (
                  <FormGlobalError
                    message={formError || error || null}
                    className="mt-2"
                  />
                )}

                <div className="flex flex-col mt-[24px]">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-background-brand rounded-xl font-medium text-text-primary flex items-center justify-center disabled:opacity-50 h-[48px] desktop:h-[64px] text-[16px] desktop:text-[18px]"
                    style={{
                      fontFamily: "Lexend, sans-serif",
                      paddingLeft: "42px",
                      paddingRight: "42px",
                    }}
                  >
                    Sign in
                  </button>

                  <p
                    className="text-center text-text-primary mt-[16px]"
                    style={{
                      fontFamily: "Be Vietnam Pro, sans-serif",
                      fontSize: "14px",
                    }}
                  >
                    New to Talentix?{" "}
                    <button
                      type="button"
                      className="underline hover:text-gray-900"
                      onMouseDown={() => {
                        skipValidationForSignupRef.current = true;
                        resetLoginForm();
                      }}
                      onClick={() => {
                        onClose();
                        openSignup();
                      }}
                    >
                      Sign up for free
                    </button>
                  </p>
                </div>
              </form>
            </div>
          )}

          {step === 2 && (
            <div className="flex flex-col h-full">
              {/* Top section with form */}
              <div className="flex-1 flex items-start pt-8">
                <div className="mx-auto w-full max-w-[380px]">
                  {!resetEmailSent ? (
                    <form
                      className="space-y-4"
                      noValidate
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleForgotPassword();
                      }}
                    >
                      <div>
                        <input
                          type="text"
                          name="email"
                          autoComplete="email"
                          inputMode="email"
                          className={`w-full rounded-lg border px-3 py-2 text-[12px] desktop:text-[14px] outline-none focus:ring-2 focus:ring-[#001A32] ${
                            forgotPasswordEmailError
                              ? "border-[#A41414]"
                              : "border-gray-300"
                          }`}
                          value={email}
                          onChange={(e) => {
                            setForgotPasswordEmailError(null);
                            setFieldValue("email", e.currentTarget.value);
                          }}
                          placeholder="Enter Email"
                        />
                        {forgotPasswordEmailError ? (
                          <p className="mt-2 text-xs font-[family-name:var(--font-be-vietnam-pro)] text-[#A41414]">
                            {forgotPasswordEmailError}
                          </p>
                        ) : (
                          <p className="mt-2 text-xs text-gray-500">
                            We&apos;ll send a verification code to this email if
                            it matches an existing Talentix account.
                          </p>
                        )}
                      </div>
                    </form>
                  ) : (
                    <div className="text-center space-y-4">
                      <div className="mx-auto w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center">
                        <svg
                          className="w-8 h-8 text-teal-600"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      </div>
                      <h4 className="text-lg font-semibold text-gray-900">
                        Check your email
                      </h4>
                      <p className="text-sm text-gray-600">
                        We&apos;ve sent a password reset link to
                        <br />
                        <span className="font-medium">{email}</span>
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Bottom section with buttons */}
              <div className="pb-6 px-6">
                <div className="mx-auto w-full max-w-[380px] space-y-3">
                  {!resetEmailSent ? (
                    <>
                      <button
                        type="submit"
                        onClick={handleForgotPassword}
                        disabled={isSubmitting}
                        className="w-full rounded-lg px-4 py-3 font-semibold disabled:opacity-50"
                        style={{ backgroundColor: "#46E9D9", color: "#001A32" }}
                      >
                        Send Reset Link
                      </button>
                      <div className="text-center">
                        <button
                          type="button"
                          onClick={() => {
                            setForgotPasswordEmailError(null);
                            setStep(1);
                          }}
                          className="text-sm text-teal-600 hover:text-teal-700 underline"
                        >
                          Back to login
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="text-center">
                      <button
                        onClick={() => {
                          setResetEmailSent(false);
                          setStep(3); // Move to reset password step
                        }}
                        className="text-sm text-teal-600 hover:text-teal-700 underline"
                      >
                        Continue to reset password
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Steps 3-5: Reset Password Form */}
          {step >= 3 && step <= 5 && (
            <div className="flex flex-col h-full">
              {/* Top section with form */}
              <div className="flex-1 flex items-start pt-2 overflow-hidden">
                <div className="mx-auto w-full max-w-[380px] space-y-2">
                  {/* Password Field */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-1">
                      Password
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        className={`w-full rounded-lg border px-3 py-2 text-[12px] desktop:text-[14px] outline-none focus:ring-2 focus:ring-[#001A32] ${
                          password &&
                          hasUppercase &&
                          hasLowercase &&
                          hasNumber &&
                          hasMinLength
                            ? "border-border-brand bg-teal-100"
                            : step >= 4
                              ? "border-border-brand bg-teal-100"
                              : "border-gray-300"
                        }`}
                        value={password}
                        onChange={(e) =>
                          setFieldValue("password", e.currentTarget.value)
                        }
                        placeholder="Enter password"
                        required
                      />
                      <button
                        type="button"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-600"
                        onClick={() => setShowPassword((v) => !v)}
                      >
                        {showPassword ? "Hide" : "Show"}
                      </button>
                    </div>
                  </div>

                  {/* Password Requirements - Horizontal bars below password box */}
                  <div className="flex items-center gap-1">
                    <div
                      className={`h-1 rounded-full transition-all flex-1 ${
                        hasUppercase ? "bg-[#3fb68e]" : "bg-gray-300"
                      }`}
                    />
                    <div
                      className={`h-1 rounded-full transition-all flex-1 ${
                        hasLowercase ? "bg-[#3fb68e]" : "bg-gray-300"
                      }`}
                    />
                    <div
                      className={`h-1 rounded-full transition-all flex-1 ${
                        hasNumber ? "bg-[#3fb68e]" : "bg-gray-300"
                      }`}
                    />
                    <div
                      className={`h-1 rounded-full transition-all flex-1 ${
                        hasMinLength ? "bg-[#3fb68e]" : "bg-gray-300"
                      }`}
                    />
                  </div>

                  {/* Password Requirements - Checkboxes with labels (vertical) */}
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-3 h-3 rounded border-2 flex items-center justify-center transition-all ${
                          hasUppercase
                            ? "bg-[#3fb68e] border-green-400"
                            : "border-gray-300 bg-white"
                        }`}
                      >
                        {hasUppercase && (
                          <svg
                            className="w-2 h-2 text-white"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                        )}
                      </div>
                      <span
                        className={`text-xs ${
                          hasUppercase ? "text-gray-800" : "text-gray-600"
                        }`}
                      >
                        Uppercase
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-3 h-3 rounded border-2 flex items-center justify-center transition-all ${
                          hasLowercase
                            ? "bg-[#3fb68e] border-green-400"
                            : "border-gray-300 bg-white"
                        }`}
                      >
                        {hasLowercase && (
                          <svg
                            className="w-2 h-2 text-white"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                        )}
                      </div>
                      <span
                        className={`text-xs ${
                          hasLowercase ? "text-gray-800" : "text-gray-600"
                        }`}
                      >
                        Lowercase
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-3 h-3 rounded border-2 flex items-center justify-center transition-all ${
                          hasNumber
                            ? "bg-[#3fb68e] border-green-400"
                            : "border-gray-300 bg-white"
                        }`}
                      >
                        {hasNumber && (
                          <svg
                            className="w-2 h-2 text-white"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                        )}
                      </div>
                      <span
                        className={`text-xs ${
                          hasNumber ? "text-gray-800" : "text-gray-600"
                        }`}
                      >
                        Number
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-3 h-3 rounded border-2 flex items-center justify-center transition-all ${
                          hasMinLength
                            ? "bg-[#3fb68e] border-green-400"
                            : "border-gray-300 bg-white"
                        }`}
                      >
                        {hasMinLength && (
                          <svg
                            className="w-2 h-2 text-white"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                        )}
                      </div>
                      <span
                        className={`text-xs ${
                          hasMinLength ? "text-gray-800" : "text-gray-600"
                        }`}
                      >
                        8+ characters
                      </span>
                    </div>
                  </div>

                  {/* Confirm Password Field - Always visible */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-1">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        className={`w-full rounded-lg border px-3 py-2 text-[12px] desktop:text-[14px] outline-none focus:ring-2 focus:ring-[#001A32] ${
                          confirmPassword && password === confirmPassword
                            ? "border-border-brand bg-teal-100"
                            : step >= 5
                              ? "border-border-brand bg-teal-100"
                              : "border-gray-300"
                        }`}
                        value={confirmPassword}
                        onChange={(e) => {
                          setConfirmPassword(e.currentTarget.value);
                          // Auto-advance to step 5 when passwords match
                          if (e.currentTarget.value === password && password) {
                            setStep(5);
                          }
                        }}
                        placeholder="Confirm password"
                        required
                      />
                      <button
                        type="button"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-600"
                        onClick={() => setShowConfirmPassword((v) => !v)}
                      >
                        {showConfirmPassword ? "Hide" : "Show"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom section with buttons */}
              <div className="pb-6 px-6">
                <div className="mx-auto w-full max-w-[380px] space-y-3">
                  <button
                    type="button"
                    onClick={() => {
                      if (
                        step === 3 &&
                        password &&
                        hasUppercase &&
                        hasLowercase &&
                        hasNumber &&
                        hasMinLength
                      ) {
                        setStep(4);
                      } else if (
                        step === 4 &&
                        confirmPassword &&
                        password === confirmPassword
                      ) {
                        setStep(5);
                      } else if (step === 5) {
                        handleResetPassword();
                      }
                    }}
                    disabled={
                      isSubmitting ||
                      !password ||
                      !hasUppercase ||
                      !hasLowercase ||
                      !hasNumber ||
                      !hasMinLength ||
                      (step >= 4 &&
                        (!confirmPassword || password !== confirmPassword))
                    }
                    className="w-full rounded-lg px-4 py-3 font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{ backgroundColor: "#46E9D9", color: "#001A32" }}
                  >
                    Reset Password
                  </button>
                  <div className="text-center">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="text-sm text-teal-600 hover:text-teal-700 underline"
                    >
                      Back to login
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 6: Success Screen */}
          {step === 6 && (
            <div className="flex flex-col h-full">
              {/* Bottom section with button */}
              <div className="flex-1 flex items-end pb-6 px-6">
                <div className="mx-auto w-full max-w-[380px]">
                  <button
                    type="button"
                    onClick={() => {
                      setStep(0);
                      setFieldValue("password", "");
                      setConfirmPassword("");
                      setFieldValue("email", "");
                      setResetEmailSent(false);
                    }}
                    className="w-full rounded-lg px-4 py-3 font-semibold"
                    style={{ backgroundColor: "#46E9D9", color: "#001A32" }}
                  >
                    Login
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
