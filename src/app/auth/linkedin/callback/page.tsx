// "use client";

// import { useEffect, useState, useRef, Suspense } from "react";
// import { useRouter, useSearchParams } from "next/navigation";
// import { useAppDispatch } from "@app/lib/redux/hooks";
// import {
//   createSession,
//   loginWithLinkedIn,
//   markOnboardingComplete,
// } from "@app/lib/redux/slices/authSlice";
// import { toast } from "react-hot-toast";

// function LinkedInCallbackContent() {
//   const searchParams = useSearchParams();
//   const router = useRouter();
//   const dispatch = useAppDispatch();
//   const [error, setError] = useState<string | null>(null);
//   const hasProcessed = useRef(false);

//   useEffect(() => {
//     const handleCallback = async () => {
//       if (hasProcessed.current) return;

//       // Fix domain mismatch issue
//       if (
//         window.location.hostname === "127.0.0.1:3000" &&
//         window.location.port === "3000"
//       ) {
//         const newUrl = `http://127.0.0.1:3000${window.location.pathname}${window.location.search}`;
//         window.location.replace(newUrl);
//         return;
//       }

//       const code = searchParams.get("code");
//       const error = searchParams.get("error");

//       if (error || !code) {
//         setError("Authentication failed");
//         toast.error("Authentication failed");
//         setTimeout(() => router.push("/career-unauth"), 3000);
//         return;
//       }

//       hasProcessed.current = true;

//       try {
//         // 1. Exchange code for token
//         const result = await dispatch(loginWithLinkedIn(code)).unwrap();

//         // 2. Create session
//         if (result.access_token) {
//           await dispatch(
//             createSession({
//               idToken: result.access_token,
//               rememberMe: true,
//             }),
//           ).unwrap();

//           await new Promise((resolve) => setTimeout(resolve, 100));
//         } else {
//           throw new Error("No access token received");
//         }

//         // 3. Determine user type and flow
//         const user = result.user;
//         const isNewUser = !user.full_name; // Adjust based on your user model
//         const isSignupFlow =
//           sessionStorage.getItem("linkedin_signup_flow") === "true";
//         const signupSource = sessionStorage.getItem("linkedin_signup_source"); // 'modal' or 'page'
//         const isLoginFlow =
//           sessionStorage.getItem("linkedin_login_flow") === "true";
//         const loginSource = sessionStorage.getItem("linkedin_login_source"); // 'modal' or 'page'

//         // Clean up storage
//         sessionStorage.removeItem("linkedin_signup_flow");
//         sessionStorage.removeItem("linkedin_signup_source");
//         sessionStorage.removeItem("linkedin_login_flow");
//         sessionStorage.removeItem("linkedin_login_source");
//         sessionStorage.removeItem("linkedin_oauth_state");

//         // 4. Route appropriately
//         if (isSignupFlow && isNewUser) {
//           // SIGNUP FLOW - New user needs onboarding
//           toast.success("Account created! Please complete your profile.");

//           if (signupSource === "page") {
//             // From dedicated signup page - stay on page and go to step 2
//             router.push("/signup?step=2");
//           } else {
//             // From modal - reopen modal at step 2
//             router.push("/career-unauth?signup=linkedin&step=2&open=true");
//           }
//         } else if (isLoginFlow || !isNewUser) {
//           // LOGIN FLOW or existing user
//           dispatch(markOnboardingComplete());
//           toast.success("Successfully logged in!");
//           router.push("/career");
//         } else {
//           // Fallback
//           router.push("/career");
//         }
//       } catch (error: unknown) {
//         setError("Authentication failed");
//         toast.error("Authentication failed");
//         setTimeout(() => router.push("/career-unauth"), 3000);
//       }
//     };

//     handleCallback();
//   }, [searchParams, dispatch, router]);

