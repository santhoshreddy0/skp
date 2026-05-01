// import {
//   GoogleAuthProvider,
//   signInWithPopup,
//   UserCredential,
// } from "firebase/auth";
// import { useAppSelector, useAppDispatch } from "../redux/hooks";
// import {
//   signup as signupThunk,
//   login as loginThunk,
//   requestPasswordReset as requestPasswordResetThunk,
//   confirmPasswordReset as confirmPasswordResetThunk,
//   loginWithIdToken as idTokenLoginThunk,
//   loginWithGoogleIdToken as googleIdTokenLoginThunk,
//   loginWithLinkedIn as linkedInLoginThunk,
//   createSession as sessionThunk,
//   logout as logoutThunk,
//   clearError,
//   markOnboardingComplete,
// } from "../redux/slices/authSlice";
// import { signInWithGooglePopup } from "@app/lib/firebase";
// import type { SignupDTO, LoginDTO } from "@app/types/auth";
// import { auth } from "@app/lib/firebase";

// export function useAuth() {
//   const dispatch = useAppDispatch();

//   const { user, isAuthenticated, isLoading, error } = useAppSelector(
//     (state) => state.auth,
//   );

//   const signup = async (payload: SignupDTO) => {
//     const result = await dispatch(signupThunk(payload));

//     if (signupThunk.fulfilled.match(result)) {
//       const token = result.payload.access_token;

//       if (token) {
//         await dispatch(
//           sessionThunk({
//             idToken: token,
//             rememberMe: true,
//           }),
//         );
//       }
//     }
//     return result;
//   };

//   const login = async (payload: LoginDTO) => {
//     const result = await dispatch(loginThunk(payload));

//     if (loginThunk.fulfilled.match(result)) {
//       const token = result.payload.access_token;

//       if (token) {
//         await dispatch(
//           sessionThunk({
//             idToken: token,
//             rememberMe: true,
//           }),
//         );
//       }
//     }
//     return result;
//   };

//   const loginWithGoogle = async () => {
//     try {
//       const result: UserCredential = await signInWithPopup(
//         auth,
//         new GoogleAuthProvider(),
//       );

//       const credential = GoogleAuthProvider.credentialFromResult(result);
//       const googleIdToken = credential?.idToken;

//       if (!googleIdToken) {
//         throw new Error("No Google ID token received");
//       }

//       const backendResult = await dispatch(
//         googleIdTokenLoginThunk(googleIdToken),
//       );

//       if (googleIdTokenLoginThunk.fulfilled.match(backendResult)) {
//         const token = backendResult.payload.access_token;

//         if (token) {
//           // Create session for all users
//           await dispatch(
//             sessionThunk({
//               idToken: token,
//               rememberMe: true,
//             }),
//           );

//           // ✅ Check if user has completed onboarding (you'll need backend to return this)
//           // For now, check if critical user fields exist
//           const user = backendResult.payload.user;
//           if (user.full_name && user.email_id) {
//             // Assume existing user with completed profile
//             dispatch(markOnboardingComplete());
//           }
//           // New users will have hasCompletedOnboarding = false
//         }
//       }

//       return backendResult;
//     } catch (error) {
//       throw error;
//     }
//   };

//   //  LinkedIn OAuth (opens new window)
//   const loginWithLinkedIn = async () => {
//     try {
//       const clientId = process.env.NEXT_PUBLIC_LINKEDIN_CLIENT_ID;
//       // ✅ Use actual origin instead of hardcoded localhost
//       const redirectUri = `${window.location.origin}/auth/linkedin/callback`;
//       const state = Math.random().toString(36).substring(7);

//       // Store state for verification
//       sessionStorage.setItem("linkedin_oauth_state", state);

//       const authUrl =
//         `https://www.linkedin.com/oauth/v2/authorization?` +
//         `response_type=code&` +
//         `client_id=${clientId}&` +
//         `redirect_uri=${encodeURIComponent(redirectUri)}&` +
//         `state=${state}&` +
//         `scope=${encodeURIComponent("openid profile email")}`;

//       // Redirect to LinkedIn
//       window.location.href = authUrl;
//     } catch (error) {
//       throw error;
//     }
//   };

