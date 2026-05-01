"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@app/lib/hooks/useAuth";
import { useSignup } from "./signupModal";
import { verifyPasswordResetCode, confirmPasswordReset } from "firebase/auth";
import { authAPI } from "@app/lib/api/endpoints/auth";
import { getAuthInstance } from "@app/lib/firebase";
import {
  FORGOT_PASSWORD_INVALID_EMAIL_MESSAGE,
  isEmailNotVerifiedMessage,
  isNoAccountError,
  isValidEmailFormat,
  parseResetRequiresVerificationDetail,
} from "@app/lib/authErrors";
import { buildLinkedInOAuthState } from "@app/lib/linkedinOAuth";
import { store } from "@app/lib/redux/store";
import {
  hasScreeningSignupContextInStorage,
  postAuthRedirectPath,
} from "@app/features/webapp/onboarding/config/talent-onboarding-mode";
import { prepareOnboardingWorkspaceSession } from "@app/features/webapp/onboarding/config/prepare-onboarding-workspace-session";
import { resolveAndPersistScreeningRequestId } from "@app/lib/screening/screening-storage";
import toast from "react-hot-toast";
import { useMediaQuery } from "../../../../hooks/useMediaQuery";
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

export default function LoginPage() {
  const router = useRouter();
  const { login, loginWithGoogle, isLoading, error, createSession } = useAuth();
  const isDesktop = useMediaQuery(
    "(min-width: 1440px) and (min-height: 900px)",
  );

  const [step, setStep] = React.useState<LoginStep>(0);
  const [isOAuthLoading, setIsOAuthLoading] = React.useState(false);
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);
  const [resetEmailSent, setResetEmailSent] = React.useState(false);
  const [forgotPasswordEmailError, setForgotPasswordEmailError] =
    React.useState<string | null>(null);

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
          router.push(
            `/auth/verify-email?email=${encodeURIComponent(trimmedEmail)}`,
          );
          return;
        }
        if (isNoAccountError(message)) {
          toast.error("No account found for this email. Please sign up.");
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
        // Per platform spec, the workspace session is the runtime container
        // for every authenticated interaction. Mint one for ALL post-login
        // flows — organic AND screening, regardless of onboarding state.
        // Prior guards (kept commented for traceability):
        //   if (!hasCompletedOnboarding) {
        //     if (!hasScreeningSignupContextInStorage()) { ... }
        //   }
        // The helper now returns a typed result instead of throwing —
        // failures surface as a toast and the redirect still fires
        // (auth must not block on workspace failure).
        const wsResult = await prepareOnboardingWorkspaceSession();
        if (!wsResult.ok) {
          console.warn(
            "[login] prepareOnboardingWorkspaceSession failed",
            wsResult.error,
          );
          toast.error(
            "Workspace not ready — some features may be unavailable. Please retry from the menu.",
          );
        }
        // Returning screening users skip /auth/verify-email entirely, so
        // sr_id is not yet resolved. Do it here before routing to the
        // /video-resume/hub?openScreening=1 preflight.
        if (hasScreeningSignupContextInStorage()) {
          await resolveAndPersistScreeningRequestId();
        }
        router.push(postAuthRedirectPath(hasCompletedOnboarding));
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
  } = loginForm;
  const email = values.email;
  const password = values.password;
  const rememberMe = !!values.rememberMe;
  const showStayLoggedIn = Boolean(email?.trim() && password);

  // Password validation state
  const [hasUppercase, setHasUppercase] = React.useState(false);
  const [hasLowercase, setHasLowercase] = React.useState(false);
  const [hasNumber, setHasNumber] = React.useState(false);
  const [hasMinLength, setHasMinLength] = React.useState(false);

  React.useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const mode = query.get("mode");

    if (mode === "resetPassword") {
      setStep(3);
    }
  }, []);

  // Add responsive CSS variables
  React.useEffect(() => {
    const style = document.createElement("style");
    style.textContent = `
      /* Base/1440 style (default) */
      :root {
        --login-container-padding: 56px;
        --login-logo-size: 56px;
        --login-left-padding: 120px;
        --login-section-gap: 56px;
        --login-button-height: 56px;
        --login-input-height: 56px;
      }

      /* 1920 style: width >= 1440px AND height >= 900px */
      @media (min-width: 1440px) and (min-height: 900px) {
        :root {
          --login-container-padding: 64px;
          --login-logo-size: 64px;
          --login-left-padding: 160px;
          --login-section-gap: 64px;
          --login-button-height: 56px;
          --login-input-height: 56px;
        }
      }

      /* Figma layout: left visual block width (laptop) */
      :root {
        --auth-visual-width: 33.333%;
        --auth-form-max-width: 400px;
      }
    `;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  // Handle Google login
  async function handleGoogleLogin() {
    setIsOAuthLoading(true);
    console.log("🔵 Google login (page): Starting");
    try {
      const result = await loginWithGoogle({ loginOnly: true });

      if (result && "type" in result && result.type === "cancelled") {
        setIsOAuthLoading(false);
        return;
      }

      if (result && "type" in result && result.type.includes("fulfilled")) {
        const authState = store.getState().auth;
        const hasCompletedOnboarding = authState.hasCompletedOnboarding;

        console.log(
          "🔵 Google login (page) - Onboarding status:",
          hasCompletedOnboarding,
        );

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
          // Always mint a workspace post-login (organic + screening, any
          // onboarding state). Prior guards kept commented for traceability:
          //   if (!hasCompletedOnboarding) {
          //     if (!hasScreeningSignupContextInStorage()) { ... }
          //   }
          const wsResult = await prepareOnboardingWorkspaceSession();
          if (!wsResult.ok) {
            console.warn(
              "[login google] prepareOnboardingWorkspaceSession failed",
              wsResult.error,
            );
            toast.error(
              "Workspace not ready — some features may be unavailable. Please retry from the menu.",
            );
          }
          if (hasScreeningSignupContextInStorage()) {
            await resolveAndPersistScreeningRequestId();
          }
          router.push(postAuthRedirectPath(hasCompletedOnboarding));
        } catch (sessionErr: unknown) {
          console.error("Session creation failed:", sessionErr);
          alert("Login failed. Please try again.");
        }
      } else if (
        result &&
        "type" in result &&
        result.type.includes("rejected")
      ) {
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

    if (!clientId) {
      alert("LinkedIn integration not configured.");
      return;
    }

    const state = buildLinkedInOAuthState("login", "page");

    sessionStorage.setItem("linkedin_oauth_state", state);
    sessionStorage.setItem("linkedin_login_flow", "true"); // 🔥 Mark as login
    sessionStorage.setItem("linkedin_login_source", "page"); // 🔥 Track source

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
      // For page, use page flow
      await authAPI.password_reset(trimmed, "page");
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
          router.push("/auth?email_verify_required=1");
        } else {
          alert("Failed to send reset email. Please try again.");
        }
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  // Password validation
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

  // Reset password

  async function handleResetPassword() {
    // const [isSubmitting, setIsSubmitting] = React.useState(false);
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
      // Use shared Firebase initializer; avoids getAuth() default-app crash.
      const auth = getAuthInstance();
      if (!auth) {
        alert(
          "Authentication service is not configured. Please refresh and try again.",
        );
        return;
      }

      // First verify the code is valid
      try {
        await verifyPasswordResetCode(auth, oobCode);
      } catch (verifyError) {
        alert(
          "This reset link is invalid or has expired. Please request a new one.",
        );
        setForgotPasswordEmailError(null);
        setStep(2); // Go back to forgot password
        setIsSubmitting(false);
        return;
      }

      // If code is valid, reset the password
      await confirmPasswordReset(auth, oobCode, password);

      // Update backend
      await fetch("/auth/reset-password/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ oob_code: oobCode, new_password: password }),
      });

      alert("Password reset successfully! You can now log in.");

      // Clear URL params and go to login
      window.history.replaceState({}, document.title, window.location.pathname);
      setStep(1); // Go to login step
      setFieldValue("password", "");
      setConfirmPassword("");
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Failed to reset password.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function StepHeader() {
    const title =
      step === 0
        ? "Welcome Back!"
        : step === 1
          ? "Welcome Back!"
          : step === 2
            ? "Reset Your Password"
            : step === 6
              ? "All done!"
              : "Set a new password";

    const subtitle =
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
      <div className="relative px-6 pt-6 pb-4">
        {step === 0 || step === 1 ? (
          <div className="text-center">
            <Logo variant="light" size={40} className="mx-auto" />
            <div className="mt-6">
              <h3 className="text-2xl font-bold">{title}</h3>
              <p className="mt-2 max-w-[620px] text-base text-gray-600 mx-auto">
                {subtitle}
              </p>
            </div>
          </div>
        ) : (
          <div>
            <Logo variant="light" size={40} />
            <div className="mt-6 text-center">
              <h3 className="text-2xl font-bold">{title}</h3>
              {subtitle && (
                <p className="mt-2 max-w-[420px] text-base text-gray-600 mx-auto">
                  {subtitle}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-white w-full">
      {/* Loading overlay */}
      {(isSubmitting || isLoading || isOAuthLoading) && (
        <div className="absolute inset-0 z-[9999] flex items-center justify-center bg-white/80">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-teal-500 border-t-transparent" />
        </div>
      )}

      {/* Desktop Layout (>= 1440px) — Figma: left visual block, right form */}
      {isDesktop && (
        <div className="flex flex-col min-h-screen w-full">
          {/* Step 0: Welcome Back - OAuth Options (Desktop) */}
          {step === 0 && (
            <div className="w-full min-h-screen flex flex-row">
              {/* Left: Visual block (light gray, rounded right) */}
              <div
                className="flex items-center justify-center min-h-screen flex-1 rounded-r-3xl overflow-hidden"
                style={{
                  width: "var(--auth-visual-width, 33.333%)",
                  minWidth: "var(--auth-visual-width, 33.333%)",
                  background: "#DCE1E5",
                }}
              />

              {/* Right: Form column (white, centered) */}
              <div className="flex-1 flex flex-col items-center justify-center min-h-screen bg-white py-12 px-8">
                <div
                  className="flex flex-col items-center w-full"
                  style={{ maxWidth: "var(--auth-form-max-width, 400px)" }}
                >
                  <Logo
                    variant="light"
                    style={{
                      width: "var(--login-logo-size, 64px)",
                      height: "var(--login-logo-size, 64px)",
                    }}
                  />
                  <p className="mt-3 text-sm text-text-tertiary font-[family-name:var(--font-be-vietnam-pro)]">
                    Logging in takes less than 60 seconds.
                  </p>

                  {/* Sign up / Log in toggle — Log in selected (Figma: single rounded bar, no internal border) */}
                  <div
                    className="mt-6 flex w-full overflow-hidden rounded-xl"
                    style={{ height: "52px" }}
                  >
                    <button
                      type="button"
                      onClick={() => router.push("/signup")}
                      className="flex flex-1 items-center justify-center text-base font-semibold font-[family-name:var(--font-be-vietnam-pro)] transition-colors hover:opacity-90"
                      style={{ backgroundColor: "#F5F5F5", color: "#23345A" }}
                    >
                      Sign up
                    </button>
                    <span
                      className="flex flex-1 items-center justify-center text-base font-semibold font-[family-name:var(--font-be-vietnam-pro)] text-white"
                      style={{ backgroundColor: "#001A32" }}
                    >
                      Log in
                    </span>
                  </div>

                  {/* Google */}
                  <button
                    onClick={handleGoogleLogin}
                    disabled={isOAuthLoading}
                    className="mt-6 w-full flex items-center justify-center gap-3 rounded-xl border border-border-default bg-white py-3 px-4 hover:bg-neutral-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-[family-name:var(--font-be-vietnam-pro)] font-medium text-base text-text-primary"
                    style={{ height: "var(--login-button-height, 56px)" }}
                  >
                    <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      />
                    </svg>
                    {isOAuthLoading ? "Connecting..." : "Login with Google"}
                  </button>

                  {/* LinkedIn */}
                  <button
                    onClick={handleLinkedInLogin}
                    disabled={isOAuthLoading}
                    className="mt-3 w-full flex items-center justify-center gap-3 rounded-xl border border-border-default bg-white py-3 px-4 hover:bg-neutral-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-[family-name:var(--font-be-vietnam-pro)] font-medium text-base text-text-primary"
                    style={{ height: "var(--login-button-height, 56px)" }}
                  >
                    <svg
                      className="w-5 h-5 shrink-0"
                      viewBox="0 0 24 24"
                      fill="#0A66C2"
                    >
                      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                    </svg>
                    Continue with LinkedIn
                  </button>

                  {/* OR CONTINUE WITH EMAIL */}
                  <div className="relative w-full mt-6 h-5">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full h-px bg-border-default" />
                    </div>
                    <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-2 text-xs font-medium text-text-tertiary font-[family-name:var(--font-be-vietnam-pro)] uppercase tracking-wide">
                      OR CONTINUE WITH EMAIL
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="mt-6 w-full rounded-xl border border-border-default bg-white py-3 px-4 hover:bg-neutral-50 transition-colors font-[family-name:var(--font-be-vietnam-pro)] font-medium text-base text-text-primary"
                    style={{ height: "var(--login-button-height, 56px)" }}
                  >
                    Log in with email
                  </button>

                  <p className="mt-6 text-center text-sm text-text-tertiary font-[family-name:var(--font-be-vietnam-pro)]">
                    By logging in, you agree to our{" "}
                    <a href="/terms" className="underline text-text-primary">
                      Terms
                    </a>
                    ,{" "}
                    <a href="/policies" className="underline text-text-primary">
                      Policies
                    </a>{" "}
                    and{" "}
                    <a href="/dpa" className="underline text-text-primary">
                      Data Processing Addendum
                    </a>
                    .
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Step 1: Email Login Form (Desktop) — same Figma layout */}
          {step === 1 && (
            <div className="w-full min-h-screen flex flex-row">
              {/* Left: Visual block */}
              <div
                className="flex items-center justify-center min-h-screen flex-1 rounded-r-3xl overflow-hidden"
                style={{
                  width: "var(--auth-visual-width, 33.333%)",
                  minWidth: "var(--auth-visual-width, 33.333%)",
                  background: "#DCE1E5",
                }}
              />

              {/* Right: Form column */}
              <div className="flex-1 flex flex-col items-center justify-center min-h-screen bg-white py-12 px-8">
                <div
                  className="flex flex-col items-center w-full"
                  style={{ maxWidth: "var(--auth-form-max-width, 400px)" }}
                >
                  <Logo
                    variant="light"
                    style={{
                      width: "var(--login-logo-size, 64px)",
                      height: "var(--login-logo-size, 64px)",
                    }}
                  />
                  <p className="mt-3 text-sm text-text-tertiary font-[family-name:var(--font-be-vietnam-pro)]">
                    Logging in takes less than 60 seconds.
                  </p>

                  {/* Toggle — Log in selected */}
                  <div
                    className="mt-6 flex w-full overflow-hidden rounded-xl"
                    style={{ height: "52px" }}
                  >
                    <button
                      type="button"
                      onClick={() => router.push("/signup")}
                      className="flex flex-1 items-center justify-center text-base font-semibold font-[family-name:var(--font-be-vietnam-pro)] transition-colors hover:opacity-90"
                      style={{ backgroundColor: "#F5F5F5", color: "#23345A" }}
                    >
                      Sign up
                    </button>
                    <span
                      className="flex flex-1 items-center justify-center text-base font-semibold font-[family-name:var(--font-be-vietnam-pro)] text-white"
                      style={{ backgroundColor: "#001A32" }}
                    >
                      Log in
                    </span>
                  </div>

                  <form
                    onSubmit={handleSubmit}
                    className="mt-6 w-full flex flex-col gap-4"
                  >
                    <FormField
                      label="Email"
                      name="email"
                      error={errors.email}
                      touched={touched.email}
                      required
                      className="flex flex-col gap-2"
                      errorClassName="text-orange-500"
                    >
                      <Input
                        type="email"
                        name="email"
                        value={email}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        placeholder="example@gmail.com"
                        hasError={!!(touched.email && errors.email)}
                        className={`rounded-xl border px-4 font-[family-name:var(--font-be-vietnam-pro)] text-base text-text-primary ${touched.email && errors.email ? "!border-orange-500 bg-orange-50/30" : "border-border-default"}`}
                        style={{ height: "var(--login-input-height, 56px)" }}
                      />
                    </FormField>

                    <FormField
                      label="Password"
                      name="password"
                      error={errors.password}
                      touched={touched.password}
                      required
                      className="flex flex-col gap-2"
                    >
                      <div className="relative">
                        <Input
                          type={showPassword ? "text" : "password"}
                          name="password"
                          value={password}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          placeholder="Password"
                          hasError={!!(touched.password && errors.password)}
                          className="rounded-xl border border-border-default px-4 pr-10 font-[family-name:var(--font-be-vietnam-pro)] text-base text-text-primary"
                          style={{ height: "var(--login-input-height, 56px)" }}
                        />
                        <button
                          type="button"
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-text-tertiary hover:text-text-primary"
                          onClick={() => setShowPassword((v) => !v)}
                        >
                          <svg
                            className="w-5 h-5"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                            />
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                            />
                          </svg>
                        </button>
                      </div>
                    </FormField>

                    {showStayLoggedIn && (
                      <div className="flex items-center">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            className="w-4 h-4 rounded border border-border-default"
                            checked={rememberMe}
                            onChange={(e) =>
                              setFieldValue("rememberMe", e.target.checked)
                            }
                          />
                          <span className="text-sm text-text-tertiary font-[family-name:var(--font-be-vietnam-pro)]">
                            Stay logged in
                          </span>
                        </label>
                      </div>
                    )}

                    {(formError || error) && (
                      <FormGlobalError
                        message={formError || error || null}
                        className="mt-1"
                      />
                    )}

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="mt-2 w-full rounded-xl bg-background-brand py-3 font-[family-name:var(--font-lexend)] font-medium text-base text-text-primary disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      style={{ height: "var(--login-button-height, 56px)" }}
                    >
                      Log in
                    </button>

                    <p className="mt-4 text-center">
                      <button
                        type="button"
                        onClick={() => {
                          setForgotPasswordEmailError(null);
                          setStep(2);
                        }}
                        className="text-sm font-[family-name:var(--font-be-vietnam-pro)] text-blue-600 hover:text-blue-700 underline"
                      >
                        Forgot password?
                      </button>
                    </p>
                  </form>

                  <p className="mt-6 text-center text-sm text-text-tertiary font-[family-name:var(--font-be-vietnam-pro)]">
                    New to Talentix?{" "}
                    <button
                      type="button"
                      className="underline text-text-primary font-medium"
                      onClick={() => router.push("/signup")}
                    >
                      Sign up for free
                    </button>
                  </p>

                  <p className="mt-4 text-center text-xs text-text-tertiary font-[family-name:var(--font-be-vietnam-pro)]">
                    By logging in, you agree to our{" "}
                    <a href="/terms" className="underline text-text-primary">
                      Terms
                    </a>
                    ,{" "}
                    <a href="/policies" className="underline text-text-primary">
                      Policies
                    </a>{" "}
                    and{" "}
                    <a href="/dpa" className="underline text-text-primary">
                      Data Processing Addendum
                    </a>
                    .
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Laptop Layout (< 1440px) */}
      {!isDesktop && (
        <div className="flex flex-col min-h-screen">
          {/* Step 0: Welcome Back - OAuth Options (Laptop) */}
          {step === 0 && (
            <div className="flex flex-col min-h-screen p-[56px]">
              {/* Logo */}
              <Logo variant="light" size={56} className="shrink-0" />

              {/* Content Container */}
              <div className="flex flex-row flex-1 items-center w-full">
                {/* Left Side */}
                <div className="flex flex-1 flex-col h-full justify-center pl-[64px] pr-0 py-0">
                  <div className="flex flex-col gap-[64px] w-[500px]">
                    {/* Header */}
                    <div className="flex flex-col gap-[8px]">
                      <h1 className="text-[32px] font-semibold text-text-primary font-[family-name:var(--font-lexend)] leading-normal">
                        Welcome back!
                      </h1>
                      <p className="text-[14px] text-text-tertiary font-[family-name:var(--font-be-vietnam-pro)] font-normal leading-normal">
                        Log in to jump back into your career journey.
                      </p>
                    </div>

                    {/* Form Section */}
                    <div className="flex flex-col gap-[36px]">
                      {/* External Sign In */}
                      <div className="flex flex-col gap-[24px] w-[500px]">
                        {/* Google Button */}
                        <button
                          onClick={handleGoogleLogin}
                          disabled={isOAuthLoading}
                          className="bg-white border border-[#46e9d9] rounded-[12px] w-full relative hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                          style={{ height: "var(--login-button-height, 56px)" }}
                        >
                          <span className="absolute left-[17px] top-1/2 -translate-y-1/2">
                            <svg
                              className="w-[18px] h-[18px]"
                              viewBox="0 0 24 24"
                            >
                              <path
                                fill="#001A32"
                                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                              />
                              <path
                                fill="#001A32"
                                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                              />
                              <path
                                fill="#001A32"
                                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                              />
                              <path
                                fill="#001A32"
                                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                              />
                            </svg>
                          </span>
                          <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-[16px] text-text-primary font-[family-name:var(--font-be-vietnam-pro)] font-medium">
                            {isOAuthLoading
                              ? "Connecting..."
                              : "Continue with Google"}
                          </span>
                        </button>

                        {/* LinkedIn Button */}
                        <button
                          onClick={handleLinkedInLogin}
                          disabled={isOAuthLoading}
                          className="bg-white border border-[#46e9d9] rounded-[12px] w-full relative hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                          style={{ height: "var(--login-button-height, 56px)" }}
                        >
                          <span className="absolute left-[17px] top-1/2 -translate-y-1/2">
                            <svg
                              className="w-[18px] h-[18px]"
                              viewBox="0 0 24 24"
                              fill="#001A32"
                            >
                              <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                            </svg>
                          </span>
                          <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-[16px] text-text-primary font-[family-name:var(--font-be-vietnam-pro)] font-medium">
                            Continue with LinkedIn
                          </span>
                        </button>
                      </div>

                      {/* OR Divider */}
                      <div className="relative w-[500px] h-[20px]">
                        <div className="absolute top-1/2 left-0 right-0 h-px -translate-y-1/2 bg-gray-200" />
                        <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-2 text-[14px] text-[#878787] font-[family-name:var(--font-be-vietnam-pro)] font-medium tracking-[0.014px]">
                          OR
                        </span>
                      </div>

                      {/* Email SignIn */}
                      <div className="flex flex-col gap-[24px] w-[500px] items-center">
                        <button
                          onClick={() => setStep(1)}
                          className="bg-background-brand h-[64px] rounded-[12px] w-full flex items-center justify-center px-[42px] py-[15px]"
                        >
                          <span className="text-[18px] text-text-primary font-[family-name:var(--font-lexend)] font-medium">
                            Sign in with email
                          </span>
                        </button>
                        <p className="text-[16px] text-text-primary font-[family-name:var(--font-be-vietnam-pro)] font-medium">
                          New to Talentix?{" "}
                          <button
                            className="underline"
                            onClick={() => router.push("/signup")}
                          >
                            Sign up for free
                          </button>
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Side - Graphic Placeholder */}
                <div className="flex flex-1 flex-col items-center justify-center min-w-0">
                  <div
                    className="relative w-full"
                    style={{
                      maxWidth: "550px",
                      aspectRatio: "1.507",
                      maxHeight: "60vh",
                    }}
                  >
                    <div className="flex h-full items-center justify-center rounded-xl bg-gray-50">
                      <div className="text-center text-gray-400">
                        <div className="mx-auto mb-3 h-12 w-12 rounded-full bg-gray-200" />
                        <p className="text-sm">
                          Career path graphic placeholder
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 1: Email Login Form (Laptop) */}
          {step === 1 && (
            <div className="flex flex-col min-h-screen p-[56px]">
              <Logo variant="light" size={56} className="shrink-0" />

              <div className="flex flex-row flex-1 items-center w-full">
                <div className="flex flex-1 flex-col h-full justify-center pl-[64px] pr-0 py-0">
                  <div className="flex flex-col gap-[36px] w-[500px]">
                    <div className="flex flex-col gap-[8px]">
                      <h1 className="text-[32px] font-semibold text-text-primary font-[family-name:var(--font-lexend)] leading-normal">
                        Welcome back!
                      </h1>
                      <p className="text-[14px] text-text-tertiary font-[family-name:var(--font-be-vietnam-pro)] font-normal leading-normal">
                        Log in to jump back into your career journey.
                      </p>
                    </div>

                    <div className="flex flex-col">
                      <form
                        className="flex flex-col w-[500px]"
                        onSubmit={handleSubmit}
                      >
                        <FormField
                          label="Email"
                          name="email"
                          error={errors.email}
                          touched={touched.email}
                          required
                          className="flex flex-col gap-[16px]"
                        >
                          <Input
                            type="email"
                            name="email"
                            value={email}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            placeholder="name@example.com"
                            hasError={!!(touched.email && errors.email)}
                            className="rounded-[8px]"
                            style={{
                              height: "var(--login-input-height, 56px)",
                            }}
                          />
                        </FormField>

                        <FormField
                          label="Password"
                          name="password"
                          error={errors.password}
                          touched={touched.password}
                          required
                          className="flex flex-col gap-[16px] mt-[24px]"
                        >
                          <div className="relative">
                            <Input
                              type={showPassword ? "text" : "password"}
                              name="password"
                              value={password}
                              onChange={handleChange}
                              onBlur={handleBlur}
                              placeholder="Enter your password"
                              hasError={!!(touched.password && errors.password)}
                              className="rounded-[8px] pr-10"
                              style={{
                                height: "var(--login-input-height, 56px)",
                              }}
                            />
                            <button
                              type="button"
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600"
                              onClick={() => setShowPassword((v) => !v)}
                            >
                              <svg
                                className="w-5 h-5"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                                />
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                                />
                              </svg>
                            </button>
                          </div>
                        </FormField>

                        <div className="h-[20px] relative mt-[16px]">
                          {showStayLoggedIn && (
                            <div className="absolute left-0 top-0 h-[20px] flex items-center">
                              <input
                                type="checkbox"
                                className="w-[20px] h-[20px] rounded-[5px] border border-border-default bg-white shadow-[0px_0px_2px_0px_rgba(0,0,0,0.1)]"
                                checked={rememberMe}
                                onChange={(e) =>
                                  setFieldValue("rememberMe", e.target.checked)
                                }
                              />
                              <label className="ml-[5px] text-[14px] text-text-tertiary font-[family-name:var(--font-be-vietnam-pro)]">
                                Stay logged in
                              </label>
                            </div>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setForgotPasswordEmailError(null);
                              setStep(2);
                            }}
                            className="absolute right-0 top-0 h-[20px] flex items-center text-[14px] text-text-tertiary underline font-[family-name:var(--font-be-vietnam-pro)]"
                          >
                            Forgot password?
                          </button>
                        </div>

                        {(formError || error) && (
                          <FormGlobalError
                            message={formError || error || null}
                            className="mt-2"
                          />
                        )}

                        <div className="flex flex-col gap-[24px] w-full items-center mt-[36px]">
                          <button
                            type="submit"
                            disabled={isSubmitting}
                            className="bg-background-brand h-[64px] rounded-[15px] w-full flex items-center justify-center px-[42px] py-[15px] disabled:opacity-50"
                          >
                            <span className="text-[18px] text-text-primary font-[family-name:var(--font-lexend)] font-medium">
                              Sign in
                            </span>
                          </button>
                          <p className="text-[16px] text-text-primary font-[family-name:var(--font-be-vietnam-pro)] font-medium">
                            New to Talentix?{" "}
                            <button
                              type="button"
                              className="underline"
                              onClick={() => router.push("/signup")}
                            >
                              Sign up for free
                            </button>
                          </p>
                        </div>
                      </form>
                    </div>
                  </div>
                </div>

                <div className="flex flex-1 flex-col items-center justify-center min-w-0">
                  <div
                    className="relative w-full"
                    style={{
                      maxWidth: "550px",
                      aspectRatio: "1.507",
                      maxHeight: "60vh",
                    }}
                  >
                    <div className="flex h-full items-center justify-center rounded-xl bg-gray-50">
                      <div className="text-center text-gray-400">
                        <div className="mx-auto mb-3 h-12 w-12 rounded-full bg-gray-200" />
                        <p className="text-sm">
                          Career path graphic placeholder
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Steps 2-6: Reset Password and other steps (same for both desktop and laptop) */}
      {step >= 2 && step <= 6 && (
        <div className="relative z-[1000] w-full bg-white flex flex-col overflow-hidden max-w-[480px] h-[560px] mx-auto">
          <StepHeader />
          <div className="flex-1 px-6 pb-6 overflow-y-auto">
            {/* Step 2: Forgot Password */}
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
                            className={`w-full rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-primary ${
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
                            <p className="mt-2 text-xs text-[#A41414] font-[family-name:var(--font-be-vietnam-pro)]">
                              {forgotPasswordEmailError}
                            </p>
                          ) : (
                            <p className="mt-2 text-xs text-gray-500">
                              We&apos;ll send a verification code to this email
                              if it matches an existing Talentix account.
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
                          className="w-full rounded-lg px-4 py-3 font-semibold disabled:opacity-50 bg-background-brand text-text-primary"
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
                            setStep(3);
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
                          className={`w-full rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-primary ${
                            password &&
                            hasUppercase &&
                            hasLowercase &&
                            hasNumber &&
                            hasMinLength
                              ? "border-[#46E9D9] bg-[#f7fffe]"
                              : step >= 4
                                ? "border-[#46E9D9] bg-[#f7fffe]"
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
                          hasUppercase ? "bg-green-400" : "bg-gray-300"
                        }`}
                      />
                      <div
                        className={`h-1 rounded-full transition-all flex-1 ${
                          hasLowercase ? "bg-green-400" : "bg-gray-300"
                        }`}
                      />
                      <div
                        className={`h-1 rounded-full transition-all flex-1 ${
                          hasNumber ? "bg-green-400" : "bg-gray-300"
                        }`}
                      />
                      <div
                        className={`h-1 rounded-full transition-all flex-1 ${
                          hasMinLength ? "bg-green-400" : "bg-gray-300"
                        }`}
                      />
                    </div>

                    {/* Password Requirements - Checkboxes with labels (vertical) */}
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <div
                          className={`w-3 h-3 rounded border-2 flex items-center justify-center transition-all ${
                            hasUppercase
                              ? "bg-green-400 border-[#3fb68e]"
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
                              ? "bg-green-400 border-[#3fb68e]"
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
                              ? "bg-green-400 border-[#3fb68e]"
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
                              ? "bg-green-400 border-[#3fb68e]"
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
                          className={`w-full rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-primary ${
                            confirmPassword && password === confirmPassword
                              ? "border-[#46E9D9] bg-[#f7fffe]"
                              : step >= 5
                                ? "border-[#46E9D9] bg-[#f7fffe]"
                                : "border-gray-300"
                          }`}
                          value={confirmPassword}
                          onChange={(e) => {
                            setConfirmPassword(e.currentTarget.value);
                            if (
                              e.currentTarget.value === password &&
                              password
                            ) {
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
                      className="w-full rounded-lg px-4 py-3 font-semibold disabled:opacity-50 disabled:cursor-not-allowed bg-background-brand text-text-primary"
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
                      className="w-full rounded-lg px-4 py-3 font-semibold bg-background-brand text-text-primary"
                    >
                      Login
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