//   if (error) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-gray-50">
//         <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full">
//           <div className="text-center">
//             <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100">
//               <svg
//                 className="h-6 w-6 text-red-600"
//                 fill="none"
//                 viewBox="0 0 24 24"
//                 stroke="currentColor"
//               >
//                 <path
//                   strokeLinecap="round"
//                   strokeLinejoin="round"
//                   strokeWidth={2}
//                   d="M6 18L18 6M6 6l12 12"
//                 />
//               </svg>
//             </div>
//             <h2 className="mt-4 text-xl font-semibold text-gray-900">
//               Authentication Failed
//             </h2>
//             <p className="mt-2 text-sm text-gray-600">{error}</p>
//             <p className="mt-4 text-xs text-gray-500">
//               Redirecting to login...
//             </p>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen flex items-center justify-center bg-gray-50">
//       <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full">
//         <div className="text-center">
//           <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
//           <h2 className="mt-4 text-xl font-semibold text-gray-900">
//             Completing LinkedIn Login
//           </h2>
//           <p className="mt-2 text-sm text-gray-600">Please wait...</p>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default function LinkedInCallback() {
//   return (
//     <Suspense
//       fallback={
//         <div className="min-h-screen flex items-center justify-center bg-gray-50">
//           <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full">
//             <div className="text-center">
//               <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
//               <h2 className="mt-4 text-xl font-semibold text-gray-900">
//                 Loading...
//               </h2>
//               <p className="mt-2 text-sm text-gray-600">Please wait...</p>
//             </div>
//           </div>
//         </div>
//       }
//     >
//       <LinkedInCallbackContent />
//     </Suspense>
//   );
// }

"use client";

import { useEffect, useState, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAppDispatch } from "@app/lib/redux/hooks";
import {
  loginWithLinkedIn,
  markOnboardingComplete,
} from "@app/lib/redux/slices/authSlice";
import { createSession } from "@app/lib/redux/slices/authSlice";
import { toast } from "react-hot-toast";
import { store } from "@app/lib/redux/store";
import { postAuthRedirectPath } from "@app/features/webapp/onboarding/config/talent-onboarding-mode";
import { Logo } from "@components/ui/Logo";
import { parseLinkedInOAuthState } from "@app/lib/linkedinOAuth";

function isLinkedinConsentDenied(error = "", description = ""): boolean {
  const normalized = `${String(error)} ${String(description)}`.toLowerCase();
  return (
    normalized.includes("access_denied") ||
    normalized.includes("access denied") ||
    normalized.includes("user_cancelled") ||
    normalized.includes("user canceled") ||
    normalized.includes("user cancelled") ||
    normalized.includes("consent") ||
    normalized.includes("denied")
  );
}

function clearLinkedinOAuthSessionFlags() {
  sessionStorage.removeItem("linkedin_signup_flow");
  sessionStorage.removeItem("linkedin_signup_source");
  sessionStorage.removeItem("linkedin_login_flow");
  sessionStorage.removeItem("linkedin_login_source");
  sessionStorage.removeItem("linkedin_oauth_state");
}

