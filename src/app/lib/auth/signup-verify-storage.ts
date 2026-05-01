/** Session keys for email OTP verification; shared by auth UI, api client, and intake helpers. */

export const SIGNUP_VERIFY_PENDING_TOKEN_KEY = "signup_verify_pending_token";

/** Short-lived: set when OTP was started from login/signup with password but no API token yet. */
export const SIGNUP_VERIFY_OTP_RESUME_PASSWORD_KEY =
  "signup_verify_otp_resume_password";
