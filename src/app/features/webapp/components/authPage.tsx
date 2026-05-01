"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@app/lib/hooks/useAuth";
import { store } from "@app/lib/redux/store";
import {
  hasScreeningSignupContextInStorage,
  postAuthRedirectPath,
  SCREENING_CTX_STORAGE_KEY,
  SCREENING_SIGNUP_STORAGE_KEY,
} from "@app/features/webapp/onboarding/config/talent-onboarding-mode";
import {
  SIGNUP_VERIFY_OTP_RESUME_PASSWORD_KEY,
  SIGNUP_VERIFY_PENDING_TOKEN_KEY,
} from "@app/lib/auth/signup-verify-storage";
import {
  decodeScreeningPayloadFromSearchParam,
  type ScreeningSignupPayload,
} from "@app/features/webapp/onboarding/config/screening-signup-payload";
import { useAppDispatch, useAppSelector } from "@app/lib/redux/hooks";
import {
  clearError as clearAuthErrorAction,
  resendSignupOtp,
  sendSignupOtp,
  verifySignupOtp,
} from "@app/lib/redux/slices/authSlice";
import { verifyPasswordResetCode } from "firebase/auth";
import { authAPI } from "@app/lib/api/endpoints/auth";
import { prepareOnboardingWorkspaceSession } from "@app/features/webapp/onboarding/config/prepare-onboarding-workspace-session";
import { resolveAndPersistScreeningRequestId } from "@app/lib/screening/screening-storage";
import toast from "react-hot-toast";
import { getAuthInstance } from "@app/lib/firebase";
import { Logo } from "@components/ui/Logo";
import { PivotorLogo } from "@app/features/webapp/onboarding/components/shared/PivotorLogo";
import { cn } from "@lib/utils";
import { useForm } from "../../../../hooks/useForm";
import { FormField, FormGlobalError, Input } from "@components/ui/FormField";
import { PRESETS } from "@lib/validation";
import type { FormSchema } from "@lib/validation";
import {
  FORGOT_PASSWORD_INVALID_EMAIL_MESSAGE,
  isEmailNotVerifiedMessage,
  isSignupEmailAlreadyExistsDetail,
  isValidEmailFormat,
  parseResetRequiresVerificationDetail,
  SIGNUP_ACCOUNT_EXISTS_ERROR,
} from "@app/lib/authErrors";
import { buildLinkedInOAuthState } from "@app/lib/linkedinOAuth";
import { isOAuthSignupMethodConflictMessage } from "@app/lib/auth/oauthSignupErrors";

type AuthMode = "login" | "signup";
type LoginStep = 0 | 1 | 2 | 3 | 4 | 5 | 6;
type SignupStep = 0 | 1;
type SignupVerifyVariant = "almostThere" | "verifyFirst";

const LOGIN_FORM_SCHEMA: FormSchema<{
  email: string;
  password: string;
  rememberMe: boolean;
}> = {
  email: PRESETS.email,
  password: PRESETS.password,
};

const SIGNUP_FORM_SCHEMA: FormSchema<{
  email: string;
  password: string;
}> = {
  email: PRESETS.email,
  password: PRESETS.password,
};

const LOGIN_CREDENTIALS_ERROR =
  "Incorrect email or password. Please try again.";
const LOGIN_LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes
const LOGIN_LOCKOUT_KEY = "login_locked_until";
const LOGIN_TOO_MANY_ATTEMPTS_ERROR =
  "Too many failed attempts. Please try again in";
const LOGIN_REQUIRED_FIELDS_ERROR =
  "Please fill in all required fields to create your account.";
const NO_ACCOUNT_ERROR = "No account found with that email. Please sign up.";
const LINKEDIN_NO_ACCOUNT_ERROR = "No account found. Please sign up.";
const LINKEDIN_SESSION_ERROR = "Something went wrong please try again.";
const GOOGLE_LOGIN_ERROR =
  "Something went wrong with your google log in. Please try again.";
const LINKEDIN_LOGIN_ERROR =
  "Something went wrong with your LinkedIn log in. Please try again.";
const GENERIC_LOGIN_ERROR = "Something went wrong. Please try again.";
const SIGNUP_REQUIRED_FIELDS_ERROR =
  "Please fill in all required fields to create your account.";
const SIGNUP_INVALID_EMAIL_ERROR = "Please enter a valid email address";
const SIGNUP_GOOGLE_METHOD_EXISTS_ERROR =
  "This email is already associated with another sign-in method. Please use your original sign-in method.";
const SIGNUP_SERVER_ERROR =
  "We couldn't create your account. Please try again.";
const SIGNUP_GOOGLE_RETRY_ERROR =
  "Whoops! We hit an unexpected error. Please try again by clicking the button below.";
const SIGNUP_GOOGLE_RETRY_CTA = "Try again or sign up with a different account";
const LINKEDIN_LOGIN_CONSENT_DENIED_CTA =
  "Try again or log in with a different account";
const SIGNUP_LINKEDIN_CSRF_ERROR =
  "Sign up failed for security reasons. Please try again.";
const SIGNUP_LINKEDIN_VERIFY_ERROR =
  "We couldn't verify your LinkedIn account. Please try again.";
const SIGNUP_LINKEDIN_SESSION_ERROR = "Something went wrong. Please try again.";
const SIGNUP_LINKEDIN_EXISTS_ERROR =
  "An account with this email already exists. Please log in.";

type LinkedinSignupToastVariant =
  | "csrf"
  | "verify"
  | "session"
  | "method"
  | "exists";
const RESEND_COOLDOWN_SECONDS = 30;
/** Successful Resend API calls per session before redirect; 5th click → /campaign (no send). */
const RESEND_MAX_SENDS_PER_SESSION = 4;
const RESEND_COUNT_SESSION_KEY = "signup_verify_resend_count";
const RESEND_COOLDOWN_UNTIL_SESSION_KEY = "signup_verify_resend_cooldown_until";
const OTP_PURPOSE = "signup";
const OTP_CALLER_SERVICE = "talent-backend";
const OTP_TEMPLATE_KEY = "auth.talent_signup_otp";
const OTP_CODE_LENGTH = 6;

/** Persists signup vs login tab after URL params are stripped for screening links. */
const SCREENING_AUTH_TAB_STORAGE_KEY = "screening_auth_tab";

const SCREENING_GENERIC_DECODE_ERROR =
  "Failed to load screening details — please contact your recruiter.";

const SCREENING_CTX_EMAIL_QUERY_ERROR = {
  expired: "This screening link has expired. Please contact your recruiter.",
  invalid: "This screening link is invalid. Please contact your recruiter.",
  not_found: "Screening not found. Please contact your recruiter.",
} as const;

/** Placeholder when tenant logo URL is missing or fails (`public/Institution_Logo.svg`). */
const TENANT_LOGO_FALLBACK_SRC = "/Institution_Logo.svg";

function ScreeningTenantLogoImg({
  src,
  alt,
}: {
  src?: string | null;
  alt: string;
}) {
  const [imgError, setImgError] = React.useState(false);
  React.useEffect(() => {
    setImgError(false);
  }, [src]);
  const trimmed = String(src ?? "").trim();
  const useFallback = !trimmed || imgError;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- tenant URL or static public fallback
    <img
      src={useFallback ? TENANT_LOGO_FALLBACK_SRC : trimmed}
      alt={useFallback ? "" : alt}
      className="h-full w-full object-contain"
      onError={() => setImgError(true)}
      {...(useFallback ? { "aria-hidden": true as const } : {})}
    />
  );
}

function parseScreeningPayloadFromLocalStorage(): ScreeningSignupPayload | null {
  if (typeof localStorage === "undefined") return null;
  try {
    const raw = localStorage.getItem(SCREENING_CTX_STORAGE_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw) as ScreeningSignupPayload;
    if (typeof p.slug !== "string" || !p.slug.trim()) return null;
    if (!p.branding || typeof p.branding !== "object") return null;
    return p;
  } catch {
    return null;
  }
}

function isInvalidCredentialLoginError(msg: string): boolean {
  const m = String(msg).toLowerCase();
  return (
    m.includes("invalid credential") ||
    m.includes("invalid email or password") ||
    m.includes("wrong password") ||
    m.includes("incorrect password") ||
    m.includes("unauthorized") ||
    /\b401\b/.test(m)
  );
}

function isNoAccountError(msg: string): boolean {
  const m = String(msg).toLowerCase();
  return (
    m.includes("no account found") ||
    m.includes("please sign up") ||
    /\b404\b/.test(m)
  );
}

function isTooManyLoginAttemptsError(msg: string): boolean {
  const m = String(msg).toLowerCase();
  return (
    m.includes("too many failed attempts") ||
    m.includes("too many attempts") ||
    m.includes("too many requests") ||
    m.includes("try again in") ||
    m.includes("try again later") ||
    m.includes("too_many_attempts_try_later") ||
    /\b429\b/.test(m)
  );
}

function isGoogleTokenVerificationError(msg: string): boolean {
  const m = String(msg).toLowerCase();
  return (
    m.includes("authentication failed") ||
    m.includes("invalid") ||
    m.includes("token") ||
    m.includes("verification") ||
    m.includes("unauthorized") ||
    /\b401\b/.test(m)
  );
}

function isGoogleSignupDeniedConsentError(msg: string, code = ""): boolean {
  const m = `${String(msg)} ${String(code)}`.toLowerCase();
  return (
    m.includes("access_denied") ||
    m.includes("access denied") ||
    m.includes("consent") ||
    m.includes("denied") ||
    m.includes("cancelled") ||
    m.includes("canceled")
  );
}