//   const logout = async () => {
//     await dispatch(logoutThunk());
//   };

//   const requestPasswordReset = async (email: string) => {
//     return await dispatch(requestPasswordResetThunk(email));
//   };

//   const confirmPasswordReset = async (oobCode: string, newPassword: string) => {
//     return await dispatch(confirmPasswordResetThunk({ oobCode, newPassword }));
//   };

//   return {
//     user,
//     isAuthenticated,
//     isLoading,
//     error,
//     signup,
//     login,
//     loginWithGoogle,
//     loginWithLinkedIn,
//     requestPasswordReset,
//     confirmPasswordReset,
//     logout,
//     clearError: () => dispatch(clearError()),
//   };
// }

// import {
//   GoogleAuthProvider,
//   signInWithPopup,
//   UserCredential,
// } from "firebase/auth";
// import { useAppSelector, useAppDispatch } from "../redux/hooks";
// import {
//   signup as signupThunk,
//   login as loginThunk,
//   requestPasswordReset as requestPasswordResetThunk,
//   confirmPasswordReset as confirmPasswordResetThunk,
//   loginWithIdToken as idTokenLoginThunk,
//   loginWithGoogleIdToken as googleIdTokenLoginThunk,
//   loginWithLinkedIn as linkedInLoginThunk,
//   createSession as sessionThunk,
//   logout as logoutThunk,
//   clearError,
//   markOnboardingComplete,
//   clearPendingToken,
// } from "../redux/slices/authSlice";
// import type { SignupDTO, LoginDTO } from "@app/types/auth";
// import { auth } from "@app/lib/firebase";

// export function useAuth() {
//   const dispatch = useAppDispatch();

//   const { user, isAuthenticated, isLoading, error, pendingToken, hasCompletedOnboarding } = useAppSelector(
//     (state) => state.auth,
//   );

//   // ✅ Signup - NO session creation (user needs to complete onboarding first)
//   const signup = async (payload: SignupDTO) => {
//     const result = await dispatch(signupThunk(payload));
//     // Token is stored in pendingToken, session will be created later
//     return result;
//   };

//   // ✅ Login - Create session only if user has completed onboarding
//   const login = async (payload: LoginDTO) => {
//     const result = await dispatch(loginThunk(payload));

//     if (loginThunk.fulfilled.match(result)) {
//       const token = result.payload.access_token;
//       const user = result.payload.user;

//       // Only create session immediately if user has completed onboarding
//       if (token && user.full_name) {
//         await dispatch(
//           sessionThunk({
//             idToken: token,
//             rememberMe: true,
//           }),
//         );
//       }
//       // Otherwise, token stays in pendingToken for later
//     }
//     return result;
//   };

//   // ✅ Google Login - NO automatic session creation
//   const loginWithGoogle = async () => {
//     try {
//       const result: UserCredential = await signInWithPopup(
//         auth,
//         new GoogleAuthProvider(),
//       );

//       const credential = GoogleAuthProvider.credentialFromResult(result);
//       const googleIdToken = credential?.idToken;

//       if (!googleIdToken) {
//         throw new Error("No Google ID token received");
//       }

//       const backendResult = await dispatch(
//         googleIdTokenLoginThunk(googleIdToken),
//       );

//       if (googleIdTokenLoginThunk.fulfilled.match(backendResult)) {
//         const user = backendResult.payload.user;
//         const token = backendResult.payload.access_token;

//         // Check if existing user with completed profile
//         if (user.full_name && user.email_id) {
//           // Existing user - create session immediately
//           if (token) {
//             await dispatch(
//               sessionThunk({
//                 idToken: token,
//                 rememberMe: true,
//               }),
//             );
//           }
//           dispatch(markOnboardingComplete());
//         }
//         // New users: token stays in pendingToken, session created after onboarding
//       }

//       return backendResult;
//     } catch (error) {
//       throw error;
//     }
//   };

//   // ✅ LinkedIn OAuth - Redirects to LinkedIn (no changes needed here)
//   const loginWithLinkedIn = async () => {
//     try {
//       const clientId = process.env.NEXT_PUBLIC_LINKEDIN_CLIENT_ID;
//       const redirectUri = `${window.location.origin}/auth/linkedin/callback`;
//       const state = crypto.randomUUID(); // ← More secure than Math.random()