function normalizeOAuthState(value: string | null): string {
  if (!value) return "";
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function parseLinkedInThunkError(err: unknown): {
  status?: number;
  message: string;
} {
  let raw = "";
  if (err && typeof err === "object") {
    const o = err as { payload?: unknown; message?: string };
    if (o.payload != null && String(o.payload) !== "") {
      raw = String(o.payload);
    } else if (o.message) {
      raw = String(o.message);
    }
  } else if (typeof err === "string") {
    raw = err;
  }
  const m = raw.match(/^(\d{3})::([\s\S]*)$/);
  if (m)
    return {
      status: Number(m[1] ?? NaN),
      message: (m[2] ?? "").trim(),
    };
  return { message: raw.trim() };
}

function isLinkedinNoAccountMessage(message: string): boolean {
  const m = String(message).toLowerCase();
  return (
    m.includes("no account found") ||
    m.includes("please sign up") ||
    /\b404\b/.test(m)
  );
}

function LinkedInCallbackContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [error, setError] = useState<string | null>(null);
  const hasProcessed = useRef(false);

  useEffect(() => {
    const handleCallback = async () => {
      if (hasProcessed.current) return;
      hasProcessed.current = true;

      const code = searchParams.get("code");
      const returnedState = searchParams.get("state");
      const oauthError = searchParams.get("error");
      const errorDescription = searchParams.get("error_description");
      const storedState = sessionStorage.getItem("linkedin_oauth_state");
      const returnedStateMeta = parseLinkedInOAuthState(returnedState);
      const storedStateMeta = parseLinkedInOAuthState(storedState);
      const fallbackIsSignupFlow =
        sessionStorage.getItem("linkedin_signup_flow") === "true";
      const fallbackIsLoginFlow =
        sessionStorage.getItem("linkedin_login_flow") === "true";
      const resolvedFlow =
        returnedStateMeta.flow ??
        storedStateMeta.flow ??
        (fallbackIsSignupFlow ? "signup" : undefined) ??
        (fallbackIsLoginFlow ? "login" : undefined);

      if (oauthError || !code) {
        const isSignupFlow = resolvedFlow === "signup";
        const isLoginFlow = resolvedFlow === "login";
        const consentDenied = isLinkedinConsentDenied(
          oauthError ?? "",
          errorDescription ?? "",
        );
        if (isSignupFlow && consentDenied) {
          clearLinkedinOAuthSessionFlags();
          router.replace("/auth?linkedin_signup_denied=1");
          return;
        }
        if (isLoginFlow && consentDenied) {
          clearLinkedinOAuthSessionFlags();
          router.replace("/auth?linkedin_login_denied=1");
          return;
        }
        if (isSignupFlow) {
          clearLinkedinOAuthSessionFlags();
          router.replace("/auth?linkedin_signup_error=verify");
          return;
        }
        clearLinkedinOAuthSessionFlags();
        router.replace("/auth?linkedin_login_failed=1");
        return;
      }

      // 🔥 SECURITY: Verify state (CSRF)
      const isSignupFlowCsrf = resolvedFlow === "signup";
      const normalizedStoredState = normalizeOAuthState(storedState);
      const normalizedReturnedState = normalizeOAuthState(returnedState);
      if (
        !storedState ||
        !returnedState ||
        normalizedStoredState !== normalizedReturnedState
      ) {
        clearLinkedinOAuthSessionFlags();
        if (isSignupFlowCsrf) {
          router.replace("/auth?linkedin_signup_error=csrf");
          return;
        }
        router.replace("/auth?linkedin_login_failed=1");
        return;
      }

      try {
        const isSignupFlow = resolvedFlow === "signup";
        const isLoginFlow = resolvedFlow === "login";

        const linkedInArg = isSignupFlow
          ? { code, for_signup: true, login_only: false }
          : isLoginFlow
            ? { code, for_signup: false, login_only: true }
            : code;

        // 1. Exchange code for token (signup vs login semantics match Google)
        const result = await dispatch(loginWithLinkedIn(linkedInArg)).unwrap();

        // 3. Clean up storage
        clearLinkedinOAuthSessionFlags();

        // 4. Get fresh auth state
        const authState = store.getState().auth;
        const hasCompletedOnboarding = authState.hasCompletedOnboarding;

        console.log("🔵 LinkedIn callback - Auth state:", {
          user: authState.user,
          hasCompletedOnboarding,
          isSignupFlow,
          isLoginFlow,
          pendingToken: authState.pendingToken ? "EXISTS" : "MISSING",
        });

        // 🔥 5. ALWAYS create session first (before any redirect)
        if (authState.pendingToken) {
          try {
            console.log("🔵 LinkedIn: Creating session...");
            await dispatch(
              createSession({
                idToken: authState.pendingToken,
                rememberMe: true,
              }),
            ).unwrap();
            console.log("✅ LinkedIn: Session created");
            // Small delay to ensure cookie is set
            await new Promise((resolve) => setTimeout(resolve, 100));
          } catch (sessionErr: unknown) {
            if (process.env.NODE_ENV === "development") {
              console.warn("LinkedIn session creation failed:", sessionErr);
            }
            if (isSignupFlow) {
              router.replace("/auth?linkedin_signup_error=session");
            } else {
              router.replace("/auth?linkedin_session_failed=1");
            }
            return;
          }
        }

        // 6. Route based on onboarding status
        if (!hasCompletedOnboarding) {
          console.log("🟡 LinkedIn: User needs onboarding");
          toast.success("Please complete your profile.");
          router.push(postAuthRedirectPath(false));
        } else {
          if (isSignupFlow) {
            // User clicked "Sign up with LinkedIn" but this LinkedIn account
            // already exists and has completed onboarding; show signup-side guidance.
            router.replace("/auth?linkedin_signup_error=exists");
            return;
          }
          console.log("🟢 LinkedIn: User completed onboarding, redirecting");
          dispatch(markOnboardingComplete());
          toast.success("Successfully logged in!");
          router.push(postAuthRedirectPath(true));
        }
      } catch (err: unknown) {
        if (process.env.NODE_ENV === "development") {
          console.warn("LinkedIn callback error:", err);
        }
        const isSignupFlow = resolvedFlow === "signup";
        clearLinkedinOAuthSessionFlags();

        const { status, message } = parseLinkedInThunkError(err);
        const lower = message.toLowerCase();

        if (isSignupFlow) {
          if (
            status === 409 ||
            lower.includes("sign-in method") ||
            lower.includes("another sign-in")
          ) {
            router.replace("/auth?linkedin_signup_error=method");
            return;
          }
          if (isLinkedinNoAccountMessage(message)) {
            router.replace("/auth?linkedin_no_account=1");
            return;
          }
          router.replace("/auth?linkedin_signup_error=verify");
          return;
        }

        if (isLinkedinNoAccountMessage(message)) {
          router.replace("/auth?linkedin_no_account=1");
          return;
        }
        router.replace("/auth?linkedin_login_failed=1");
      }
    };
    handleCallback();
  }, [searchParams, dispatch, router]);

  if (error) {
    return (
      <div className="flex min-h-screen w-full flex-col md:flex-row">
        {/* Left: Visual block — matches auth page error screen */}
        <div
          className="hidden min-h-screen shrink-0 items-center justify-center overflow-hidden md:flex md:min-h-screen"
          style={{
            width: "var(--auth-visual-width, 33.333%)",
            minWidth: "var(--auth-visual-width, 33.333%)",
            background: "#DCE1E5",
            borderRadius: "10px",
          }}
        />
        <div
          className="h-20 shrink-0 rounded-b-2xl bg-[#DCE1E5] md:hidden"
          aria-hidden
        />
        {/* Right: Error content — Figma: logo, orange alert, try again button */}
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto bg-white py-6 px-4 sm:py-12 sm:px-8">
          <div
            className="flex w-full flex-col items-center"
            style={{
              maxWidth: "var(--auth-form-max-width, min(100%, 430px))",
            }}
          >
            <Logo variant="light" style={{ width: "130px", height: "40px" }} />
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
                className="mt-0.5 h-5 w-5 shrink-0"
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
                Whoops! We hit an unexpected error. Please try again by clicking
                the button below.
              </p>
            </div>
            <button
              type="button"
              onClick={() => router.replace("/auth?oauth_return=1")}
              className="mt-6 w-full max-w-[430px] rounded-full border border-gray-800 bg-white py-3 font-[family-name:var(--font-lexend)] font-medium text-base text-gray-900 transition-colors hover:bg-gray-50"
            >
              Try again or log in with a different account
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <h2 className="mt-4 text-xl font-semibold text-gray-900">
            Completing LinkedIn Login
          </h2>
          <p className="mt-2 text-sm text-gray-600">Please wait...</p>
        </div>
      </div>
    </div>
  );
}

export default function LinkedInCallback() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <h2 className="mt-4 text-xl font-semibold text-gray-900">
                Loading...
              </h2>
              <p className="mt-2 text-sm text-gray-600">Please wait...</p>
            </div>
          </div>
        </div>
      }
    >
      <LinkedInCallbackContent />
    </Suspense>
  );
}
