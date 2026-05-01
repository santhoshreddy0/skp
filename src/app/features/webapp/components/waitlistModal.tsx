"use client";

import * as React from "react";
import { WaitlistModal } from "../../../design-system/waitlist/WaitlistModal";
import { submitWaitlistSignup } from "../../../lib/api/waitlist";

type WaitlistOpenOpts = { source?: "career-map" | "prompt" | string };

type Ctx = {
  isOpen: boolean;
  open: (opts?: WaitlistOpenOpts) => void;
  close: () => void;
  lastSource?: string;
};

const WaitlistCtx = React.createContext<Ctx | null>(null);

export function WaitlistProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [lastSource, setLastSource] = React.useState<string | undefined>();

  const open = React.useCallback((opts?: WaitlistOpenOpts) => {
    setLastSource(opts?.source);
    setIsOpen(true);
  }, []);

  const close = React.useCallback(() => setIsOpen(false), []);

  const value = React.useMemo(
    () => ({ isOpen, open, close, lastSource }),
    [isOpen, open, close, lastSource],
  );

  return <WaitlistCtx.Provider value={value}>{children}</WaitlistCtx.Provider>;
}

export function useWaitlist() {
  const ctx = React.useContext(WaitlistCtx);
  if (!ctx) {
    throw new Error("useWaitlist must be used inside <WaitlistProvider>");
  }
  return ctx;
}

export function WaitlistRoot() {
  const { isOpen, close, lastSource } = useWaitlist();
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = React.useState(false);

  // Reset states when modal opens
  React.useEffect(() => {
    if (isOpen) {
      setSubmitError(null);
      setSubmitSuccess(false);
    }
  }, [isOpen]);

  const handleSubmit = React.useCallback(
    async (data: {
      fullName: string;
      email: string;
      currentRole: string;
      dreamRole: string;
    }) => {
      setSubmitError(null);

      // Parse fullName into first_name and last_name
      const nameParts = data.fullName.trim().split(/\s+/);
      const firstName = nameParts[0] || "";
      const lastName = nameParts.slice(1).join(" ") || "";

      try {
        await submitWaitlistSignup({
          first_name: firstName,
          last_name: lastName,
          email: data.email,
          current_role: data.currentRole,
          dream_role: data.dreamRole,
          source: lastSource || "career_path_page",
        });

        // Success - store in localStorage as backup and close modal
        localStorage.setItem(
          "waitlist_submission",
          JSON.stringify({
            ...data,
            submittedAt: new Date().toISOString(),
          }),
        );

        setSubmitSuccess(true);

        // Close modal after brief delay to show success
        setTimeout(() => {
          close();
        }, 1500);
      } catch (error) {
        console.error("[Waitlist] API error:", error);

        // Extract error message
        let errorMessage = "Failed to join waitlist. Please try again.";
        if (error instanceof Error) {
          // Check for axios error response
          const axiosError = error as {
            response?: { data?: { detail?: string } };
          };
          if (axiosError.response?.data?.detail) {
            errorMessage = axiosError.response.data.detail;
          }
        }

        setSubmitError(errorMessage);
        throw error; // Re-throw to keep modal open and show error state
      }
    },
    [close, lastSource],
  );

  return (
    <WaitlistModal
      isOpen={isOpen}
      onClose={close}
      onSubmit={handleSubmit}
      submitError={submitError}
      submitSuccess={submitSuccess}
    />
  );
}