//       // Store state for verification
//       sessionStorage.setItem("linkedin_oauth_state", state);

//       const authUrl =
//         `https://www.linkedin.com/oauth/v2/authorization?` +
//         `response_type=code&` +
//         `client_id=${clientId}&` +
//         `redirect_uri=${encodeURIComponent(redirectUri)}&` +
//         `state=${state}&` +
//         `scope=${encodeURIComponent("openid profile email")}`;

//       // Redirect to LinkedIn
//       window.location.href = authUrl;
//     } catch (error) {
//       throw error;
//     }
//   };

//   // ✅ NEW: Create session manually (called from "Start Your Journey")
//   const createSessionFromPendingToken = async (rememberMe: boolean = true) => {
//     const currentPendingToken = pendingToken;
//     if (!currentPendingToken) {
//       throw new Error("No pending token available");
//     }

//     const result = await dispatch(
//       sessionThunk({
//         idToken: currentPendingToken,
//         rememberMe,
//       }),
//     );

//     return result;
//   };

//   const logout = async () => {
//     await dispatch(logoutThunk());
//   };

//   const requestPasswordReset = async (email: string) => {
//     return await dispatch(requestPasswordResetThunk(email));
//   };

//   const confirmPasswordReset = async (oobCode: string, newPassword: string) => {
//     return await dispatch(confirmPasswordResetThunk({ oobCode, newPassword }));
//   };

//   return {
//     user,
//     isAuthenticated,
//     isLoading,
//     error,
//     pendingToken, // ← Expose for components that need to check
//     hasCompletedOnboarding,
//     signup,
//     login,
//     loginWithGoogle,
//     loginWithLinkedIn,
//     createSessionFromPendingToken, // ← NEW: For "Start Your Journey"
//     requestPasswordReset,
//     confirmPasswordReset,
//     logout,
//     clearError: () => dispatch(clearError()),
//     markOnboardingComplete: () => dispatch(markOnboardingComplete()),
//   };
// }

import {
  GoogleAuthProvider,
  signInWithPopup,
  UserCredential,
} from "firebase/auth";
import { useAppSelector, useAppDispatch } from "../redux/hooks";
import {
  signup as signupThunk,
  login as loginThunk,
  requestPasswordReset as requestPasswordResetThunk,
  confirmPasswordReset as confirmPasswordResetThunk,
  loginWithIdToken as idTokenLoginThunk,
  loginWithGoogleIdToken as googleIdTokenLoginThunk,
  loginWithLinkedIn as linkedInLoginThunk,
  createSession as sessionThunk,
  logout as logoutThunk,
  clearError,
  markOnboardingComplete,
} from "../redux/slices/authSlice";
import {
  signInWithGooglePopup,
  getAuthInstance,
  firebaseSignOut,
} from "@app/lib/firebase";
import type { SignupDTO, LoginDTO } from "@app/types/auth";
import { buildLinkedInOAuthState } from "@app/lib/linkedinOAuth";
import { store } from "../redux/store";

// Check if we're in waitlist mode (no Firebase needed)
const isWaitlistMode = process.env.NEXT_PUBLIC_APP_MODE === "production";

