"use client";

import { Toaster } from "react-hot-toast";
import { Provider } from "react-redux";
import { store } from "@app/lib/redux/store";
import { useEffect, useRef } from "react";
import { useAppDispatch, useAppSelector } from "@app/lib/redux/hooks";
import { fetchCurrentUser } from "@app/lib/redux/slices/authSlice";
import { usePathname } from "next/navigation";

// In waitlist-only mode, disable auth initialization
const isWaitlistOnly = process.env.NEXT_PUBLIC_APP_MODE === "production";

const AUTH_FETCH_MAX_ATTEMPTS = 3;
const AUTH_FETCH_RETRY_DELAY_MS = 800;

function AuthInitializer({ children }: { children: React.ReactNode }) {
  const dispatch = useAppDispatch();
  const pathname = usePathname();
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  const authFetchStartedRef = useRef(false);

  // Reset ref on logout so we re-fetch after next login
  useEffect(() => {
    if (!isAuthenticated) {
      authFetchStartedRef.current = false;
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isWaitlistOnly) {
      return;
    }

    const isOAuthCallback = pathname?.includes("/callback");

    if (isOAuthCallback) {
      return;
    }

    if (authFetchStartedRef.current) {
      return;
    }
    authFetchStartedRef.current = true;

    let attempt = 0;

    const tryFetch = (): Promise<unknown> => {
      attempt += 1;
      return dispatch(fetchCurrentUser()).then(
        () => {},
        (err) => {
          if (attempt < AUTH_FETCH_MAX_ATTEMPTS) {
            return new Promise((resolve) =>
              setTimeout(resolve, AUTH_FETCH_RETRY_DELAY_MS),
            ).then(tryFetch);
          }
          return Promise.reject(err);
        },
      );
    };

    tryFetch().catch(() => {});
  }, [dispatch, pathname]);

  return <>{children}</>;
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <AuthInitializer>{children}</AuthInitializer>
      <Toaster
        position="bottom-center"
        containerStyle={{ bottom: 96 }}
        toastOptions={{
          className: "text-sm",
        }}
      />
    </Provider>
  );
}
