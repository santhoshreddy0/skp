import { isOAuthSignupMethodConflictMessage } from "./auth/oauthSignupErrors";

/** Matches backend / email-login copy for “no app account”. */
export const NO_ACCOUNT_ERROR_MESSAGE =
  "No account found with that email. Please sign up.";

/** `/auth/signup` 409 detail when email already exists in Firebase (verified). */
export const SIGNUP_EMAIL_EXISTS_VERIFIED = "SIGNUP_EMAIL_EXISTS_VERIFIED";

/** `/auth/signup` 409 detail when email already exists in Firebase (unverified). */
export const SIGNUP_EMAIL_EXISTS_UNVERIFIED = "SIGNUP_EMAIL_EXISTS_UNVERIFIED";

/** User-facing copy for email/password signup when the email is already registered. */
export const SIGNUP_ACCOUNT_EXISTS_ERROR =
  "An account with this email already exists. Please log in.";

/**
 * True for backend signup duplicate-email responses. Excludes OAuth “wrong method” 409s.
 */
export function isSignupEmailAlreadyExistsDetail(msg: unknown): boolean {
  const raw = String(msg ?? "");
  if (isOAuthSignupMethodConflictMessage(raw)) return false;
  return (
    raw.includes(SIGNUP_EMAIL_EXISTS_VERIFIED) ||
    raw.includes(SIGNUP_EMAIL_EXISTS_UNVERIFIED) ||
    raw.toLowerCase().includes("email already exists in database")
  );
}

export function isNoAccountError(msg: string): boolean {
  const m = String(msg).toLowerCase();
  return (
    m.includes("no account found") ||
    m.includes("please sign up") ||
    /\b404\b/.test(m)
  );
}

/** Backend `EMAIL_NOT_VERIFIED` / password-login copy. */
export function isEmailNotVerifiedMessage(msg: unknown): boolean {
  const m = String(msg ?? "").toLowerCase();
  return m.includes("email_not_verified") || m.includes("not verified");
}

export const FORGOT_PASSWORD_INVALID_EMAIL_MESSAGE =
  "Please enter a valid email address.";

export function isValidEmailFormat(value: string): boolean {
  const s = String(value).trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
}

/**
 * Password reset when Firebase email is not verified yet (`/auth/reset-password/request` 400).
 * FastAPI `detail` may be `{ code: "RESET_REQUIRES_VERIFICATION", email }`.
 */
export function parseResetRequiresVerificationDetail(detail: unknown): {
  matched: boolean;
  emailHint?: string;
} {
  if (!detail || typeof detail !== "object" || Array.isArray(detail)) {
    return { matched: false };
  }
  const d = detail as { code?: string; email?: string };
  if (d.code !== "RESET_REQUIRES_VERIFICATION") return { matched: false };
  const em = String(d.email ?? "").trim();
  return { matched: true, emailHint: em || undefined };
}
