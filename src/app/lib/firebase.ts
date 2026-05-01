import { initializeApp, getApps } from "firebase/app";

import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  UserCredential,
  signOut,
} from "firebase/auth";

// Initialize Firebase only on client side and only when NOT in waitlist mode
// In waitlist mode (NEXT_PUBLIC_APP_MODE === "production"), Firebase is not needed
let app: ReturnType<typeof initializeApp> | null = null;
let authInstance: ReturnType<typeof getAuth> | null = null;

// Check if we're in waitlist mode - Firebase should not be used in this mode
const isWaitlistMode = process.env.NEXT_PUBLIC_APP_MODE === "production";

function getFirebaseConfig() {
  // Skip Firebase initialization in waitlist mode
  if (isWaitlistMode) {
    return null;
  }

  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  const authDomain = process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN;
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;

  // During build/SSR, env vars might not be set - return null to skip initialization
  if (!apiKey || !authDomain || !projectId) {
    return null;
  }

  return {
    apiKey,
    authDomain,
    projectId,
  };
}

function getApp() {
  // Only initialize on client side
  if (typeof window === "undefined") {
    return null;
  }

  const config = getFirebaseConfig();
  if (!config) {
    return null;
  }

  if (!app) {
    const existingApps = getApps();
    app =
      existingApps.length === 0
        ? initializeApp(config)
        : (existingApps[0] ?? null);
  }
  return app;
}

export function getAuthInstance() {
  // Skip Firebase in waitlist mode
  if (isWaitlistMode) {
    return null;
  }

  if (typeof window === "undefined") {
    return null;
  }

  const firebaseApp = getApp();
  if (!firebaseApp) {
    return null;
  }

  if (!authInstance) {
    authInstance = getAuth(firebaseApp);
  }
  return authInstance;
}

// Lazy getter for backward compatibility - only initializes when accessed, not at module load
let _authInstance: ReturnType<typeof getAuth> | null = null;

export const auth = new Proxy({} as ReturnType<typeof getAuth>, {
  get(_target, prop) {
    // Only initialize when actually accessed (not at module load time)
    if (!_authInstance) {
      _authInstance = getAuthInstance();
    }
    if (!_authInstance) {
      if (isWaitlistMode) {
        throw new Error(
          "Firebase Auth is not available in waitlist mode. Firebase is only used when NOT in waitlist mode.",
        );
      }
      throw new Error(
        "Firebase Auth is not available. This is likely because Firebase environment variables are not set or you're on the server side.",
      );
    }
    return _authInstance[prop as keyof ReturnType<typeof getAuth>];
  },
});

// Google provider (lazy initialization)
let googleProviderInstance: GoogleAuthProvider | null = null;

export function getGoogleProvider() {
  // Skip Firebase in waitlist mode
  if (isWaitlistMode) {
    return null;
  }

  if (typeof window === "undefined") {
    return null;
  }

  if (!googleProviderInstance) {
    googleProviderInstance = new GoogleAuthProvider();
    googleProviderInstance.addScope("email");
    googleProviderInstance.addScope("profile");
  }
  return googleProviderInstance;
}

// Export for backward compatibility
export const googleProvider = getGoogleProvider();

/**
 * Sign in with Google popup
 * Returns null if user cancels
 */
export const signInWithGooglePopup = async (): Promise<UserCredential> => {
  if (isWaitlistMode) {
    throw new Error(
      "Firebase Auth is not available in waitlist mode. Firebase is only used when NOT in waitlist mode.",
    );
  }

  const auth = getAuthInstance();
  if (!auth) {
    throw new Error(
      "Firebase Auth is not available. This function can only be called on the client side with valid Firebase environment variables.",
    );
  }

  const provider = new GoogleAuthProvider();
  provider.addScope("email");
  provider.addScope("profile");

  const result = await signInWithPopup(auth, provider);
  return result; // Return the full UserCredential object
};

/**
 * Sign out
 */
export async function firebaseSignOut() {
  if (isWaitlistMode) {
    throw new Error(
      "Firebase Auth is not available in waitlist mode. Firebase is only used when NOT in waitlist mode.",
    );
  }

  const auth = getAuthInstance();
  if (!auth) {
    throw new Error(
      "Firebase Auth is not available. This function can only be called on the client side with valid Firebase environment variables.",
    );
  }

  try {
    await signOut(auth);
    if (typeof window !== "undefined") {
      localStorage.removeItem("auth_token");
    }
  } catch (error) {
    throw error;
  }
}