export default function AuthPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const {
    login,
    signup,
    loginWithGoogle,
    isLoading,
    error,
    createSession,
    clearError,
  } = useAuth();

  const [mode, setMode] = React.useState<AuthMode>("signup");
  const [loginStep, setLoginStep] = React.useState<LoginStep>(0);
  const [signupStep, setSignupStep] = React.useState<SignupStep>(0);
  const [isOAuthLoading, setIsOAuthLoading] = React.useState(false);

  React.useEffect(() => {
    // Clear shared auth-slice errors so backend messages do not leak across tabs.
    dispatch(clearAuthErrorAction());
  }, [mode, dispatch]);
  /** Reset-password wizard (steps) */
  const [showResetPassword, setShowResetPassword] = React.useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);
  /** Login tab email/password form */
  const [showLoginPassword, setShowLoginPassword] = React.useState(false);
  /** Sign up tab password field */
  const [showSignupPassword, setShowSignupPassword] = React.useState(false);
  const [isPasswordFocused, setIsPasswordFocused] = React.useState(false);
  const [focusedField, setFocusedField] = React.useState<string | null>(null);
  const [resetEmailSent, setResetEmailSent] = React.useState(false);
  const [resetEmailError, setResetEmailError] = React.useState<string | null>(
    null,
  );
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [isResetSubmitting, setIsResetSubmitting] = React.useState(false);
  const [hasUppercase, setHasUppercase] = React.useState(false);
  const [hasLowercase, setHasLowercase] = React.useState(false);
  const [hasNumber, setHasNumber] = React.useState(false);
  const [hasSpecialCharacter, setHasSpecialCharacter] = React.useState(false);
  const [hasMinLength, setHasMinLength] = React.useState(false);
  const [resetRequiredFieldsError, setResetRequiredFieldsError] =
    React.useState(false);
  const [resetMismatchError, setResetMismatchError] = React.useState(false);
  const [loginCredentialsError, setLoginCredentialsError] =
    React.useState(false);
  const [loginTooManyAttempts, setLoginTooManyAttempts] = React.useState(false);
  const [invalidLoginAttempts, setInvalidLoginAttempts] = React.useState(0);
  const [lockoutSecondsLeft, setLockoutSecondsLeft] = React.useState(0);
  const [loginNoAccountError, setLoginNoAccountError] = React.useState(false);
  const [linkedinNoAccountError, setLinkedinNoAccountError] =
    React.useState(false);
  const [linkedinSessionFailed, setLinkedinSessionFailed] =
    React.useState(false);
  const [linkedinLoginError, setLinkedinLoginError] = React.useState(false);
  const [showLoginEnterRequiredError, setShowLoginEnterRequiredError] =
    React.useState(false);
  const [
    showLoginRequiredFieldHighlights,
    setShowLoginRequiredFieldHighlights,
  ] = React.useState(false);
  const [loginSubmitAttempted, setLoginSubmitAttempted] = React.useState(false);
  const [showLoginErrorScreen, setShowLoginErrorScreen] = React.useState(false);
  const [googleLoginError, setGoogleLoginError] = React.useState<
    "token" | "generic" | null
  >(null);
  const [showSignupEnterRequiredError, setShowSignupEnterRequiredError] =
    React.useState(false);
  const [
    showSignupRequiredFieldHighlights,
    setShowSignupRequiredFieldHighlights,
  ] = React.useState(false);
  const [signupSubmitAttempted, setSignupSubmitAttempted] =
    React.useState(false);
  const [signupToastVariant, setSignupToastVariant] = React.useState<
    "exists" | "googleMethod" | "server" | null
  >(null);
  const [linkedinSignupToastVariant, setLinkedinSignupToastVariant] =
    React.useState<LinkedinSignupToastVariant | null>(null);
  /** LinkedIn/Google consent cancel + LinkedIn signup/login denied — one shared screen. */
  const [showSignupGoogleErrorScreen, setShowSignupGoogleErrorScreen] =
    React.useState(false);
  const [googleSignupInlineError, setGoogleSignupInlineError] = React.useState<
    "generic" | null
  >(null);
  const [signupVerificationPhase, setSignupVerificationPhase] = React.useState<
    "sent" | "resent" | null
  >(null);
  const [signupVerifyVariant, setSignupVerifyVariant] =
    React.useState<SignupVerifyVariant>("verifyFirst");
  const [pendingSignupEmail, setPendingSignupEmail] = React.useState("");
  const [resendVerificationBusy, setResendVerificationBusy] =
    React.useState(false);
  const [resendVerificationError, setResendVerificationError] = React.useState<
    string | null
  >(null);
  const [resendCooldownLeft, setResendCooldownLeft] = React.useState(0);
  const [resendClicksUsed, setResendClicksUsed] = React.useState(0);
  const [signupOtpCode, setSignupOtpCode] = React.useState("");
  const [verifyOtpBusy, setVerifyOtpBusy] = React.useState(false);
  const [otpExpiresLeft, setOtpExpiresLeft] = React.useState(0);
  const loginSetPasswordRef = React.useRef<(value: string) => void>(() => {});
  const signupSubmitSourceRef = React.useRef<"button" | "enter">("button");
  const [screeningPayload, setScreeningPayload] =
    React.useState<ScreeningSignupPayload | null>(null);
  const [screeningLinkError, setScreeningLinkError] = React.useState<
    string | null
  >(null);
  const [screeningPrimaryCtaHovered, setScreeningPrimaryCtaHovered] =
    React.useState(false);
  const [loginPrimaryCtaHovered, setLoginPrimaryCtaHovered] =
    React.useState(false);
  const otpState = useAppSelector((state) => state.auth);

  const secondsUntil = React.useCallback((iso: string | null | undefined) => {
    if (!iso) return 0;
    const target = new Date(iso).getTime();
    if (!Number.isFinite(target)) return 0;
    return Math.max(0, Math.ceil((target - Date.now()) / 1000));
  }, []);

  const startSignupOtpFlow = React.useCallback(
    async (
      targetEmail: string,
      fullNameHint?: string,
      variant?: SignupVerifyVariant,
      resumeLoginPassword?: string,
    ) => {
      const trimmedEmail = targetEmail.trim();
      if (!trimmedEmail) return;
      const derivedName =
        (fullNameHint || trimmedEmail.split("@")[0] || "User").trim() || "User";
      const idempotencyKey = `talent-signup-otp-${trimmedEmail}-${Date.now()}`;
      const response = await dispatch(
        sendSignupOtp({
          email: trimmedEmail,
          purpose: OTP_PURPOSE,
          caller_service: OTP_CALLER_SERVICE,
          notification_template_key: OTP_TEMPLATE_KEY,
          extra_variables: { user_name: derivedName },
          idempotency_key: idempotencyKey,
        }),
      );
      if (sendSignupOtp.rejected.match(response)) {
        const msg =
          typeof response.payload === "string"
            ? response.payload
            : "Could not send verification code.";
        setResendVerificationError(msg);
        return;
      }
      setPendingSignupEmail(trimmedEmail);
      if (typeof sessionStorage !== "undefined") {
        sessionStorage.setItem("signup_verify_email", trimmedEmail);
        const pendingToken = store.getState().auth.pendingToken;
        if (pendingToken) {
          sessionStorage.setItem(SIGNUP_VERIFY_PENDING_TOKEN_KEY, pendingToken);
        }
        if (resumeLoginPassword) {
          sessionStorage.setItem(
            SIGNUP_VERIFY_OTP_RESUME_PASSWORD_KEY,
            resumeLoginPassword,
          );
        } else {
          sessionStorage.removeItem(SIGNUP_VERIFY_OTP_RESUME_PASSWORD_KEY);
        }
      }
      setSignupVerifyVariant(variant ?? "verifyFirst");
      setSignupVerificationPhase("sent");
      setResendVerificationError(null);
      setResendCooldownLeft(secondsUntil(response.payload.resend_available_at));
      setOtpExpiresLeft(secondsUntil(response.payload.expires_at));
      router.replace(
        `/auth/verify-email?email=${encodeURIComponent(trimmedEmail)}`,
      );
    },
    [dispatch, router, secondsUntil],
  );

  // Login submit: authenticate, establish session, then onboarding or hub / screening destination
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
        const msg = (result.payload as string) || error || "Login failed";
        if (isEmailNotVerifiedMessage(msg)) {
          setLoginCredentialsError(false);
          setLoginNoAccountError(false);
          setLoginTooManyAttempts(false);
          setInvalidLoginAttempts(0);
          setLinkedinNoAccountError(false);
          setLinkedinSessionFailed(false);
          setLinkedinLoginError(false);
          setGoogleLoginError(null);
          setSignupToastVariant(null);
          setResendVerificationError(null);
          await startSignupOtpFlow(
            trimmedEmail,
            trimmedEmail.split("@")[0],
            "verifyFirst",
            String(values.password),
          );
          setMode("signup");
          loginSetPasswordRef.current("");
          return;
        }
        if (isTooManyLoginAttemptsError(msg)) {
          setLoginTooManyAttempts(true);
          setInvalidLoginAttempts(3);
          setLoginNoAccountError(false);
          setLoginCredentialsError(false);
          setLinkedinNoAccountError(false);
          setLinkedinSessionFailed(false);
          setLinkedinLoginError(false);
          return;
        }
        if (isNoAccountError(msg)) {
          setLoginNoAccountError(true);
          setLoginCredentialsError(false);
          setLoginTooManyAttempts(false);
          setInvalidLoginAttempts(0);
          setLinkedinNoAccountError(false);
          setLinkedinSessionFailed(false);
          setLinkedinLoginError(false);
          setGoogleLoginError(null);
          setSignupToastVariant(null);
          setResendVerificationError(null);
          return;
        }
        if (isInvalidCredentialLoginError(msg)) {
          const nextAttempts = invalidLoginAttempts + 1;
          const shouldLockout = nextAttempts >= 3;
          setInvalidLoginAttempts(nextAttempts);
          setLoginCredentialsError(!shouldLockout);
          setLoginTooManyAttempts(shouldLockout);
          if (shouldLockout) {
            const lockedUntil = Date.now() + LOGIN_LOCKOUT_DURATION_MS;
            localStorage.setItem(LOGIN_LOCKOUT_KEY, String(lockedUntil));
            setLockoutSecondsLeft(Math.ceil(LOGIN_LOCKOUT_DURATION_MS / 1000));
          }
          setLoginNoAccountError(false);
          setLinkedinNoAccountError(false);
          setLinkedinSessionFailed(false);
          setLinkedinLoginError(false);
          loginSetPasswordRef.current("");
          if (!shouldLockout) {
            throw new Error(LOGIN_CREDENTIALS_ERROR);
          }
          return;
        }
        setShowLoginErrorScreen(true);
        return;
      }
      try {
        const authState = store.getState().auth;
        const hasCompletedOnboarding = authState.hasCompletedOnboarding;
        const sessionResult = await createSession(!!values.rememberMe);
        if (
          sessionResult &&
          typeof sessionResult === "object" &&
          "type" in sessionResult &&
          String(sessionResult.type).includes("rejected")
        ) {
          throw new Error("Session creation failed, please retry login.");
        }
        setInvalidLoginAttempts(0);
        setLoginTooManyAttempts(false);
        // Always mint workspace + resolve screening sr_id post-login.
        // Prior gating kept commented for traceability:
        //   if (!hasCompletedOnboarding) {
        //     if (!hasScreeningSignupContextInStorage()) { ws-init }
        //   }
        // prepareOnboardingWorkspaceSession now returns a typed result
        // ({ok, …}) instead of throwing; the legacy try/catch is no longer
        // needed but is kept commented for traceability.
        const wsResult = await prepareOnboardingWorkspaceSession();
        if (!wsResult.ok) {
          console.warn(
            "[authPage login] prepareOnboardingWorkspaceSession failed",
            wsResult.error,
          );
          toast.error(
            "Workspace not ready — some features may be unavailable. Please retry from the menu.",
          );
        }
        if (hasScreeningSignupContextInStorage()) {
          await resolveAndPersistScreeningRequestId();
        }
        router.replace(postAuthRedirectPath(hasCompletedOnboarding));
      } catch (sessionErr: unknown) {
        console.error("Session creation failed:", sessionErr);
        throw new Error("Session creation failed, please retry login.");
      }
    },
  });

  const signupForm = useForm({
    initialValues: { email: "", password: "" },
    schema: SIGNUP_FORM_SCHEMA,
    validateOnBlur: false,
    onSubmit: async (values) => {
      const emailVal = String(values.email).trim();
      const local = emailVal.split("@")[0] ?? "";
      const full_name = local.replace(/[._-]+/g, " ").trim() || "User";

      // Strict signup gate (defense-in-depth). The /screen page already
      // pre-routes existing accounts to login mode, but a stale storage
      // value or a direct deep-link to ?mode=screening_signup could land
      // an existing user here. Refuse the submit and switch to login mode
      // when the cached resolve says the email already has an account.
      try {
        if (typeof window !== "undefined") {
          const resolvedRaw = localStorage.getItem("screening_resolved");
          if (resolvedRaw) {
            const resolved = JSON.parse(resolvedRaw) as {
              account_exists?: boolean;
              candidate_email?: string;
            };
            if (
              resolved?.account_exists === true &&
              resolved?.candidate_email?.toLowerCase() ===
                emailVal.toLowerCase()
            ) {
              setSignupVerificationPhase(null);
              setResendVerificationError(null);
              setSignupToastVariant("exists");
              return;
            }
          }
        }
      } catch {
        /* ignore — guard is best-effort, backend still 409s for duplicates */
      }

      const signupPayload: Parameters<typeof signup>[0] = {
        email: emailVal,
        password: String(values.password),
        full_name,
      };
      if (screeningPayload?.slug) {
        signupPayload.screening_slug = screeningPayload.slug;
      }
      const result = await signup(signupPayload);
      if (result.type && result.type.includes("rejected")) {
        const msg =
          result && typeof result === "object" && "payload" in result
            ? String((result as { payload?: unknown }).payload ?? "")
            : String(error ?? "Signup failed");
        if (isSignupEmailAlreadyExistsDetail(msg)) {
          setSignupVerificationPhase(null);
          setResendVerificationError(null);
          setSignupToastVariant("exists");
          return;
        }
        setSignupToastVariant("server");
        throw new Error(msg || "Signup failed");
      }
      setSignupToastVariant(null);
      setResendVerificationError(null);
      await startSignupOtpFlow(emailVal, full_name, "almostThere");
    },
  });

  const {
    values: loginValues,
    errors: loginErrors,
    touched: loginTouched,
    formError: loginFormError,
    handleChange: loginHandleChange,
    handleBlur: loginHandleBlur,
    handleSubmit: loginHandleSubmit,
    setFieldValue: loginSetFieldValue,
    reset: resetLoginForm,
  } = loginForm;

  loginSetPasswordRef.current = (value: string) => {
    loginSetFieldValue("password", value);
  };

  // On mount: restore lockout state from localStorage so page refresh doesn't bypass it
  React.useEffect(() => {
    const lockedUntil = Number(localStorage.getItem(LOGIN_LOCKOUT_KEY) ?? 0);
    if (lockedUntil > Date.now()) {
      setLoginTooManyAttempts(true);
      setLockoutSecondsLeft(Math.ceil((lockedUntil - Date.now()) / 1000));
    } else if (lockedUntil) {
      localStorage.removeItem(LOGIN_LOCKOUT_KEY);
    }
  }, []);

  // Auto-unlock when the 15-minute lockout expires
  React.useEffect(() => {
    if (!loginTooManyAttempts) return;
    const lockedUntil = Number(localStorage.getItem(LOGIN_LOCKOUT_KEY) ?? 0);
    const remaining = lockedUntil - Date.now();
    if (remaining <= 0) {
      setLoginTooManyAttempts(false);
      setInvalidLoginAttempts(0);
      setLockoutSecondsLeft(0);
      localStorage.removeItem(LOGIN_LOCKOUT_KEY);
      return;
    }
    const unlockTimer = setTimeout(() => {
      setLoginTooManyAttempts(false);
      setInvalidLoginAttempts(0);
      setLockoutSecondsLeft(0);
      localStorage.removeItem(LOGIN_LOCKOUT_KEY);
    }, remaining);
    return () => clearTimeout(unlockTimer);
  }, [loginTooManyAttempts]);

  // Countdown tick — updates displayed seconds every second while locked out
  React.useEffect(() => {
    if (!loginTooManyAttempts) return;
    const interval = setInterval(() => {
      const lockedUntil = Number(localStorage.getItem(LOGIN_LOCKOUT_KEY) ?? 0);
      const secs = Math.ceil((lockedUntil - Date.now()) / 1000);
      setLockoutSecondsLeft(Math.max(secs, 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [loginTooManyAttempts]);

  const loginFieldChange = React.useCallback(
    (
      e: React.ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >,
    ) => {
      const name = e.target.name;
      if (name === "email" || name === "password") {
        setLoginCredentialsError(false);
        setLoginNoAccountError(false);
        setLinkedinNoAccountError(false);
        setLinkedinSessionFailed(false);
        setLinkedinLoginError(false);
        setLoginSubmitAttempted(false);
        setShowLoginEnterRequiredError(false);
        setShowLoginRequiredFieldHighlights(false);
        setGoogleLoginError(null);
        // Keep consecutive-attempt count when user re-enters password.
        // Reset only when email changes (new identity / fresh attempt sequence).
        if (name === "email") {
          setLoginTooManyAttempts(false);
          setInvalidLoginAttempts(0);
        }
      }
      loginHandleChange(e);
    },
    [loginHandleChange],
  );

  const {
    values: signupValues,
    errors: signupErrors,
    touched: signupTouched,
    formError: signupFormError,
    handleChange: signupHandleChange,
    handleBlur: signupHandleBlur,
    handleSubmit: signupHandleSubmit,
    setFieldValue: signupSetFieldValue,
    reset: resetSignupForm,
  } = signupForm;
  const signupFieldChange = React.useCallback(
    (
      e: React.ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >,
    ) => {
      setShowSignupEnterRequiredError(false);
      setShowSignupRequiredFieldHighlights(false);
      setSignupSubmitAttempted(false);
      setSignupToastVariant(null);
      setLinkedinSignupToastVariant(null);
      setShowSignupGoogleErrorScreen(false);
      setGoogleSignupInlineError(null);
      signupHandleChange(e);
    },
    [signupHandleChange],
  );

  /** Clears email/password state when returning from OAuth/error screens; same route may not remount. */
  const clearFormsAfterOAuthReturn = React.useCallback(() => {
    resetLoginForm();
    resetSignupForm();
    dispatch(clearAuthErrorAction());
    setShowLoginPassword(false);
    setShowSignupPassword(false);
  }, [resetLoginForm, resetSignupForm, dispatch]);

  const clearFormsAfterOAuthReturnRef = React.useRef(
    clearFormsAfterOAuthReturn,
  );
  const loginSetFieldValueRef = React.useRef(loginSetFieldValue);
  const signupSetFieldValueRef = React.useRef(signupSetFieldValue);
  React.useEffect(() => {
    clearFormsAfterOAuthReturnRef.current = clearFormsAfterOAuthReturn;
    loginSetFieldValueRef.current = loginSetFieldValue;
    signupSetFieldValueRef.current = signupSetFieldValue;
  }, [clearFormsAfterOAuthReturn, loginSetFieldValue, signupSetFieldValue]);

  const passwordRequirements = React.useMemo(
    () => ({
      minLength: (signupValues.password ?? "").length >= 8,
      hasUppercase: /[A-Z]/.test(signupValues.password ?? ""),
      hasLowercase: /[a-z]/.test(signupValues.password ?? ""),
      hasNumber: /[0-9]/.test(signupValues.password ?? ""),
    }),
    [signupValues.password],
  );
  const passwordStrength = React.useMemo(
    () => Object.values(passwordRequirements).filter(Boolean).length,
    [passwordRequirements],
  );

  const isLoginFormValid = Boolean(
    loginValues.email?.trim() &&
    loginValues.password &&
    !loginErrors.email &&
    !loginErrors.password,
  );
  const isLoginPrimaryButtonEnabled = isLoginFormValid && !loginNoAccountError;
  const showStayLoggedIn = Boolean(
    loginValues.email?.trim() && loginValues.password,
  );
  const loginEmailValue = (loginValues.email ?? "").trim();
  const loginEmailHasValue = Boolean(loginEmailValue);
  const isLoginEmailFormatValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
    loginEmailValue,
  );
  const canValidateLoginEmailFormat = Boolean(
    loginSubmitAttempted && loginValues.password && loginEmailHasValue,
  );
  const showLoginInvalidEmailError = Boolean(
    canValidateLoginEmailFormat && !isLoginEmailFormatValid,
  );
  const loginMissingRequiredFields = Boolean(
    !loginValues.email?.trim() || !loginValues.password,
  );
  const loginSemanticError = "var(--text-danger, #A41414)";
  const showLoginRequiredBanner = Boolean(
    showLoginEnterRequiredError ||
    (!loginCredentialsError &&
      !loginNoAccountError &&
      !linkedinNoAccountError &&
      !linkedinSessionFailed &&
      !linkedinLoginError &&
      loginTouched.email &&
      loginTouched.password &&
      (!loginValues.email?.trim() || !loginValues.password) &&
      !loginFormError &&
      !error),
  );
  const showLoginEmailError = Boolean(
    (showLoginRequiredFieldHighlights && !loginValues.email?.trim()) ||
    loginTooManyAttempts ||
    showLoginInvalidEmailError ||
    (loginSubmitAttempted && loginTouched.email && !!loginErrors.email),
  );
  const showLoginPasswordRequiredError = Boolean(
    showLoginRequiredFieldHighlights && !loginValues.password,
  );
  const showLoginInlineCredentialError = Boolean(
    loginCredentialsError || loginNoAccountError,
  );
  const hasLoginGlobalAuthFailure = Boolean(
    linkedinNoAccountError || linkedinSessionFailed,
  );
  // Global auth-failure banners should override field-required hints to avoid conflicting guidance.
  const loginEmailFieldError =
    showLoginRequiredFieldHighlights && !loginValues.email?.trim()
      ? undefined
      : showLoginInvalidEmailError
        ? SIGNUP_INVALID_EMAIL_ERROR
        : loginSubmitAttempted
          ? loginErrors.email
          : undefined;
  const loginPasswordFieldError =
    loginCredentialsError ||
    hasLoginGlobalAuthFailure ||
    !showLoginPasswordRequiredError
      ? undefined
      : loginErrors.password;
  const loginPasswordErrorChrome = Boolean(
    showLoginPasswordRequiredError ||
    loginCredentialsError ||
    loginTooManyAttempts,
  );
  const loginGlobalErrorDisplay = linkedinSessionFailed
    ? LINKEDIN_SESSION_ERROR
    : linkedinNoAccountError
      ? LINKEDIN_NO_ACCOUNT_ERROR
      : showLoginInlineCredentialError
        ? null
        : loginTooManyAttempts
          ? null
          : loginSubmitAttempted
            ? loginFormError || error || null
            : null;
  const showLoginErrorBox = Boolean(
    loginGlobalErrorDisplay && hasLoginGlobalAuthFailure,
  );
  const showGoogleLoginErrorBox = Boolean(googleLoginError);
  const inlineLoginErrorMessage =
    googleLoginError === "token"
      ? GOOGLE_LOGIN_ERROR
      : googleLoginError === "generic"
        ? GENERIC_LOGIN_ERROR
        : showLoginErrorBox
          ? loginGlobalErrorDisplay
          : null;
  const showInlineLoginErrorBox = showLoginErrorBox || showGoogleLoginErrorBox;
  const loginInlineCredentialErrorMessage = loginCredentialsError
    ? LOGIN_CREDENTIALS_ERROR
    : null;
  const lockoutMinutes = Math.floor(lockoutSecondsLeft / 60);
  const lockoutSecs = lockoutSecondsLeft % 60;
  const lockoutTimerLabel = `${lockoutMinutes}:${String(lockoutSecs).padStart(2, "0")}`;
  const loginTooManyAttemptsMessage = loginTooManyAttempts
    ? `${LOGIN_TOO_MANY_ATTEMPTS_ERROR} ${lockoutTimerLabel}.`
    : null;
  const hasLoginFieldErrorMessage = Boolean(
    loginEmailFieldError ||
    loginPasswordFieldError ||
    loginInlineCredentialErrorMessage ||
    loginTooManyAttemptsMessage,
  );
  const shouldShowLoginRequiredBanner = Boolean(
    showLoginRequiredBanner &&
    !showInlineLoginErrorBox &&
    !hasLoginFieldErrorMessage,
  );
  const signupEmailValue = (signupValues.email ?? "").trim();
  const signupEmailHasValue = Boolean(signupEmailValue);
  const isSignupEmailFormatValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
    signupEmailValue,
  );
  const canValidateSignupEmailFormat = Boolean(
    signupSubmitAttempted && signupValues.password && signupEmailHasValue,
  );
  const showSignupEmailFormatError =
    canValidateSignupEmailFormat && !isSignupEmailFormatValid;
  const signupEmailErrorDisplay = showSignupEmailFormatError
    ? SIGNUP_INVALID_EMAIL_ERROR
    : signupSubmitAttempted
      ? signupErrors.email
      : undefined;
  const showSignupEmailError = Boolean(
    signupToastVariant === "exists" ||
    showSignupEmailFormatError ||
    (showSignupRequiredFieldHighlights && !signupEmailHasValue) ||
    (signupSubmitAttempted &&
      (signupTouched.email || signupEmailHasValue) &&
      signupErrors.email),
  );
  const hasSignupFieldErrorMessage = Boolean(
    signupEmailErrorDisplay || (signupSubmitAttempted && signupErrors.password),
  );
  const shouldShowSignupRequiredFieldsMessage = Boolean(
    showSignupEnterRequiredError && !hasSignupFieldErrorMessage,
  );
  const showSignupPasswordError = Boolean(
    (showSignupRequiredFieldHighlights && !signupValues.password) ||
    (signupTouched.password && !!signupErrors.password),
  );
  const signupMissingRequiredFields = Boolean(
    !signupEmailHasValue || !signupValues.password,
  );
  const isSignupFormValid = Boolean(
    signupEmailHasValue &&
    isSignupEmailFormatValid &&
    signupValues.password &&
    !signupErrors.password &&
    passwordRequirements.minLength &&
    passwordRequirements.hasUppercase &&
    passwordRequirements.hasLowercase &&
    passwordRequirements.hasNumber,
  );
  const oauthSignupMethodConflict =
    signupToastVariant === "googleMethod" ||
    linkedinSignupToastVariant === "method";
  const signupSubmitBlocked =
    oauthSignupMethodConflict || signupToastVariant === "exists";
  const isSignupPrimaryButtonEnabled =
    isSignupFormValid && !signupSubmitBlocked;

  React.useEffect(() => {
    if (!loginMissingRequiredFields) {
      setShowLoginEnterRequiredError(false);
      setShowLoginRequiredFieldHighlights(false);
    }
  }, [loginMissingRequiredFields]);

  React.useEffect(() => {
    if (isSignupFormValid) {
      setShowSignupEnterRequiredError(false);
      setShowSignupRequiredFieldHighlights(false);
    }
  }, [isSignupFormValid]);

  React.useEffect(() => {
    if (mode !== "login") {
      setShowLoginEnterRequiredError(false);
      setShowLoginRequiredFieldHighlights(false);
    }
  }, [mode]);

  React.useEffect(() => {
    if (mode !== "signup") {
      setShowSignupEnterRequiredError(false);
      setShowSignupRequiredFieldHighlights(false);
      setGoogleSignupInlineError(null);
      setLinkedinSignupToastVariant(null);
      setSignupVerificationPhase(null);
      setSignupVerifyVariant("verifyFirst");
      setPendingSignupEmail("");
      setResendVerificationError(null);
    }
  }, [mode]);

  React.useEffect(() => {
    if (typeof sessionStorage === "undefined") return;
    const savedCount = Number(
      sessionStorage.getItem(RESEND_COUNT_SESSION_KEY) || "0",
    );
    setResendClicksUsed(
      Number.isFinite(savedCount) ? Math.max(0, savedCount) : 0,
    );
    const savedCooldownUntil = Number(
      sessionStorage.getItem(RESEND_COOLDOWN_UNTIL_SESSION_KEY) || "0",
    );
    const now = Date.now();
    if (Number.isFinite(savedCooldownUntil) && savedCooldownUntil > now) {
      const secs = Math.ceil((savedCooldownUntil - now) / 1000);
      setResendCooldownLeft(Math.max(0, secs));
    } else {
      setResendCooldownLeft(0);
      sessionStorage.removeItem(RESEND_COOLDOWN_UNTIL_SESSION_KEY);
    }
  }, []);

  React.useEffect(() => {
    if (resendCooldownLeft <= 0) return;
    const timer = window.setInterval(() => {
      setResendCooldownLeft((prev) => {
        if (prev <= 1) {
          if (typeof sessionStorage !== "undefined") {
            sessionStorage.removeItem(RESEND_COOLDOWN_UNTIL_SESSION_KEY);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendCooldownLeft]);

  React.useEffect(() => {
    if (!signupVerificationPhase) return;
    const nextCooldown = secondsUntil(otpState.otpResendAvailableAt);
    if (nextCooldown > 0) {
      setResendCooldownLeft(nextCooldown);
    }
    const nextExpiry = secondsUntil(otpState.otpExpiresAt);
    if (nextExpiry > 0) {
      setOtpExpiresLeft(nextExpiry);
    }
  }, [
    otpState.otpExpiresAt,
    otpState.otpResendAvailableAt,
    secondsUntil,
    signupVerificationPhase,
  ]);

  React.useEffect(() => {
    if (otpExpiresLeft <= 0) return;
    const timer = window.setInterval(() => {
      setOtpExpiresLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [otpExpiresLeft]);

  const redirectToCampaignForResendLimit = React.useCallback(() => {
    if (typeof sessionStorage !== "undefined") {
      sessionStorage.removeItem(RESEND_COUNT_SESSION_KEY);
      sessionStorage.removeItem(RESEND_COOLDOWN_UNTIL_SESSION_KEY);
      sessionStorage.removeItem("signup_verify_email");
      sessionStorage.removeItem(SIGNUP_VERIFY_PENDING_TOKEN_KEY);
      sessionStorage.removeItem(SIGNUP_VERIFY_OTP_RESUME_PASSWORD_KEY);
    }
    router.replace("/campaign");
  }, [router]);

  const getResendClicksCounted = React.useCallback((): number => {
    if (typeof sessionStorage === "undefined") return resendClicksUsed;
    const raw = Number(sessionStorage.getItem(RESEND_COUNT_SESSION_KEY) || "0");
    const n = Number.isFinite(raw) ? Math.max(0, raw) : resendClicksUsed;
    return Math.max(n, resendClicksUsed);
  }, [resendClicksUsed]);

  const isResendLimitReached = React.useCallback((): boolean => {
    if (getResendClicksCounted() >= RESEND_MAX_SENDS_PER_SESSION) {
      redirectToCampaignForResendLimit();
      return true;
    }
    return false;
  }, [getResendClicksCounted, redirectToCampaignForResendLimit]);

  const recordResendUsage = React.useCallback(() => {
    setResendClicksUsed((prev) => {
      const stored =
        typeof sessionStorage !== "undefined"
          ? Number(sessionStorage.getItem(RESEND_COUNT_SESSION_KEY) || "0")
          : 0;
      const base = Number.isFinite(stored) ? Math.max(prev, stored) : prev;
      const next = base + 1;
      if (typeof sessionStorage !== "undefined") {
        sessionStorage.setItem(RESEND_COUNT_SESSION_KEY, String(next));
      }
      return next;
    });
  }, []);

  const handleResendSignupVerification = React.useCallback(async () => {
    const em = pendingSignupEmail.trim();
    if (!em) return;
    if (resendCooldownLeft > 0) return;
    if (isResendLimitReached()) {
      return;
    }
    setResendVerificationError(null);
    setResendVerificationBusy(true);
    try {
      const userName = em.split("@")[0] || "User";
      const response = await dispatch(
        resendSignupOtp({
          email: em,
          purpose: OTP_PURPOSE,
          caller_service: OTP_CALLER_SERVICE,
          notification_template_key: OTP_TEMPLATE_KEY,
          extra_variables: { user_name: userName },
        }),
      );
      if (resendSignupOtp.rejected.match(response)) {
        const msg =
          typeof response.payload === "string"
            ? response.payload
            : "Could not resend email.";
        setResendVerificationError(msg);
        return;
      }
      setSignupVerificationPhase("resent");
      recordResendUsage();
      const nextCooldown = secondsUntil(response.payload.resend_available_at);
      const cooldownUntil = Date.now() + nextCooldown * 1000;
      setResendCooldownLeft(nextCooldown);
      setOtpExpiresLeft(secondsUntil(response.payload.expires_at));
      if (typeof sessionStorage !== "undefined") {
        sessionStorage.setItem(
          RESEND_COOLDOWN_UNTIL_SESSION_KEY,
          String(cooldownUntil),
        );
      }
    } catch (err: unknown) {
      const status =
        err && typeof err === "object" && "response" in err
          ? Number((err as { response?: { status?: number } }).response?.status)
          : 0;
      const msg =
        err && typeof err === "object" && "response" in err
          ? String(
              (err as { response?: { data?: { detail?: string } } }).response
                ?.data?.detail ?? "",
            )
          : "";
      if (status === 429) {
        const cooldownUntil = Date.now() + RESEND_COOLDOWN_SECONDS * 1000;
        setResendCooldownLeft(RESEND_COOLDOWN_SECONDS);
        if (typeof sessionStorage !== "undefined") {
          sessionStorage.setItem(
            RESEND_COOLDOWN_UNTIL_SESSION_KEY,
            String(cooldownUntil),
          );
        }
        setSignupVerificationPhase("resent");
        setResendVerificationError(null);
        return;
      }
      setResendVerificationError(msg || "Could not resend email.");
    } finally {
      setResendVerificationBusy(false);
    }
  }, [
    dispatch,
    pendingSignupEmail,
    resendCooldownLeft,
    isResendLimitReached,
    recordResendUsage,
    secondsUntil,
  ]);

  const handleVerifySignupOtp = React.useCallback(async () => {
    const em = pendingSignupEmail.trim();
    if (!em || signupOtpCode.length !== OTP_CODE_LENGTH) return;
    setVerifyOtpBusy(true);
    setResendVerificationError(null);
    try {
      const response = await dispatch(
        verifySignupOtp({
          email: em,
          purpose: OTP_PURPOSE,
          caller_service: OTP_CALLER_SERVICE,
          code: signupOtpCode,
        }),
      );
      if (verifySignupOtp.rejected.match(response)) {
        const msg =
          typeof response.payload === "string"
            ? response.payload
            : "Could not verify code.";
        setResendVerificationError(msg);
        return;
      }
      if (!response.payload.verified) {
        const attempts =
          response.payload.remaining_attempts != null
            ? `${response.payload.remaining_attempts} attempts left.`
            : "Invalid code.";
        setResendVerificationError(
          response.payload.reason
            ? `${response.payload.reason}. ${attempts}`
            : attempts,
        );
        return;
      }
      try {
        await createSession(false);
      } catch {
        // Continue to route based on auth state even if session creation retries later.
      }
      const onboardingDone = store.getState().auth.hasCompletedOnboarding;
      const wsResult = await prepareOnboardingWorkspaceSession();
      if (!wsResult.ok) {
        console.warn(
          "[authPage otp-verify] prepareOnboardingWorkspaceSession failed",
          wsResult.error,
        );
        toast.error(
          "Workspace not ready — some features may be unavailable. Please retry from the menu.",
        );
      }
      if (hasScreeningSignupContextInStorage()) {
        await resolveAndPersistScreeningRequestId();
      }
      router.replace(postAuthRedirectPath(onboardingDone));
    } finally {
      setVerifyOtpBusy(false);
    }
  }, [
    createSession,
    dispatch,
    pendingSignupEmail,
    prepareOnboardingWorkspaceSession,
    router,
    signupOtpCode,
  ]);

  React.useEffect(() => {
    if (mode !== "login" || loginStep !== 0) return;
    const handleGlobalLoginEnter = (e: KeyboardEvent) => {
      if (e.key !== "Enter") return;
      if (loginMissingRequiredFields) {
        e.preventDefault();
        setShowLoginEnterRequiredError(true);
        setShowLoginRequiredFieldHighlights(true);
      }
    };
    window.addEventListener("keydown", handleGlobalLoginEnter, true);
    return () => {
      window.removeEventListener("keydown", handleGlobalLoginEnter, true);
    };
  }, [mode, loginStep, loginMissingRequiredFields]);

  React.useEffect(() => {
    if (mode !== "signup") return;
    const handleGlobalSignupEnter = (e: KeyboardEvent) => {
      if (e.key !== "Enter") return;
      if (signupSubmitBlocked) {
        e.preventDefault();
        return;
      }
      if (!isSignupFormValid) {
        e.preventDefault();
        signupSubmitSourceRef.current = "button";
        setSignupSubmitAttempted(true);
        if (!signupEmailHasValue || !signupValues.password) {
          setShowSignupEnterRequiredError(true);
          setShowSignupRequiredFieldHighlights(true);
        } else {
          setShowSignupEnterRequiredError(false);
          setShowSignupRequiredFieldHighlights(false);
        }
      }
    };
    window.addEventListener("keydown", handleGlobalSignupEnter, true);
    return () => {
      window.removeEventListener("keydown", handleGlobalSignupEnter, true);
    };
  }, [mode, isSignupFormValid, signupSubmitBlocked]);

  const handleSignupFormKeyDown = React.useCallback(
    (e: React.KeyboardEvent<HTMLElement>) => {
      if (e.key === "Enter") {
        if (signupSubmitBlocked) {
          e.preventDefault();
          return;
        }
        if (!isSignupFormValid) {
          e.preventDefault();
          signupSubmitSourceRef.current = "button";
          setSignupSubmitAttempted(true);
          if (signupMissingRequiredFields) {
            setShowSignupEnterRequiredError(true);
            setShowSignupRequiredFieldHighlights(true);
          } else {
            setShowSignupEnterRequiredError(false);
            setShowSignupRequiredFieldHighlights(false);
          }
          return;
        }
        signupSubmitSourceRef.current = "enter";
      }
    },
    [isSignupFormValid, signupMissingRequiredFields, signupSubmitBlocked],
  );

  const handleSignupFormSubmit = React.useCallback(
    (e: React.FormEvent<HTMLFormElement>) => {
      if (signupSubmitBlocked) {
        e.preventDefault();
        return;
      }
      const submittedWithEnter = signupSubmitSourceRef.current === "enter";
      signupSubmitSourceRef.current = "button";
      if (submittedWithEnter && !isSignupFormValid) {
        e.preventDefault();
        setSignupSubmitAttempted(true);
        if (signupMissingRequiredFields) {
          setShowSignupEnterRequiredError(true);
          setShowSignupRequiredFieldHighlights(true);
        } else {
          setShowSignupEnterRequiredError(false);
          setShowSignupRequiredFieldHighlights(false);
        }
        return;
      }
      setShowSignupEnterRequiredError(false);
      signupHandleSubmit(e);
    },
    [
      isSignupFormValid,
      signupHandleSubmit,
      signupMissingRequiredFields,
      signupSubmitBlocked,
    ],
  );

  async function handleGoogleAuth() {
    setGoogleLoginError(null);
    setLinkedinLoginError(false);
    setShowSignupGoogleErrorScreen(false);
    setGoogleSignupInlineError(null);
    setLinkedinSignupToastVariant(null);
    if (mode === "signup") {
      setSignupToastVariant(null);
    }
    setIsOAuthLoading(true);
    try {
      const result = await loginWithGoogle({
        loginOnly: mode === "login",
        forSignup: mode === "signup",
      });
      if (result && "type" in result && result.type === "cancelled") {
        setIsOAuthLoading(false);
        if (mode === "signup") {
          setShowSignupGoogleErrorScreen(true);
        } else {
          setShowLoginErrorScreen(true);
        }
        return;
      }
      if (result && "type" in result && result.type.includes("fulfilled")) {
        if (mode === "signup") {
          setSignupToastVariant(null);
          setShowSignupGoogleErrorScreen(false);
          setGoogleSignupInlineError(null);
          try {
            await createSession(true);
          } catch {
            /* continue to onboarding */
          }
          const postSignup = store.getState().auth;
          const done = postSignup.hasCompletedOnboarding;
          // Always mint workspace + resolve screening sr_id post-Google-signup.
          // Prior gating kept commented for traceability:
          //   if (!done) { if (!hasScreeningSignupContextInStorage()) { ws-init } }
          {
            const wsResult = await prepareOnboardingWorkspaceSession();
            if (!wsResult.ok) {
              console.warn(
                "[authPage google-signup] prepareOnboardingWorkspaceSession failed",
                wsResult.error,
              );
              toast.error(
                "Workspace not ready — some features may be unavailable. Please retry from the menu.",
              );
            }
          }
          if (hasScreeningSignupContextInStorage()) {
            await resolveAndPersistScreeningRequestId();
          }
          router.replace(postAuthRedirectPath(done));
          return;
        }
        const authState = store.getState().auth;
        const hasCompletedOnboarding = authState.hasCompletedOnboarding;
        const sessionResult = await createSession(true);
        if (
          sessionResult &&
          typeof sessionResult === "object" &&
          "type" in sessionResult &&
          String(sessionResult.type).includes("rejected")
        ) {
          throw new Error("Session creation failed, please retry login.");
        }
        // Always mint workspace + resolve screening sr_id post-Google-login.
        // Prior gating kept commented for traceability:
        //   if (!hasCompletedOnboarding) {
        //     if (!hasScreeningSignupContextInStorage()) { ws-init }
        //   }
        {
          const wsResult = await prepareOnboardingWorkspaceSession();
          if (!wsResult.ok) {
            console.warn(
              "[authPage google-login] prepareOnboardingWorkspaceSession failed",
              wsResult.error,
            );
            toast.error(
              "Workspace not ready — some features may be unavailable. Please retry from the menu.",
            );
          }
        }
        if (hasScreeningSignupContextInStorage()) {
          await resolveAndPersistScreeningRequestId();
        }
        router.replace(postAuthRedirectPath(hasCompletedOnboarding));
      } else if (
        result &&
        "type" in result &&
        result.type.includes("rejected") &&
        "payload" in result
      ) {
        const msg = String((result as { payload: unknown }).payload ?? "");
        setShowLoginErrorScreen(false);
        if (mode === "signup") {
          if (isOAuthSignupMethodConflictMessage(msg)) {
            setSignupToastVariant("googleMethod");
            setGoogleSignupInlineError(null);
            setShowSignupGoogleErrorScreen(false);
          } else if (isGoogleSignupDeniedConsentError(msg)) {
            setShowSignupGoogleErrorScreen(true);
            setGoogleSignupInlineError(null);
          } else {
            setGoogleSignupInlineError("generic");
          }
        } else {
          if (isNoAccountError(msg)) {
            setLoginNoAccountError(true);
            setLinkedinNoAccountError(false);
            setLinkedinSessionFailed(false);
            setGoogleLoginError(null);
            setSignupToastVariant(null);
            setResendVerificationError(null);
          } else if (isGoogleTokenVerificationError(msg)) {
            setLoginNoAccountError(false);
            setLinkedinNoAccountError(false);
            setLinkedinSessionFailed(false);
            setGoogleLoginError("token");
          } else {
            setLoginNoAccountError(false);
            setLinkedinNoAccountError(false);
            setLinkedinSessionFailed(false);
            setGoogleLoginError("generic");
          }
        }
      }
    } catch (err: unknown) {
      console.error("Google auth error:", err);
      const code =
        err && typeof err === "object" && "code" in err
          ? String((err as { code?: string }).code ?? "")
          : "";
      const msg =
        err && typeof err === "object" && "message" in err
          ? String((err as { message?: string }).message ?? "")
          : "";
      if (mode === "signup") {
        if (code === "auth/account-exists-with-different-credential") {
          setSignupToastVariant("googleMethod");
          setGoogleSignupInlineError(null);
          setShowSignupGoogleErrorScreen(false);
        } else if (isGoogleSignupDeniedConsentError(msg, code)) {
          setShowSignupGoogleErrorScreen(true);
          setGoogleSignupInlineError(null);
        } else {
          setGoogleSignupInlineError("generic");
        }
      } else {
        setShowLoginErrorScreen(true);
        setGoogleLoginError(null);
      }
    } finally {
      setIsOAuthLoading(false);
    }
  }

  function handleLinkedInLogin() {
    const clientId = process.env.NEXT_PUBLIC_LINKEDIN_CLIENT_ID;
    const redirectUri = `${window.location.origin}/auth/linkedin/callback`;
    if (!clientId) {
      alert("LinkedIn integration not configured.");
      return;
    }
    setLinkedinLoginError(false);
    setShowSignupGoogleErrorScreen(false);
    const state = buildLinkedInOAuthState("login", "page");
    sessionStorage.setItem("linkedin_oauth_state", state);
    sessionStorage.setItem("linkedin_login_flow", "true");
    sessionStorage.setItem("linkedin_login_source", "page");
    const authUrl =
      `https://www.linkedin.com/oauth/v2/authorization?` +
      `response_type=code&client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&state=${encodeURIComponent(state)}&scope=${encodeURIComponent("openid profile email")}`;
    window.location.href = authUrl;
  }

  function handleLinkedInSignup() {
    const clientId = process.env.NEXT_PUBLIC_LINKEDIN_CLIENT_ID;
    const redirectUri = `${window.location.origin}/auth/linkedin/callback`;
    if (!clientId) {
      alert("LinkedIn integration not configured.");
      return;
    }
    setLinkedinSignupToastVariant(null);
    setSignupToastVariant(null);
    setShowSignupGoogleErrorScreen(false);
    setGoogleSignupInlineError(null);
    const state = buildLinkedInOAuthState("signup", "page");
    sessionStorage.setItem("linkedin_oauth_state", state);
    sessionStorage.setItem("linkedin_signup_flow", "true");
    sessionStorage.setItem("linkedin_signup_source", "page");
    const authUrl =
      `https://www.linkedin.com/oauth/v2/authorization?` +
      `response_type=code&client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&state=${encodeURIComponent(state)}&scope=${encodeURIComponent("openid profile email")}`;
    window.location.href = authUrl;
  }

  React.useEffect(() => {
    const query = new URLSearchParams(
      typeof window !== "undefined" ? window.location.search : "",
    );
    const modeParam = query.get("mode");
    const oobCodeParam =
      query.get("oobCode") || query.get("oobcode") || query.get("token");
    if (modeParam === "verifyEmail" && oobCodeParam) {
      router.replace(
        `/auth/verify-email?mode=verifyEmail&oobCode=${encodeURIComponent(oobCodeParam)}`,
        { scroll: false },
      );
      return;
    }

    const errorCodeRaw = query.get("error")?.trim().toLowerCase();
    if (errorCodeRaw) {
      const mapped =
        errorCodeRaw === "expired"
          ? SCREENING_CTX_EMAIL_QUERY_ERROR.expired
          : errorCodeRaw === "invalid"
            ? SCREENING_CTX_EMAIL_QUERY_ERROR.invalid
            : errorCodeRaw === "not_found"
              ? SCREENING_CTX_EMAIL_QUERY_ERROR.not_found
              : SCREENING_CTX_EMAIL_QUERY_ERROR.invalid;
      setScreeningLinkError(mapped);
      setScreeningPayload(null);
      if (typeof localStorage !== "undefined") {
        localStorage.removeItem(SCREENING_CTX_STORAGE_KEY);
      }
      router.replace("/auth", { scroll: false });
      return;
    }

    if (modeParam === "screening_signup" || modeParam === "screening_login") {
      const preferLogin = modeParam === "screening_login";
      const payloadRaw = query.get("payload");
      const stored = parseScreeningPayloadFromLocalStorage();
      if (!payloadRaw && stored) {
        setScreeningPayload(stored);
        setScreeningLinkError(null);
        clearFormsAfterOAuthReturnRef.current();
        if (preferLogin) {
          loginSetFieldValueRef.current("email", stored.email);
          setMode("login");
        } else {
          signupSetFieldValueRef.current("email", stored.email);
          setMode("signup");
        }
        router.replace("/auth", { scroll: false });
        return;
      }
      let decoded: ScreeningSignupPayload | null = null;
      if (payloadRaw) {
        try {
          const normalized = decodeURIComponent(payloadRaw);
          decoded = decodeScreeningPayloadFromSearchParam(normalized);
        } catch {
          decoded = decodeScreeningPayloadFromSearchParam(payloadRaw);
        }
      }
      if (decoded) {
        if (typeof localStorage !== "undefined") {
          localStorage.setItem(
            SCREENING_CTX_STORAGE_KEY,
            JSON.stringify(decoded),
          );
        }
        if (typeof sessionStorage !== "undefined") {
          sessionStorage.setItem(
            SCREENING_AUTH_TAB_STORAGE_KEY,
            preferLogin ? "login" : "signup",
          );
        }
        setScreeningPayload(decoded);
        setScreeningLinkError(null);
        clearFormsAfterOAuthReturnRef.current();
        if (preferLogin) {
          loginSetFieldValueRef.current("email", decoded.email);
          setMode("login");
        } else {
          signupSetFieldValueRef.current("email", decoded.email);
          setMode("signup");
        }
        router.replace("/auth", { scroll: false });
        return;
      }
      setScreeningLinkError(SCREENING_GENERIC_DECODE_ERROR);
      setScreeningPayload(null);
      if (typeof localStorage !== "undefined") {
        localStorage.removeItem(SCREENING_CTX_STORAGE_KEY);
      }
      router.replace("/auth", { scroll: false });
      return;
    }
    // LinkedIn callback "Try again" and similar: strip param and clear stale credentials.
    if (query.get("oauth_return") === "1") {
      clearFormsAfterOAuthReturnRef.current();
      router.replace("/auth", { scroll: false });
      return;
    }
    // Explicit mode query enables deterministic entry from campaign CTAs.
    if (modeParam === "login") {
      if (typeof sessionStorage !== "undefined") {
        sessionStorage.removeItem(SCREENING_SIGNUP_STORAGE_KEY);
        sessionStorage.removeItem(SCREENING_AUTH_TAB_STORAGE_KEY);
      }
      if (typeof localStorage !== "undefined") {
        localStorage.removeItem(SCREENING_CTX_STORAGE_KEY);
      }
      setScreeningPayload(null);
      setScreeningLinkError(null);
      clearFormsAfterOAuthReturnRef.current();
      setMode("login");
      router.replace("/auth", { scroll: false });
    } else if (modeParam === "signup") {
      if (typeof sessionStorage !== "undefined") {
        sessionStorage.removeItem(SCREENING_SIGNUP_STORAGE_KEY);
        sessionStorage.removeItem(SCREENING_AUTH_TAB_STORAGE_KEY);
      }
      if (typeof localStorage !== "undefined") {
        localStorage.removeItem(SCREENING_CTX_STORAGE_KEY);
      }
      setScreeningPayload(null);
      setScreeningLinkError(null);
      clearFormsAfterOAuthReturnRef.current();
      setMode("signup");
      router.replace("/auth", { scroll: false });
    }
    if (query.get("mode") === "resetPassword") {
      setLoginCredentialsError(false);
      setLoginTooManyAttempts(false);
      setInvalidLoginAttempts(0);
      setLoginNoAccountError(false);
      setLinkedinNoAccountError(false);
      setLinkedinSessionFailed(false);
      setLinkedinLoginError(false);
      setGoogleLoginError(null);
      setMode("login");
      setLoginStep(3);
      setResetRequiredFieldsError(false);
      setResetMismatchError(false);
      setShowResetPassword(false);
      setShowConfirmPassword(false);
      setResetEmailError(null);
    }
    if (query.get("linkedin_no_account") === "1") {
      clearFormsAfterOAuthReturnRef.current();
      setLinkedinNoAccountError(true);
      setLinkedinSessionFailed(false);
      setLinkedinLoginError(false);
      setMode("login");
      router.replace("/auth", { scroll: false });
    }
    if (query.get("linkedin_session_failed") === "1") {
      clearFormsAfterOAuthReturnRef.current();
      setLinkedinSessionFailed(true);
      setLinkedinNoAccountError(false);
      setLinkedinLoginError(false);
      setMode("login");
      router.replace("/auth", { scroll: false });
    }
    if (query.get("linkedin_login_failed") === "1") {
      clearFormsAfterOAuthReturnRef.current();
      setLinkedinLoginError(true);
      setLinkedinNoAccountError(false);
      setLinkedinSessionFailed(false);
      setGoogleLoginError(null);
      setMode("login");
      router.replace("/auth", { scroll: false });
    }
    if (query.get("linkedin_signup_denied") === "1") {
      clearFormsAfterOAuthReturnRef.current();
      setMode("signup");
      setShowSignupGoogleErrorScreen(true);
      setGoogleSignupInlineError(null);
      setSignupToastVariant(null);
      setLinkedinSignupToastVariant(null);
      router.replace("/auth", { scroll: false });
    }
    if (query.get("linkedin_login_denied") === "1") {
      clearFormsAfterOAuthReturnRef.current();
      setMode("login");
      setShowSignupGoogleErrorScreen(true);
      setLinkedinLoginError(false);
      setLinkedinNoAccountError(false);
      setLinkedinSessionFailed(false);
      setGoogleLoginError(null);
      setShowLoginErrorScreen(false);
      router.replace("/auth", { scroll: false });
    }
    if (query.get("email_verify_required") === "1") {
      clearFormsAfterOAuthReturnRef.current();
      const em =
        typeof sessionStorage !== "undefined"
          ? (sessionStorage.getItem("signup_verify_email")?.trim() ?? "")
          : "";
      setMode("signup");
      void startSignupOtpFlow(em, em.split("@")[0], "verifyFirst");
      setResendVerificationError(null);
      setShowSignupGoogleErrorScreen(false);
      setGoogleSignupInlineError(null);
      setSignupToastVariant(null);
      setLinkedinSignupToastVariant(null);
      return;
    }
    const linkedinSignupErr = query.get("linkedin_signup_error");
    if (
      linkedinSignupErr === "csrf" ||
      linkedinSignupErr === "verify" ||
      linkedinSignupErr === "session" ||
      linkedinSignupErr === "method" ||
      linkedinSignupErr === "exists"
    ) {
      clearFormsAfterOAuthReturnRef.current();
      setMode("signup");
      setLinkedinSignupToastVariant(linkedinSignupErr);
      setSignupToastVariant(null);
      setShowSignupGoogleErrorScreen(false);
      setGoogleSignupInlineError(null);
      router.replace("/auth", { scroll: false });
    }
    // Restore screening payload after /auth strips query params (OAuth, etc.).
    if (modeParam !== "login" && modeParam !== "signup") {
      const stored = parseScreeningPayloadFromLocalStorage();
      if (stored) {
        setScreeningPayload((prev) => prev ?? stored);
      }
    }
  }, [router]);

  /** Cold load `/auth`: screening_login vs screening_signup tab preference. */
  React.useEffect(() => {
    if (typeof sessionStorage === "undefined") return;
    const tab = sessionStorage.getItem(SCREENING_AUTH_TAB_STORAGE_KEY);
    if (tab === "login") setMode("login");
    else if (tab === "signup") setMode("signup");
  }, []);

  React.useEffect(() => {
    const pwd = loginValues.password ?? "";
    setHasUppercase(/[A-Z]/.test(pwd));
    setHasLowercase(/[a-z]/.test(pwd));
    setHasNumber(/[0-9]/.test(pwd));
    setHasSpecialCharacter(/[^A-Za-z0-9]/.test(pwd));
    setHasMinLength(pwd.length >= 8);
  }, [loginValues.password]);

  async function handleForgotPassword() {
    const emailVal = (loginValues.email ?? "").trim();
    if (!emailVal) {
      setResetEmailError("Please enter your email");
      return;
    }
    if (!isValidEmailFormat(emailVal)) {
      setResetEmailError(FORGOT_PASSWORD_INVALID_EMAIL_MESSAGE);
      return;
    }
    setResetEmailError(null);
    setIsResetSubmitting(true);
    try {
      await authAPI.password_reset(emailVal, "page");
      setResetEmailSent(true);
    } catch (err: unknown) {
      const detail =
        err &&
        typeof err === "object" &&
        "response" in err &&
        (err as { response?: { data?: { detail?: unknown } } }).response?.data
          ?.detail;
      if (detail === "RESET_EMAIL_NOT_FOUND") {
        setResetEmailError("Email doesn't exist, please create an account.");
      } else {
        const parsed = parseResetRequiresVerificationDetail(detail);
        if (parsed.matched) {
          const verifyEmail = (parsed.emailHint || emailVal).trim();
          if (typeof sessionStorage !== "undefined") {
            sessionStorage.setItem("signup_verify_email", verifyEmail);
          }
          await startSignupOtpFlow(
            verifyEmail,
            verifyEmail.split("@")[0],
            "verifyFirst",
          );
          setResendVerificationError(null);
          setSignupToastVariant(null);
          setLinkedinSignupToastVariant(null);
          setShowSignupGoogleErrorScreen(false);
          setGoogleSignupInlineError(null);
          setMode("signup");
          setLoginStep(0);
          setResetEmailSent(false);
        } else {
          alert("Failed to send reset email. Please try again.");
        }
      }
    } finally {
      setIsResetSubmitting(false);
    }
  }

  async function handleResendResetPasswordLink() {
    const emailVal = (loginValues.email ?? "").trim();
    if (!emailVal) {
      setResetEmailError("Please enter your email");
      return;
    }
    if (!isValidEmailFormat(emailVal)) {
      setResetEmailError(FORGOT_PASSWORD_INVALID_EMAIL_MESSAGE);
      return;
    }
    if (isResendLimitReached()) {
      return;
    }
    setIsResetSubmitting(true);
    try {
      await authAPI.password_reset(emailVal, "page");
      setResetEmailSent(true);
      recordResendUsage();
    } catch {
      alert("Failed to send reset email. Please try again.");
    } finally {
      setIsResetSubmitting(false);
    }
  }

  async function handleResetPassword() {
    const pwd = loginValues.password ?? "";
    const confirmPwd = confirmPassword ?? "";
    const isMissingRequired = !pwd.trim() || !confirmPwd.trim();
    const isMismatch = !!pwd && !!confirmPwd && pwd !== confirmPwd;
    const requirementsMet =
      hasUppercase &&
      hasLowercase &&
      hasNumber &&
      hasSpecialCharacter &&
      hasMinLength;

    setResetRequiredFieldsError(isMissingRequired);
    setResetMismatchError(!isMissingRequired && isMismatch);

    if (isMissingRequired || isMismatch || !requirementsMet) {
      return;
    }
    const query = new URLSearchParams(
      typeof window !== "undefined" ? window.location.search : "",
    );
    const oobCode = query.get("oobCode");
    if (!oobCode) {
      alert("Invalid reset link");
      return;
    }
    setIsResetSubmitting(true);
    try {
      // Use shared Firebase initializer; avoids getAuth() default-app crash.
      const auth = getAuthInstance();
      if (!auth) {
        alert(
          "Authentication service is not configured. Please refresh and try again.",
        );
        return;
      }
      try {
        await verifyPasswordResetCode(auth, oobCode);
      } catch {
        alert(
          "This reset link is invalid or has expired. Please request a new one.",
        );
        setResetEmailError(null);
        setLoginStep(2);
        setIsResetSubmitting(false);
        return;
      }
      await authAPI.password_reset_confirm(oobCode, pwd);
      alert("Password reset successfully! You can now log in.");
      if (typeof window !== "undefined") {
        window.history.replaceState(
          {},
          document.title,
          window.location.pathname,
        );
      }
      setMode("login");
      setLoginStep(0);
      loginSetFieldValue("password", "");
      setConfirmPassword("");
      setResetEmailSent(false);
      setResetEmailError(null);
      setResetRequiredFieldsError(false);
      setResetMismatchError(false);
      router.replace("/auth?mode=login");
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Failed to reset password.");
    } finally {
      setIsResetSubmitting(false);
    }
  }

  React.useEffect(() => {
    const style = document.createElement("style");
    style.textContent = `
      :root {
        --auth-visual-width: 33.333%;
        --auth-form-max-width: min(100%, 430px);
        --login-button-height: 56px;
        --login-input-height: 56px;
      }
      /* Override browser autofill highlight (blue border/background when choosing from cache) */
      [data-auth-form] input:-webkit-autofill,
      [data-auth-form] input:-webkit-autofill:hover,
      [data-auth-form] input:-webkit-autofill:focus,
      [data-auth-form] input:-webkit-autofill:active {
        -webkit-box-shadow: 0 0 0 1000px #fff inset;
        box-shadow: 0 0 0 1000px #fff inset;
        -webkit-text-fill-color: #001A32;
        transition: background-color 5000s ease-in-out 0s;
      }
    `;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  React.useEffect(() => {
    const href = screeningPayload?.branding.favicon_url?.trim();
    if (!href) return;
    const link = document.createElement("link");
    link.rel = "icon";
    link.href = href;
    link.id = "screening-tenant-favicon";
    const existing = document.getElementById("screening-tenant-favicon");
    if (existing?.parentNode) existing.remove();
    document.head.appendChild(link);
    return () => {
      link.remove();
    };
  }, [screeningPayload?.branding.favicon_url]);

  React.useEffect(() => {
    const url = screeningPayload?.branding.custom_font_url?.trim();
    if (!url) return;
    const id = "screening-tenant-font-face";
    let el = document.getElementById(id) as HTMLStyleElement | null;
    if (!el) {
      el = document.createElement("style");
      el.id = id;
      document.head.appendChild(el);
    }
    el.textContent = `@font-face{font-family:"ScreeningTenantFont";src:url(${JSON.stringify(url)});font-display:swap;}`;
    return () => {
      el?.remove();
    };
  }, [screeningPayload?.branding.custom_font_url]);

  const screeningSignupActive = Boolean(screeningPayload?.slug);

  const screeningPrimaryColor = screeningPayload?.branding.primary_color?.trim()
    ? screeningPayload.branding.primary_color.trim()
    : "#001A32";
  const screeningSecondaryColor =
    screeningPayload?.branding.secondary_color?.trim() || null;

  const screeningOrgDisplayName =
    screeningPayload?.branding.company_display_name?.trim() ?? "";

  const screeningChromeFontFamily = screeningPayload?.branding.custom_font_url
    ? `"ScreeningTenantFont", ui-sans-serif, system-ui, sans-serif`
    : undefined;

  const showScreeningSignupChrome = Boolean(
    screeningSignupActive &&
    !screeningLinkError &&
    !showSignupGoogleErrorScreen &&
    !showLoginErrorScreen &&
    !(signupVerificationPhase && mode === "signup"),
  );

  const inactiveTabBg = screeningSignupActive ? "#F4F4F4" : "#F5F5F5";

  const isSubmitting =
    (mode === "login" && loginForm.isSubmitting) ||
    (mode === "signup" && signupForm.isSubmitting);

  if (screeningLinkError) {
    return (
      <div className="relative min-h-screen w-full bg-white">
        <div className="flex min-h-screen w-full flex-col items-center justify-center px-4 py-12">
          <div
            className="flex w-full flex-col items-center gap-6 text-center"
            style={{ maxWidth: "min(100%, 430px)" }}
          >
            <p className="font-[family-name:var(--font-be-vietnam-pro)] text-base leading-relaxed text-[#001A32]">
              {screeningLinkError}
            </p>
            <a
              href="mailto:?subject=Screening%20link%20issue"
              className="font-[family-name:var(--font-be-vietnam-pro)] text-sm font-semibold text-[#001A32] underline underline-offset-2"
            >
              Contact recruiter
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen w-full bg-white">
      {(isSubmitting || isLoading || isOAuthLoading || isResetSubmitting) && (
        <div className="absolute inset-0 z-[9999] flex items-center justify-center bg-white/80">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-teal-500 border-t-transparent" />
        </div>
      )}

      {mode === "login" && loginStep === 2 ? (
        <div className="flex min-h-screen w-full flex-col md:flex-row">
          <div
            className="hidden min-h-screen shrink-0 items-center justify-center overflow-hidden md:flex md:min-h-screen"
            style={{
              width: "var(--auth-visual-width, 33.333%)",
              minWidth: "var(--auth-visual-width, 33.333%)",
              background: "#DCE1E5",
              borderRadius: "10px",
            }}
          />
          {/* <div
            className="h-20 shrink-0 rounded-b-2xl bg-[#DCE1E5] md:hidden"
            aria-hidden
          /> */}
          <div className="flex min-h-0 flex-1 flex-col items-center justify-start overflow-y-auto bg-white px-4 py-6 sm:px-8 sm:py-12 md:justify-center">
            <div
              className="flex w-full flex-col items-center"
              style={{
                maxWidth: "var(--auth-form-max-width, min(100%, 430px))",
              }}
            >
              {/* <Logo
                variant="light"
                style={{ width: "130px", height: "40px" }}
              /> */}
              {!resetEmailSent ? (
                <>
                  <p className="mt-1 text-center text-sm font-bold font-[family-name:var(--font-be-vietnam-pro)] text-[#001A32]">
                    Reset Password
                  </p>
                  <p className="mt-5 max-w-[430px] text-center text-sm font-[family-name:var(--font-be-vietnam-pro)] text-[#001A32]">
                    Having trouble logging in? Enter your email below and we’ll
                    send you a link to reset it.
                  </p>
                </>
              ) : null}
              <form
                className={`${resetEmailSent ? "mt-5" : "mt-5"} w-full`}
                noValidate
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleForgotPassword();
                }}
              >
                {!resetEmailSent ? (
                  <>
                    <input
                      type="text"
                      name="email"
                      autoComplete="email"
                      inputMode="email"
                      className={`h-11 w-full rounded-full border bg-white px-[31px] text-sm font-[family-name:var(--font-be-vietnam-pro)] outline-none ${
                        resetEmailError
                          ? "border-[#A41414] text-[#001A32]"
                          : String(loginValues.email ?? "").trim()
                            ? "border-[#001A32] text-[#001A32]"
                            : "border-[#CBCBCB] text-[#6E6E6E]"
                      } placeholder:text-[#6E6E6E]`}
                      value={loginValues.email ?? ""}
                      onChange={(e) => {
                        loginSetFieldValue("email", e.currentTarget.value);
                        setResetEmailError(null);
                      }}
                      placeholder="example@gmail.com"
                    />
                    {resetEmailError ? (
                      <p className="mt-2 px-3 text-xs font-[family-name:var(--font-be-vietnam-pro)] text-[#A41414]">
                        {resetEmailError}
                      </p>
                    ) : null}
                    <button
                      type="submit"
                      disabled={
                        isResetSubmitting ||
                        !String(loginValues.email ?? "").trim()
                      }
                      className="mt-5 flex h-11 w-full items-center justify-center rounded-full font-[family-name:var(--font-lexend)] text-sm font-medium disabled:cursor-not-allowed"
                      style={{
                        background: String(loginValues.email ?? "").trim()
                          ? "#001A32"
                          : "#CBCBCB",
                        color: String(loginValues.email ?? "").trim()
                          ? "#FFFFFF"
                          : "#4A4A4A",
                      }}
                    >
                      Send password reset link
                    </button>
                  </>
                ) : resetEmailSent ? (
                  <>
                    <div
                      className="w-full rounded-[8px] border px-[18px] py-3 text-center"
                      style={{ background: "#F3FFFE", borderColor: "#46E9D9" }}
                    >
                      <p
                        className="text-xs font-bold font-[family-name:var(--font-lexend)] text-[#001A32]"
                        style={{ letterSpacing: "-0.02em" }}
                      >
                        Reset link sent!
                      </p>
                      <p className="mt-2 text-xs font-medium font-[family-name:var(--font-be-vietnam-pro)] text-[#001A32]">
                        We sent a reset password link to{" "}
                        <span className="font-bold">
                          [{loginValues.email || "example@gmail.com"}]
                        </span>
                        . Check your inbox and click the latest link to reset
                        your password.
                      </p>
                    </div>
                    <p className="mt-5 text-center text-sm font-[family-name:var(--font-be-vietnam-pro)] text-[#001A32]">
                      Dint get a link?{" "}
                      <button
                        type="button"
                        onClick={() => void handleResendResetPasswordLink()}
                        className="font-bold underline"
                        disabled={isResetSubmitting}
                      >
                        Resend
                      </button>
                    </p>
                  </>
                ) : null}
              </form>
              {!resetEmailSent ? (
                <p className="mt-5 text-center text-sm font-[family-name:var(--font-be-vietnam-pro)] text-[#001A32]">
                  Remember your password?{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setResetEmailError(null);
                      setLoginStep(1);
                    }}
                    className="font-bold underline"
                  >
                    Sign in
                  </button>
                </p>
              ) : null}
            </div>
          </div>
        </div>
      ) : mode === "login" && loginStep >= 3 && loginStep <= 6 ? (
        <div className="flex min-h-screen w-full flex-col md:flex-row">
          <div
            className="hidden min-h-screen shrink-0 items-center justify-center overflow-hidden md:flex md:min-h-screen"
            style={{
              width: "var(--auth-visual-width, 33.333%)",
              minWidth: "var(--auth-visual-width, 33.333%)",
              background: "#DCE1E5",
              borderRadius: "10px",
            }}
          />
          {/* <div
            className="h-20 shrink-0 rounded-b-2xl bg-[#DCE1E5] md:hidden"
            aria-hidden
          /> */}
          <div className="flex min-h-0 flex-1 flex-col items-center justify-start overflow-y-auto bg-white px-4 py-6 sm:px-8 sm:py-12 md:justify-center">
            <div
              className="flex w-full flex-col items-center"
              style={{
                maxWidth: "var(--auth-form-max-width, min(100%, 430px))",
              }}
            >
              {loginStep === 6 ? (
                <>
                  {/* <Logo
                    variant="light"
                    style={{ width: "130px", height: "40px" }}
                  /> */}
                  <p className="mt-5 text-center text-sm font-[family-name:var(--font-be-vietnam-pro)] text-[#001A32]">
                    Password reset successfully. Please log in with your new
                    password.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setLoginCredentialsError(false);
                      setLoginTooManyAttempts(false);
                      setInvalidLoginAttempts(0);
                      setLoginNoAccountError(false);
                      setLinkedinNoAccountError(false);
                      setLinkedinSessionFailed(false);
                      setLinkedinLoginError(false);
                      setGoogleLoginError(null);
                      setLoginStep(0);
                      loginSetFieldValue("password", "");
                      setConfirmPassword("");
                      loginSetFieldValue("email", "");
                      setResetEmailSent(false);
                      setResetEmailError(null);
                      setResetRequiredFieldsError(false);
                      setResetMismatchError(false);
                    }}
                    className="mt-6 flex h-11 w-full items-center justify-center rounded-full bg-[#001A32] font-[family-name:var(--font-lexend)] text-sm font-medium text-white"
                  >
                    Login
                  </button>
                </>
              ) : (
                <>
                  {/* <Logo
                    variant="light"
                    style={{ width: "130px", height: "40px" }}
                  /> */}
                  <p className="mt-1 text-center text-sm font-bold font-[family-name:var(--font-be-vietnam-pro)] text-[#001A32]">
                    Reset Password
                  </p>
                  <p className="mt-5 max-w-[430px] text-center text-sm font-[family-name:var(--font-be-vietnam-pro)] text-[#001A32]">
                    Having trouble logging in? Enter your email below and
                    we&apos;ll send you a link to reset it.
                  </p>
                  <form
                    className="mt-5 w-full"
                    onSubmit={(e) => {
                      e.preventDefault();
                      void handleResetPassword();
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        void handleResetPassword();
                      }
                    }}
                  >
                    <div className="relative">
                      <input
                        type={showResetPassword ? "text" : "password"}
                        className={`h-11 w-full rounded-full border bg-white px-[31px] pr-12 text-sm font-[family-name:var(--font-be-vietnam-pro)] outline-none ${
                          resetMismatchError
                            ? "border-[#001A32] text-[#001A32] placeholder:text-[#001A32]"
                            : loginValues.password
                              ? "border-[#001A32] text-[#001A32]"
                              : "border-[#CBCBCB] text-[#6E6E6E] placeholder:text-[#6E6E6E]"
                        }`}
                        value={loginValues.password ?? ""}
                        onChange={(e) => {
                          loginSetFieldValue("password", e.currentTarget.value);
                          setResetRequiredFieldsError(false);
                          setResetMismatchError(false);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            void handleResetPassword();
                          }
                        }}
                        placeholder="New password*"
                      />
                      <button
                        type="button"
                        aria-label={
                          showResetPassword ? "Hide password" : "Show password"
                        }
                        className={`absolute right-4 top-1/2 -translate-y-1/2 ${
                          resetMismatchError
                            ? "text-[#001A32]"
                            : "text-[#6E6E6E]"
                        }`}
                        onClick={() => setShowResetPassword((v) => !v)}
                      >
                        {showResetPassword ? (
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            className="h-4 w-4"
                          >
                            <path d="M2 12s3.64-7 10-7 10 7 10 7-3.64 7-10 7-10-7-10-7Z" />
                            <circle cx="12" cy="12" r="3" />
                          </svg>
                        ) : (
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            className="h-4 w-4"
                          >
                            <path d="M3 3l18 18" />
                            <path d="M10.58 10.58a2 2 0 1 0 2.84 2.84" />
                            <path d="M9.88 5.09A9.76 9.76 0 0 1 12 4.91c5.6 0 9.27 4.67 10 6.09a11.81 11.81 0 0 1-4.23 4.88" />
                            <path d="M6.61 6.61A11.83 11.83 0 0 0 2 11c.73 1.42 4.4 6.09 10 6.09a9.85 9.85 0 0 0 4.16-.92" />
                          </svg>
                        )}
                      </button>
                    </div>
                    <div className="relative mt-5">
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        className={`h-11 w-full rounded-full border bg-white px-[31px] pr-12 text-sm font-[family-name:var(--font-be-vietnam-pro)] outline-none ${
                          resetMismatchError
                            ? "border-[#001A32] text-[#001A32] placeholder:text-[#001A32]"
                            : confirmPassword
                              ? "border-[#001A32] text-[#001A32]"
                              : "border-[#CBCBCB] text-[#6E6E6E] placeholder:text-[#6E6E6E]"
                        }`}
                        value={confirmPassword}
                        onChange={(e) => {
                          setConfirmPassword(e.currentTarget.value);
                          setResetRequiredFieldsError(false);
                          setResetMismatchError(false);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            void handleResetPassword();
                          }
                        }}
                        placeholder="Confirm new password*"
                      />
                      <button
                        type="button"
                        aria-label={
                          showConfirmPassword
                            ? "Hide password"
                            : "Show password"
                        }
                        className={`absolute right-4 top-1/2 -translate-y-1/2 ${
                          resetMismatchError
                            ? "text-[#001A32]"
                            : "text-[#6E6E6E]"
                        }`}
                        onClick={() => setShowConfirmPassword((v) => !v)}
                      >
                        {showConfirmPassword ? (
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            className="h-4 w-4"
                          >
                            <path d="M2 12s3.64-7 10-7 10 7 10 7-3.64 7-10 7-10-7-10-7Z" />
                            <circle cx="12" cy="12" r="3" />
                          </svg>
                        ) : (
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            className="h-4 w-4"
                          >
                            <path d="M3 3l18 18" />
                            <path d="M10.58 10.58a2 2 0 1 0 2.84 2.84" />
                            <path d="M9.88 5.09A9.76 9.76 0 0 1 12 4.91c5.6 0 9.27 4.67 10 6.09a11.81 11.81 0 0 1-4.23 4.88" />
                            <path d="M6.61 6.61A11.83 11.83 0 0 0 2 11c.73 1.42 4.4 6.09 10 6.09a9.85 9.85 0 0 0 4.16-.92" />
                          </svg>
                        )}
                      </button>
                    </div>
                    {resetRequiredFieldsError ? (
                      <p className="mt-2 px-3 text-xs font-[family-name:var(--font-be-vietnam-pro)] text-[#A41414]">
                        Please fill in all required fields to reset password
                      </p>
                    ) : null}
                    {resetMismatchError ? (
                      <p className="mt-2 px-3 text-xs font-[family-name:var(--font-be-vietnam-pro)] text-[#A41414]">
                        Password does not match
                      </p>
                    ) : null}
                    {String(loginValues.password ?? "").length > 0 ? (
                      <div className="mt-5 flex flex-col gap-2">
                        <p className="text-sm font-[family-name:var(--font-be-vietnam-pro)] text-[#6E6E6E]">
                          Your password must contain:
                        </p>
                        {[
                          { met: hasMinLength, label: "8+ characters" },
                          {
                            met: hasUppercase && hasLowercase,
                            label: "1 uppercase and 1 lowercase letter",
                          },
                          {
                            met: hasSpecialCharacter,
                            label: "1 special character",
                          },
                          { met: hasNumber, label: "1 number" },
                        ].map(({ met, label }) => (
                          <div key={label} className="flex items-center gap-2">
                            <span
                              className={`flex h-[18px] w-[18px] items-center justify-center rounded-[4px] text-[11px] ${
                                met
                                  ? "bg-[#001A32] text-white"
                                  : "bg-[#E6EAF0] text-[#6E6E6E]"
                              }`}
                            >
                              {met ? "✓" : ""}
                            </span>
                            <span className="text-sm font-[family-name:var(--font-be-vietnam-pro)] text-[#001A32]">
                              {label}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : null}
                    <button
                      type="submit"
                      disabled={
                        isResetSubmitting ||
                        !(
                          hasUppercase &&
                          hasLowercase &&
                          hasNumber &&
                          hasSpecialCharacter &&
                          hasMinLength
                        ) ||
                        !String(loginValues.password ?? "").trim() ||
                        !String(confirmPassword ?? "").trim() ||
                        loginValues.password !== confirmPassword
                      }
                      className="mt-5 flex h-11 w-full items-center justify-center rounded-full font-[family-name:var(--font-lexend)] text-sm font-medium disabled:cursor-not-allowed"
                      style={{
                        background:
                          hasUppercase &&
                          hasLowercase &&
                          hasNumber &&
                          hasSpecialCharacter &&
                          hasMinLength &&
                          String(loginValues.password ?? "").trim() &&
                          String(confirmPassword ?? "").trim() &&
                          loginValues.password === confirmPassword
                            ? "#001A32"
                            : "#CBCBCB",
                        color:
                          hasUppercase &&
                          hasLowercase &&
                          hasNumber &&
                          hasSpecialCharacter &&
                          hasMinLength &&
                          String(loginValues.password ?? "").trim() &&
                          String(confirmPassword ?? "").trim() &&
                          loginValues.password === confirmPassword
                            ? "#FFFFFF"
                            : "#4A4A4A",
                      }}
                    >
                      Reset password
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex min-h-screen w-full flex-col md:flex-row">
          {/* Left: Visual block — slim strip on small screens, full column from md up */}
          <div
            className="hidden min-h-screen shrink-0 items-center justify-center overflow-hidden md:flex md:min-h-screen"
            style={{
              width: "var(--auth-visual-width, 33.333%)",
              minWidth: "var(--auth-visual-width, 33.333%)",
              background: "#DCE1E5",
              borderRadius: "10px",
            }}
          />
          {/* Mobile: thin branded strip at top */}
          {/* <div
            className="h-20 shrink-0 rounded-b-2xl bg-[#DCE1E5] md:hidden"
            aria-hidden
          /> */}

          {/* Right: Form column — scrollable on small screens */}
          <div
            className={`relative flex min-h-0 flex-1 flex-col items-center justify-start overflow-y-auto bg-white py-6 px-4 sm:py-12 sm:px-8 md:justify-center ${screeningSignupActive ? "pb-14 sm:pb-16" : ""}`}
          >
            <div
              className="flex w-full flex-col items-center"
              style={{
                maxWidth: "var(--auth-form-max-width, min(100%, 430px))",
                ...(screeningChromeFontFamily
                  ? { fontFamily: screeningChromeFontFamily }
                  : {}),
              }}
            >
              {showSignupGoogleErrorScreen ? (
                <>
                  {/* <Logo
                    variant="light"
                    style={{ width: "130px", height: "40px" }}
                  /> */}
                  <div
                    className="mt-8 flex w-full max-w-[430px] items-start gap-3 rounded-xl border px-4 py-4 font-[family-name:var(--font-be-vietnam-pro)] text-sm"
                    style={{
                      background: "#FCF0E2",
                      borderColor: "#EE9A40",
                      color: "#BC6507",
                    }}
                    role="alert"
                  >
                    <svg
                      className="h-5 w-5 shrink-0 mt-0.5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                      aria-hidden
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                      />
                    </svg>
                    <p className="flex-1">{SIGNUP_GOOGLE_RETRY_ERROR}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setShowSignupGoogleErrorScreen(false);
                      setGoogleSignupInlineError(null);
                      router.replace("/auth?oauth_return=1");
                    }}
                    className="mt-6 w-full max-w-[430px] rounded-full border py-3 font-[family-name:var(--font-lexend)] font-medium text-base transition-colors hover:bg-gray-50"
                    style={{
                      borderColor: "var(--border-navy, #001A32)",
                      background: "var(--background-default, #FFF)",
                      color: "var(--text-primary, #001A32)",
                    }}
                  >
                    {mode === "login"
                      ? LINKEDIN_LOGIN_CONSENT_DENIED_CTA
                      : SIGNUP_GOOGLE_RETRY_CTA}
                  </button>
                </>
              ) : showLoginErrorScreen ? (
                <>
                  {/* <Logo
                    variant="light"
                    style={{ width: "130px", height: "40px" }}
                  /> */}
                  <div
                    className="mt-8 flex w-full max-w-[430px] items-start gap-3 rounded-xl border px-4 py-4 font-[family-name:var(--font-be-vietnam-pro)] text-sm"
                    style={{
                      background: "#FFF5F0",
                      borderColor: "#E8A75C",
                      color: "#8B5A2B",
                    }}
                    role="alert"
                  >
                    <svg
                      className="h-5 w-5 shrink-0 mt-0.5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                      aria-hidden
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                      />
                    </svg>
                    <p className="flex-1">
                      Whoops! We hit an unexpected error. Please try again by
                      clicking the button below.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setShowLoginErrorScreen(false);
                      router.replace("/auth?oauth_return=1");
                    }}
                    className="mt-6 w-full max-w-[430px] rounded-full border border-gray-800 bg-white py-3 font-[family-name:var(--font-lexend)] font-medium text-base text-gray-900 transition-colors hover:bg-gray-50"
                  >
                    Try again or log in with a different account
                  </button>
                </>
              ) : (
                <>
                  {showScreeningSignupChrome && screeningPayload ? (
                    <div className="flex w-full max-w-[431px] flex-col items-center gap-5">
                      {/* Figma: Prompt Bar Feedback — tenant logo + screening line + org (Talent-Screen 17314:4931) */}
                      <div className="flex w-full shrink-0 items-start gap-3 rounded-lg border border-[#f4f4f4] bg-white p-3 shadow-[0px_0px_7px_0px_rgba(191,191,191,0.25)]">
                        <div className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-[28.8px] bg-gray-100">
                          <ScreeningTenantLogoImg
                            src={screeningPayload.branding.logo_url}
                            alt={screeningOrgDisplayName || "Organization logo"}
                          />
                        </div>
                        <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-1 leading-[0]">
                          <p
                            className="truncate font-[family-name:var(--font-be-vietnam-pro)] text-sm font-semibold leading-[1.4] text-[#001a32]"
                            title={screeningPayload.screening_header}
                          >
                            {screeningPayload.screening_header}
                          </p>
                          <p className="truncate font-[family-name:var(--font-be-vietnam-pro)] text-xs font-medium leading-[1.4] text-[#6e6e6e]">
                            {screeningOrgDisplayName}
                          </p>
                        </div>
                      </div>
                      <div className="flex w-full flex-col items-center justify-center">
                        <p className="text-center font-[family-name:var(--font-be-vietnam-pro)] text-sm font-normal leading-[1.4] text-[#001a32]">
                          {mode === "login"
                            ? "Logging in takes less than 60 seconds."
                            : "Signing up takes less than 60 seconds."}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <>
                      {/* <Logo
                        variant="light"
                        style={{ width: "130px", height: "40px" }}
                      /> */}
                      <p
                        className="mt-3 text-center text-base font-normal font-[family-name:var(--font-be-vietnam-pro)]"
                        style={{ color: "#23345A" }}
                      >
                        {mode === "login"
                          ? "Logging in takes less than 60 seconds."
                          : "Signing up takes less than 60 seconds."}
                      </p>
                    </>
                  )}

                  {/* Toggle — Sign up / Log in */}
                  <div
                    className="mt-8 flex w-full overflow-hidden rounded-xl"
                    style={{ height: "44px" }}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        // Full form reset prevents stale validation/errors from leaking across auth modes.
                        resetLoginForm();
                        resetSignupForm();
                        clearError();
                        setLoginCredentialsError(false);
                        setLoginTooManyAttempts(false);
                        setInvalidLoginAttempts(0);
                        setLoginNoAccountError(false);
                        setLinkedinNoAccountError(false);
                        setLinkedinSessionFailed(false);
                        setLinkedinLoginError(false);
                        setGoogleLoginError(null);
                        setShowSignupEnterRequiredError(false);
                        setShowSignupRequiredFieldHighlights(false);
                        setLoginSubmitAttempted(false);
                        setSignupSubmitAttempted(false);
                        setSignupToastVariant(null);
                        setLinkedinSignupToastVariant(null);
                        setShowSignupGoogleErrorScreen(false);
                        setGoogleSignupInlineError(null);
                        setSignupVerificationPhase(null);
                        setSignupVerifyVariant("verifyFirst");
                        setPendingSignupEmail("");
                        setResendVerificationError(null);
                        setShowLoginPassword(false);
                        setShowSignupPassword(false);
                        setMode("signup");
                      }}
                      className="flex flex-1 items-center justify-center text-base font-semibold font-[family-name:var(--font-be-vietnam-pro)] transition-colors hover:opacity-90"
                      style={{
                        backgroundColor:
                          mode === "signup"
                            ? screeningSignupActive
                              ? screeningPrimaryColor
                              : "#001A32"
                            : inactiveTabBg,
                        color: mode === "signup" ? "#FFFFFF" : "#23345A",
                      }}
                    >
                      Sign up
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        // Full form reset prevents stale validation/errors from leaking across auth modes.
                        resetLoginForm();
                        resetSignupForm();
                        clearError();
                        setLoginCredentialsError(false);
                        setLoginTooManyAttempts(false);
                        setInvalidLoginAttempts(0);
                        setLoginNoAccountError(false);
                        setLinkedinNoAccountError(false);
                        setLinkedinSessionFailed(false);
                        setLinkedinLoginError(false);
                        setGoogleLoginError(null);
                        setShowSignupEnterRequiredError(false);
                        setShowSignupRequiredFieldHighlights(false);
                        setLoginSubmitAttempted(false);
                        setSignupSubmitAttempted(false);
                        setSignupToastVariant(null);
                        setLinkedinSignupToastVariant(null);
                        setShowSignupGoogleErrorScreen(false);
                        setGoogleSignupInlineError(null);
                        setSignupVerificationPhase(null);
                        setSignupVerifyVariant("verifyFirst");
                        setPendingSignupEmail("");
                        setResendVerificationError(null);
                        setShowLoginPassword(false);
                        setShowSignupPassword(false);
                        setMode("login");
                      }}
                      className="flex flex-1 items-center justify-center text-base font-semibold font-[family-name:var(--font-be-vietnam-pro)] transition-colors hover:opacity-90"
                      style={{
                        backgroundColor:
                          mode === "login"
                            ? screeningSignupActive
                              ? screeningPrimaryColor
                              : "#001A32"
                            : inactiveTabBg,
                        color: mode === "login" ? "#FFFFFF" : "#23345A",
                      }}
                    >
                      Log in
                    </button>
                  </div>

                  <div className="w-full">
                    {mode === "login" && loginStep < 2 ? (
                      <>
                        <button
                          type="button"
                          onClick={handleGoogleAuth}
                          disabled={isOAuthLoading}
                          className="mt-6 flex h-11 w-[430px] max-w-full items-center justify-center gap-3 whitespace-nowrap rounded-full py-[13px] px-[130px] font-[family-name:var(--font-be-vietnam-pro)] font-medium text-base text-text-primary transition-colors hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-50"
                          style={{
                            border: "1px solid var(--border-navy, #001A32)",
                            background: "var(--background-default, #FFF)",
                          }}
                        >
                          <svg
                            className="h-5 w-5 shrink-0"
                            viewBox="0 0 24 24"
                            aria-hidden
                          >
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
                          {isOAuthLoading
                            ? "Connecting..."
                            : "Login with Google"}
                        </button>
                        {!screeningSignupActive ? (
                          <button
                            type="button"
                            onClick={handleLinkedInLogin}
                            className="mt-3 flex h-11 w-[430px] max-w-full items-center justify-center gap-3 whitespace-nowrap rounded-full py-[13px] px-[130px] font-[family-name:var(--font-be-vietnam-pro)] font-medium text-base text-text-primary transition-colors hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-50"
                            style={{
                              border: "1px solid var(--border-navy, #001A32)",
                              background: "var(--background-default, #FFF)",
                            }}
                          >
                            <svg
                              className="h-5 w-5 shrink-0"
                              viewBox="0 0 24 24"
                              aria-hidden
                            >
                              <path
                                fill="#0A66C2"
                                d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"
                              />
                            </svg>
                            Login with LinkedIn
                          </button>
                        ) : null}
                        <div className="mt-6 flex w-full items-center gap-3">
                          <div
                            className="h-px min-h-px flex-1 shrink-0 rounded-xl"
                            style={{
                              background: "var(--border-default, #CBCBCB)",
                            }}
                          />
                          <span className="shrink-0 px-1 text-xs font-medium uppercase tracking-wide text-text-tertiary font-[family-name:var(--font-be-vietnam-pro)]">
                            OR CONTINUE WITH EMAIL
                          </span>
                          <div
                            className="h-px min-h-px flex-1 shrink-0 rounded-xl"
                            style={{
                              background: "var(--border-default, #CBCBCB)",
                            }}
                          />
                        </div>
                        <form
                          data-auth-form
                          onSubmit={loginHandleSubmit}
                          noValidate
                          className="mt-6 flex w-full flex-col gap-4"
                        >
                          <FormField
                            name="email"
                            error={loginEmailFieldError}
                            touched={loginTouched.email}
                            required
                            className="flex flex-col gap-2"
                            errorClassName="font-[family-name:var(--font-be-vietnam-pro)] text-xs font-normal leading-normal text-[color:var(--text-danger,#A41414)]"
                          >
                            <Input
                              type="email"
                              name="email"
                              value={loginValues.email}
                              onChange={loginFieldChange}
                              onBlur={(e) => {
                                loginHandleBlur(e);
                                setFocusedField(null);
                              }}
                              onFocus={() => setFocusedField("login-email")}
                              placeholder="example@gmail.com"
                              hasError={showLoginEmailError}
                              className={`flex w-full max-w-[430px] items-center rounded-full px-[31px] font-[family-name:var(--font-be-vietnam-pro)] text-base text-text-primary focus:!ring-0 focus:!outline-none ${showLoginEmailError ? "!border-[color:var(--color-semantic-error,#ff6b6b)] !bg-white" : ""}`}
                              style={{
                                height: 44,
                                padding: "12px 31px",
                                border: `1px solid ${
                                  showLoginEmailError
                                    ? loginSemanticError
                                    : focusedField === "login-email"
                                      ? "#7D7D7D"
                                      : "var(--border-default, #CBCBCB)"
                                }`,
                                background: "var(--background-default, #FFF)",
                              }}
                            />
                          </FormField>
                          <FormField
                            name="password"
                            error={loginPasswordFieldError}
                            touched={loginTouched.password}
                            required
                            className="flex flex-col gap-2"
                            errorClassName="font-[family-name:var(--font-be-vietnam-pro)] text-xs font-normal leading-normal text-[color:var(--text-danger,#A41414)]"
                          >
                            <div
                              className={`relative flex w-full max-w-[430px] items-center rounded-full px-[31px] font-[family-name:var(--font-be-vietnam-pro)] ${loginPasswordErrorChrome ? "!border-[color:var(--color-semantic-error,#ff6b6b)]" : ""}`}
                              style={{
                                height: 44,
                                padding: "12px 31px",
                                border: `1px solid ${
                                  loginPasswordErrorChrome
                                    ? loginSemanticError
                                    : focusedField === "login-password"
                                      ? "#7D7D7D"
                                      : "var(--border-default, #CBCBCB)"
                                }`,
                                background: "var(--background-default, #FFF)",
                              }}
                            >
                              <Input
                                type={showLoginPassword ? "text" : "password"}
                                name="password"
                                value={loginValues.password}
                                onChange={loginFieldChange}
                                onBlur={(e) => {
                                  loginHandleBlur(e);
                                  setFocusedField(null);
                                }}
                                onFocus={() =>
                                  setFocusedField("login-password")
                                }
                                placeholder="Password"
                                hasError={loginPasswordErrorChrome}
                                disabled={loginTooManyAttempts}
                                className="!h-11 !w-full flex-1 !min-w-0 !rounded-full !border-0 !bg-transparent !p-0 !shadow-none font-[family-name:var(--font-be-vietnam-pro)] text-base text-text-primary focus:!ring-0 focus:!ring-offset-0 focus:!outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                              />
                              <button
                                type="button"
                                className="ml-2 shrink-0 text-text-tertiary hover:text-text-primary"
                                onClick={() => setShowLoginPassword((v) => !v)}
                                aria-label={
                                  showLoginPassword
                                    ? "Hide password"
                                    : "Show password"
                                }
                              >
                                <svg
                                  className="h-5 w-5"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  stroke="currentColor"
                                  aria-hidden
                                >
                                  {!showLoginPassword ? (
                                    <>
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M3 3l18 18"
                                      />
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M10.58 10.58a2 2 0 102.83 2.83M9.36 5.37A10.94 10.94 0 0112 5c5 0 9.27 3.11 11 7a10.97 10.97 0 01-5.17 5.74M6.23 6.23A10.97 10.97 0 001 12c1.73 3.89 6 7 11 7 1.61 0 3.16-.32 4.57-.9"
                                      />
                                    </>
                                  ) : (
                                    <>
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
                                    </>
                                  )}
                                </svg>
                              </button>
                            </div>
                          </FormField>
                          {loginNoAccountError && (
                            <div
                              className="mt-1 flex h-11 w-full max-w-[430px] items-center justify-center gap-2 rounded-[8px] border px-[18px] py-3 text-center font-[family-name:var(--font-be-vietnam-pro)] text-xs font-normal leading-normal text-[color:var(--text-danger,#A41414)]"
                              style={{
                                background: "#F8E3E3",
                                borderColor: "#E45E5E",
                              }}
                              role="alert"
                            >
                              <span
                                className="flex h-3 w-3 shrink-0 items-center justify-center rounded-full bg-white text-[10px] leading-none"
                                style={{ color: "#E45E5E" }}
                                aria-hidden
                              >
                                !
                              </span>
                              <span>{NO_ACCOUNT_ERROR}</span>
                            </div>
                          )}
                          {loginInlineCredentialErrorMessage && (
                            <div
                              className="w-full max-w-[430px] px-3"
                              role="alert"
                            >
                              <p className="font-[family-name:var(--font-be-vietnam-pro)] text-xs font-normal leading-normal text-[color:var(--text-danger,#A41414)]">
                                {loginInlineCredentialErrorMessage}
                              </p>
                            </div>
                          )}
                          {showStayLoggedIn && (
                            <div className="flex items-center">
                              <label className="flex cursor-pointer items-center gap-2">
                                <input
                                  type="checkbox"
                                  className="h-4 w-4 rounded border border-border-default"
                                  checked={!!loginValues.rememberMe}
                                  onChange={(e) =>
                                    loginSetFieldValue(
                                      "rememberMe",
                                      e.target.checked,
                                    )
                                  }
                                />
                                <span className="text-sm text-text-tertiary font-[family-name:var(--font-be-vietnam-pro)]">
                                  Stay logged in
                                </span>
                              </label>
                            </div>
                          )}
                          {loginTooManyAttemptsMessage && (
                            <div
                              className="mt-1 flex h-11 w-full max-w-[430px] items-center justify-center gap-2 rounded-[8px] border px-[18px] py-3 text-center font-[family-name:var(--font-be-vietnam-pro)] text-xs font-normal leading-normal text-[color:var(--text-danger,#A41414)]"
                              style={{
                                background: "#F8E3E3",
                                borderColor: "#E45E5E",
                              }}
                              role="alert"
                            >
                              <span
                                className="flex h-3 w-3 items-center justify-center rounded-full bg-white text-[10px] leading-none"
                                style={{ color: "#E45E5E" }}
                              >
                                !
                              </span>
                              <span>{loginTooManyAttemptsMessage}</span>
                            </div>
                          )}
                          {showInlineLoginErrorBox &&
                            inlineLoginErrorMessage && (
                              <div
                                className={`mt-1 flex w-full max-w-[430px] rounded-[8px] border font-[family-name:var(--font-be-vietnam-pro)] ${
                                  linkedinLoginError
                                    ? "h-11 items-center justify-center gap-2 px-[18px] py-3 text-center text-xs"
                                    : "items-start gap-3 px-4 py-4 text-sm font-medium"
                                }`}
                                style={
                                  linkedinLoginError
                                    ? {
                                        background: "#F8E3E3",
                                        borderColor: "#E45E5E",
                                        color: "var(--text-danger, #A41414)",
                                      }
                                    : {
                                        background: "#FEF2F2",
                                        borderColor:
                                          "var(--color-semantic-error, #ff6b6b)",
                                        color: "var(--text-danger, #A41414)",
                                      }
                                }
                                role="alert"
                              >
                                <span
                                  className={`flex shrink-0 items-center justify-center rounded-full text-[10px] leading-none ${
                                    linkedinLoginError
                                      ? "h-3 w-3 bg-white"
                                      : "h-5 w-5 text-white"
                                  }`}
                                  style={
                                    linkedinLoginError
                                      ? { color: "#E45E5E" }
                                      : {
                                          background:
                                            "var(--color-semantic-error, #ff6b6b)",
                                          fontSize: "12px",
                                        }
                                  }
                                >
                                  !
                                </span>
                                <p
                                  className={
                                    linkedinLoginError
                                      ? "flex-1"
                                      : "flex-1 pt-0.5"
                                  }
                                >
                                  {inlineLoginErrorMessage}
                                </p>
                              </div>
                            )}
                          {loginGlobalErrorDisplay &&
                            !showInlineLoginErrorBox && (
                              <FormGlobalError
                                message={loginGlobalErrorDisplay}
                                className="mt-1 font-[family-name:var(--font-be-vietnam-pro)] text-xs font-normal leading-normal text-[color:var(--text-danger,#A41414)]"
                              />
                            )}
                          {shouldShowLoginRequiredBanner && (
                            <p
                              className="mt-1 max-w-[430px] text-left font-[family-name:var(--font-be-vietnam-pro)] text-xs font-normal leading-normal"
                              style={{ color: loginSemanticError }}
                              role="alert"
                            >
                              {showLoginEnterRequiredError
                                ? LOGIN_REQUIRED_FIELDS_ERROR
                                : "Please fill in all required fields to login."}
                            </p>
                          )}
                          <button
                            type="submit"
                            disabled={
                              isSubmitting ||
                              loginTooManyAttempts ||
                              loginNoAccountError
                            }
                            onClick={() => setLoginSubmitAttempted(true)}
                            aria-disabled={
                              !isLoginPrimaryButtonEnabled && !isSubmitting
                            }
                            onMouseEnter={() => setLoginPrimaryCtaHovered(true)}
                            onMouseLeave={() =>
                              setLoginPrimaryCtaHovered(false)
                            }
                            className={`mt-2 flex w-full max-w-[430px] items-center justify-center gap-2 rounded-full py-3 font-[family-name:var(--font-lexend)] font-medium text-base transition-colors disabled:cursor-not-allowed disabled:opacity-70 ${isLoginPrimaryButtonEnabled ? "text-[#FFF]" : "text-[#4A4A4A]"}`}
                            style={{
                              height: "var(--button-height-medium, 44px)",
                              gap: "var(--button-gap-medium, 8px)",
                              borderRadius: "var(--button-radius, 9999px)",
                              background: !isLoginPrimaryButtonEnabled
                                ? "var(--background-disabled, #CBCBCB)"
                                : loginPrimaryCtaHovered &&
                                    screeningSignupActive &&
                                    screeningSecondaryColor
                                  ? screeningSecondaryColor
                                  : screeningSignupActive
                                    ? screeningPrimaryColor
                                    : "#001A32",
                              opacity:
                                isLoginPrimaryButtonEnabled &&
                                screeningSignupActive &&
                                loginPrimaryCtaHovered &&
                                !screeningSecondaryColor
                                  ? 0.92
                                  : 1,
                            }}
                          >
                            Log in
                          </button>
                          <p className="mt-4 text-center">
                            <button
                              type="button"
                              onClick={() => {
                                setResetEmailError(null);
                                setLoginStep(2);
                              }}
                              className="text-sm font-[family-name:var(--font-be-vietnam-pro)] text-[#001A32] hover:opacity-90"
                            >
                              Forgot password?
                            </button>
                          </p>
                        </form>
                      </>
                    ) : mode === "signup" ? (
                      <>
                        <button
                          type="button"
                          onClick={handleGoogleAuth}
                          disabled={isOAuthLoading}
                          className="mt-6 flex h-11 w-[430px] max-w-full items-center justify-center gap-3 whitespace-nowrap rounded-full py-[13px] px-[130px] font-[family-name:var(--font-be-vietnam-pro)] font-medium text-base text-text-primary transition-colors hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-50"
                          style={{
                            border: "1px solid var(--border-navy, #001A32)",
                            background: "var(--background-default, #FFF)",
                          }}
                        >
                          <svg
                            className="h-5 w-5 shrink-0"
                            viewBox="0 0 24 24"
                            aria-hidden
                          >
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
                          {isOAuthLoading
                            ? "Connecting..."
                            : "Sign up with Google"}
                        </button>
                        {!screeningSignupActive ? (
                          <button
                            type="button"
                            onClick={handleLinkedInSignup}
                            className="mt-3 flex h-11 w-[430px] max-w-full items-center justify-center gap-3 whitespace-nowrap rounded-full py-[13px] px-[130px] font-[family-name:var(--font-be-vietnam-pro)] font-medium text-base text-text-primary transition-colors hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-50"
                            style={{
                              border: "1px solid var(--border-navy, #001A32)",
                              background: "var(--background-default, #FFF)",
                            }}
                          >
                            <svg
                              className="h-5 w-5 shrink-0"
                              viewBox="0 0 24 24"
                              aria-hidden
                            >
                              <path
                                fill="#0A66C2"
                                d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"
                              />
                            </svg>
                            Sign up with LinkedIn
                          </button>
                        ) : null}
                        <div className="mt-6 flex w-full items-center gap-3">
                          <div
                            className="h-px min-h-px flex-1 shrink-0 rounded-xl"
                            style={{
                              background: "var(--border-default, #CBCBCB)",
                            }}
                          />
                          <span className="shrink-0 px-1 text-xs font-medium uppercase tracking-wide text-text-tertiary font-[family-name:var(--font-be-vietnam-pro)]">
                            OR CONTINUE WITH EMAIL
                          </span>
                          <div
                            className="h-px min-h-px flex-1 shrink-0 rounded-xl"
                            style={{
                              background: "var(--border-default, #CBCBCB)",
                            }}
                          />
                        </div>
                        <form
                          data-auth-form
                          onSubmit={handleSignupFormSubmit}
                          onKeyDown={handleSignupFormKeyDown}
                          noValidate
                          className="mt-6 flex w-full flex-col gap-4"
                        >
                          <FormField
                            name="email"
                            error={signupEmailErrorDisplay}
                            touched={signupTouched.email || signupEmailHasValue}
                            required
                            className="flex flex-col gap-2"
                          >
                            <Input
                              type="email"
                              name="email"
                              value={signupValues.email}
                              onChange={signupFieldChange}
                              onBlur={(e) => {
                                signupHandleBlur(e);
                                setFocusedField(null);
                              }}
                              onKeyDown={handleSignupFormKeyDown}
                              onFocus={() => setFocusedField("signup-email")}
                              autoComplete="off"
                              placeholder="example@gmail.com"
                              hasError={showSignupEmailError}
                              className={`flex w-full max-w-[430px] items-center rounded-full px-[31px] font-[family-name:var(--font-be-vietnam-pro)] text-base text-text-primary focus:!ring-0 focus:!outline-none ${showSignupEmailError ? "!border-orange-500 !bg-white" : ""}`}
                              style={{
                                height: 44,
                                padding: "12px 31px",
                                border: `1px solid ${showSignupEmailError ? "var(--color-orange-500)" : focusedField === "signup-email" ? "#7D7D7D" : "var(--border-default, #CBCBCB)"}`,
                                background: "var(--background-default, #FFF)",
                              }}
                            />
                          </FormField>
                          <FormField
                            name="password"
                            error={signupErrors.password}
                            touched={
                              signupTouched.password ||
                              showSignupRequiredFieldHighlights
                            }
                            required
                            className="flex flex-col gap-2"
                            errorClassName="font-[family-name:var(--font-be-vietnam-pro)] text-xs font-normal leading-normal text-[color:var(--text-danger,#A41414)]"
                          >
                            <div
                              className={`relative flex w-full max-w-[430px] items-center rounded-full px-[31px] font-[family-name:var(--font-be-vietnam-pro)] ${showSignupPasswordError ? "!border-orange-500" : ""}`}
                              style={{
                                height: 44,
                                padding: "12px 31px",
                                border: `1px solid ${showSignupPasswordError ? "var(--color-orange-500)" : focusedField === "signup-password" ? "#7D7D7D" : "var(--border-default, #CBCBCB)"}`,
                                background: "var(--background-default, #FFF)",
                              }}
                            >
                              <Input
                                type={showSignupPassword ? "text" : "password"}
                                name="password"
                                value={signupValues.password}
                                onChange={signupFieldChange}
                                onBlur={(e) => {
                                  signupHandleBlur(e);
                                  setFocusedField(null);
                                  setIsPasswordFocused(false);
                                }}
                                onKeyDown={handleSignupFormKeyDown}
                                onFocus={() => {
                                  setFocusedField("signup-password");
                                  setIsPasswordFocused(true);
                                }}
                                autoComplete="new-password"
                                placeholder="Password"
                                hasError={showSignupPasswordError}
                                className="!h-11 !w-full flex-1 !min-w-0 !rounded-full !border-0 !bg-transparent !p-0 !shadow-none font-[family-name:var(--font-be-vietnam-pro)] text-base text-text-primary focus:!ring-0 focus:!ring-offset-0 focus:!outline-none"
                              />
                              <button
                                type="button"
                                className="ml-2 shrink-0 text-text-tertiary hover:text-text-primary"
                                onClick={() => setShowSignupPassword((v) => !v)}
                                aria-label={
                                  showSignupPassword
                                    ? "Hide password"
                                    : "Show password"
                                }
                              >
                                <svg
                                  className="h-5 w-5"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  stroke="currentColor"
                                  aria-hidden
                                >
                                  {!showSignupPassword ? (
                                    <>
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M3 3l18 18"
                                      />
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M10.58 10.58a2 2 0 102.83 2.83M9.36 5.37A10.94 10.94 0 0112 5c5 0 9.27 3.11 11 7a10.97 10.97 0 01-5.17 5.74M6.23 6.23A10.97 10.97 0 001 12c1.73 3.89 6 7 11 7 1.61 0 3.16-.32 4.57-.9"
                                      />
                                    </>
                                  ) : (
                                    <>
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
                                    </>
                                  )}
                                </svg>
                              </button>
                            </div>
                            {shouldShowSignupRequiredFieldsMessage && (
                              <p
                                className="mt-2 max-w-[430px] text-left font-[family-name:var(--font-be-vietnam-pro)] text-xs font-normal leading-normal"
                                style={{
                                  color: "var(--text-danger, #A41414)",
                                }}
                                role="alert"
                              >
                                {SIGNUP_REQUIRED_FIELDS_ERROR}
                              </p>
                            )}
                            {(signupValues.password?.length ?? 0) > 0 && (
                              <div className="mt-2 flex flex-col gap-1.5 text-[#6E6E6E]">
                                <span className="text-sm font-[family-name:var(--font-be-vietnam-pro)]">
                                  Your password must contain:
                                </span>
                                {[
                                  {
                                    text: "At least 8 characters",
                                    met: passwordRequirements.minLength,
                                  },
                                  {
                                    text: "At least 1 uppercase character",
                                    met: passwordRequirements.hasUppercase,
                                  },
                                  {
                                    text: "At least 1 lowercase character",
                                    met: passwordRequirements.hasLowercase,
                                  },
                                  {
                                    text: "At least 1 number",
                                    met: passwordRequirements.hasNumber,
                                  },
                                ].map((req) => (
                                  <div
                                    key={req.text}
                                    className="flex items-center gap-2"
                                  >
                                    <span
                                      className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[4px] ${req.met ? "bg-[#001A32]" : "border border-[#CBCBCB] bg-white"}`}
                                    >
                                      {req.met && (
                                        <svg
                                          width="8"
                                          height="8"
                                          viewBox="0 0 8 8"
                                          fill="none"
                                          stroke="#FFF"
                                          strokeWidth="1.5"
                                        >
                                          <path
                                            d="M1.5 4L3 5.5L6.5 2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                          />
                                        </svg>
                                      )}
                                    </span>
                                    <span
                                      className={`text-sm font-[family-name:var(--font-be-vietnam-pro)] ${req.met ? "text-[#001A32]" : "text-[#6E6E6E]"}`}
                                    >
                                      {req.text}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </FormField>
                          <FormGlobalError
                            message={
                              signupToastVariant ||
                              googleSignupInlineError ||
                              linkedinSignupToastVariant ||
                              hasSignupFieldErrorMessage
                                ? null
                                : signupFormError
                            }
                            className="mt-1"
                          />
                          {linkedinSignupToastVariant && (
                            <div
                              className={`mt-1 flex w-full max-w-[430px] items-center gap-2 rounded-[8px] border px-[18px] py-3 font-[family-name:var(--font-be-vietnam-pro)] text-xs ${
                                linkedinSignupToastVariant === "method"
                                  ? "min-h-[50px] justify-start text-left"
                                  : linkedinSignupToastVariant === "verify"
                                    ? "h-11 justify-center text-center"
                                    : "h-11 justify-center text-center"
                              }`}
                              style={
                                linkedinSignupToastVariant === "verify" ||
                                linkedinSignupToastVariant === "method" ||
                                linkedinSignupToastVariant === "exists"
                                  ? {
                                      background: "#FCF0E2",
                                      borderColor: "#EE9A40",
                                      color: "#BC6507",
                                    }
                                  : {
                                      background: "#F8E3E3",
                                      borderColor: "#E45E5E",
                                      color: "var(--text-danger, #A41414)",
                                    }
                              }
                              role="alert"
                            >
                              <span
                                className="flex h-3 w-3 shrink-0 items-center justify-center rounded-full text-[10px] leading-none"
                                style={
                                  linkedinSignupToastVariant === "verify" ||
                                  linkedinSignupToastVariant === "method" ||
                                  linkedinSignupToastVariant === "exists"
                                    ? {
                                        background: "#FFFFFF",
                                        color: "#EE9A40",
                                      }
                                    : {
                                        background: "#FFFFFF",
                                        color: "#E45E5E",
                                      }
                                }
                              >
                                !
                              </span>
                              {linkedinSignupToastVariant === "method" ? (
                                <span className="flex-1">
                                  <span className="mb-0 block">
                                    This email is already associated with
                                    another sign-in method.
                                  </span>
                                  <span className="block">
                                    Please use your original sign-in method.
                                  </span>
                                </span>
                              ) : linkedinSignupToastVariant === "exists" ? (
                                <span className="flex-1 text-left">
                                  {SIGNUP_LINKEDIN_EXISTS_ERROR}
                                </span>
                              ) : (
                                <span>
                                  {linkedinSignupToastVariant === "csrf"
                                    ? SIGNUP_LINKEDIN_CSRF_ERROR
                                    : linkedinSignupToastVariant === "verify"
                                      ? SIGNUP_LINKEDIN_VERIFY_ERROR
                                      : SIGNUP_LINKEDIN_SESSION_ERROR}
                                </span>
                              )}
                            </div>
                          )}
                          {signupToastVariant &&
                            !linkedinSignupToastVariant && (
                              <div
                                className={`mt-1 flex w-full max-w-[430px] items-center gap-2 rounded-[8px] border px-[18px] py-3 font-[family-name:var(--font-be-vietnam-pro)] text-xs ${
                                  signupToastVariant === "googleMethod" ||
                                  signupToastVariant === "exists"
                                    ? "min-h-[50px] justify-start text-left font-medium leading-[1.4]"
                                    : "h-11 justify-center text-center"
                                }`}
                                style={
                                  signupToastVariant === "exists" ||
                                  signupToastVariant === "googleMethod"
                                    ? {
                                        background: "#FCF0E2",
                                        borderColor: "#EE9A40",
                                        color: "#BC6507",
                                      }
                                    : {
                                        background: "#F8E3E3",
                                        borderColor: "#E45E5E",
                                        color: "var(--text-danger, #A41414)",
                                      }
                                }
                                role="alert"
                              >
                                <span
                                  className="flex h-3 w-3 shrink-0 items-center justify-center rounded-full text-[10px] leading-none"
                                  style={
                                    signupToastVariant === "exists" ||
                                    signupToastVariant === "googleMethod"
                                      ? {
                                          background: "#FFFFFF",
                                          color: "#EE9A40",
                                        }
                                      : {
                                          background: "#FFFFFF",
                                          color: "#E45E5E",
                                        }
                                  }
                                >
                                  !
                                </span>
                                <span className="flex-1 text-left">
                                  {signupToastVariant === "exists" ? (
                                    SIGNUP_ACCOUNT_EXISTS_ERROR
                                  ) : signupToastVariant === "googleMethod" ? (
                                    <>
                                      <span className="mb-0 block">
                                        This email is already associated with
                                        another sign-in method.
                                      </span>
                                      <span className="block">
                                        Please use your original sign-in method.
                                      </span>
                                    </>
                                  ) : (
                                    SIGNUP_SERVER_ERROR
                                  )}
                                </span>
                              </div>
                            )}
                          {googleSignupInlineError === "generic" &&
                            !linkedinSignupToastVariant && (
                              <div
                                className="mt-1 flex h-11 w-full max-w-[430px] items-center justify-center gap-2 rounded-[8px] border px-[18px] py-3 text-center font-[family-name:var(--font-be-vietnam-pro)] text-xs"
                                style={{
                                  background: "#F8E3E3",
                                  borderColor: "#E45E5E",
                                  color: "var(--text-danger, #A41414)",
                                }}
                                role="alert"
                              >
                                <span
                                  className="flex h-3 w-3 items-center justify-center rounded-full bg-white text-[10px] leading-none"
                                  style={{ color: "#E45E5E" }}
                                >
                                  !
                                </span>
                                <span>{GENERIC_LOGIN_ERROR}</span>
                              </div>
                            )}
                          <button
                            type="submit"
                            disabled={isSubmitting || signupSubmitBlocked}
                            onClick={() => setSignupSubmitAttempted(true)}
                            aria-disabled={
                              !isSignupPrimaryButtonEnabled && !isSubmitting
                            }
                            onMouseEnter={() =>
                              setScreeningPrimaryCtaHovered(true)
                            }
                            onMouseLeave={() =>
                              setScreeningPrimaryCtaHovered(false)
                            }
                            className={`mt-2 flex w-full max-w-[430px] items-center justify-center gap-2 rounded-full py-3 font-[family-name:var(--font-lexend)] font-medium text-base transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${isSignupPrimaryButtonEnabled ? "text-[#FFF]" : "text-[#4A4A4A]"}`}
                            style={{
                              height: "var(--button-height-medium, 44px)",
                              gap: "var(--button-gap-medium, 8px)",
                              borderRadius: "var(--button-radius, 9999px)",
                              background: !isSignupPrimaryButtonEnabled
                                ? "var(--background-disabled, #CBCBCB)"
                                : screeningPrimaryCtaHovered &&
                                    screeningSignupActive &&
                                    screeningSecondaryColor
                                  ? screeningSecondaryColor
                                  : screeningSignupActive
                                    ? screeningPrimaryColor
                                    : "#001A32",
                              opacity:
                                isSignupPrimaryButtonEnabled &&
                                screeningSignupActive &&
                                screeningPrimaryCtaHovered &&
                                !screeningSecondaryColor
                                  ? 0.92
                                  : 1,
                            }}
                          >
                            Sign up
                          </button>
                        </form>
                      </>
                    ) : null}
                  </div>

                  {mode === "signup" && !signupVerificationPhase && (
                    <p className="mt-4 text-center text-xs text-text-tertiary font-[family-name:var(--font-be-vietnam-pro)]">
                      By signing up, you agree to our{" "}
                      <a href="#" className="underline">
                        {" "}
                        Terms, Policies and Data
                        <br />
                        Processing Addendum.
                      </a>
                    </p>
                  )}
                </>
              )}
            </div>
            {screeningSignupActive ? (
              <div className="pointer-events-none absolute bottom-4 right-4 flex items-center gap-1 sm:bottom-6 sm:right-8">
                <span className="pointer-events-auto font-[family-name:var(--font-be-vietnam-pro)] text-xs font-medium leading-[1.4] text-[#001a32]">
                  Powered by
                </span>
                <div className="pointer-events-auto h-6 w-[88px] shrink-0 origin-right scale-[0.85]">
                  <PivotorLogo className="!h-6 max-w-none justify-start" />
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