export function useAuth() {
  const dispatch = useAppDispatch();

  const { user, isAuthenticated, isLoading, error, pendingToken } =
    useAppSelector((state) => state.auth);

  // 🔥 REMOVED: Auto session creation from signup
  const signup = async (payload: SignupDTO) => {
    const result = await dispatch(signupThunk(payload));
    return result;
  };

  // 🔥 REMOVED: Auto session creation from login
  const login = async (payload: LoginDTO) => {
    const result = await dispatch(loginThunk(payload));
    return result;
  };

  const loginWithGoogle = async (options?: {
    loginOnly?: boolean;
    forSignup?: boolean;
  }) => {
    // Skip Firebase in waitlist mode
    if (isWaitlistMode) {
      throw new Error("Google login is not available in waitlist mode");
    }

    try {
      const result = await signInWithGooglePopup();

      const credential = GoogleAuthProvider.credentialFromResult(result);
      const googleIdToken = credential?.idToken;

      if (!googleIdToken) {
        throw new Error("No Google ID token received");
      }

      const loginOnly = options?.loginOnly === true;
      const forSignup = options?.forSignup === true;
      const backendResult = await dispatch(
        googleIdTokenLoginThunk(
          loginOnly || forSignup
            ? { idToken: googleIdToken, loginOnly, forSignup }
            : googleIdToken,
        ),
      );

      if (googleIdTokenLoginThunk.rejected.match(backendResult)) {
        const msg = String(backendResult.payload ?? "");
        const emailNotVerified =
          /email_not_verified/i.test(msg) || /\bnot verified\b/i.test(msg);
        if (loginOnly && emailNotVerified) {
          const em = getAuthInstance()?.currentUser?.email?.trim();
          if (em && typeof sessionStorage !== "undefined") {
            sessionStorage.setItem("signup_verify_email", em);
          }
          try {
            await firebaseSignOut();
          } catch {
            /* ignore */
          }
        }
        if (loginOnly && /no account found|please sign up|\b404\b/i.test(msg)) {
          try {
            await firebaseSignOut();
          } catch {
            /* ignore */
          }
        }
        if (forSignup && /^409::/.test(msg)) {
          try {
            await firebaseSignOut();
          } catch {
            /* ignore */
          }
        }
      }

      return backendResult;
    } catch (error: unknown) {
      // User closed the popup without signing in - treat as cancellation, not an error
      const code =
        error && typeof error === "object" && "code" in error
          ? (error as { code: string }).code
          : "";
      if (
        code === "auth/popup-closed-by-user" ||
        code === "auth/cancelled-popup-request"
      ) {
        return { type: "cancelled" } as const;
      }
      throw error;
    }
  };

  // LinkedIn OAuth (opens new window)
  const loginWithLinkedIn = async () => {
    try {
      const clientId = process.env.NEXT_PUBLIC_LINKEDIN_CLIENT_ID;
      const redirectUri = `${window.location.origin}/auth/linkedin/callback`;
      const state = buildLinkedInOAuthState("login", "page");

      // Store state for verification
      sessionStorage.setItem("linkedin_oauth_state", state);

      const authUrl =
        `https://www.linkedin.com/oauth/v2/authorization?` +
        `response_type=code&` +
        `client_id=${clientId}&` +
        `redirect_uri=${encodeURIComponent(redirectUri)}&` +
        `state=${encodeURIComponent(state)}&` +
        `scope=${encodeURIComponent("openid profile email")}`;

      // Redirect to LinkedIn
      window.location.href = authUrl;
    } catch (error) {
      throw error;
    }
  };

  // 🔥 NEW: Expose method to create session (called from onboarding)
  const createSession = async (rememberMe: boolean = true) => {
    // 🔥 FIX: Get fresh state from store instead of stale hook closure
    const currentState = store.getState().auth;

    if (!currentState.pendingToken) {
      console.error("🔴 No pending token. Current auth state:", currentState);
      throw new Error("No pending token available");
    }

    console.log(
      "✅ Creating session with token:",
      currentState.pendingToken.substring(0, 20) + "...",
    );

    return await dispatch(
      sessionThunk({
        idToken: currentState.pendingToken,
        rememberMe,
      }),
    );
  };

  const logout = async () => {
    await dispatch(logoutThunk());
  };

  const requestPasswordReset = async (email: string) => {
    return await dispatch(requestPasswordResetThunk(email));
  };

  const confirmPasswordReset = async (oobCode: string, newPassword: string) => {
    return await dispatch(confirmPasswordResetThunk({ oobCode, newPassword }));
  };

  return {
    user,
    isAuthenticated,
    isLoading,
    error,
    pendingToken, // 🔥 NEW: Expose pending token
    signup,
    login,
    loginWithGoogle,
    loginWithLinkedIn,
    createSession, // 🔥 NEW: Expose session creation
    requestPasswordReset,
    confirmPasswordReset,
    logout,
    clearError: () => dispatch(clearError()),
    markOnboardingComplete: () => dispatch(markOnboardingComplete()),
  };
}
