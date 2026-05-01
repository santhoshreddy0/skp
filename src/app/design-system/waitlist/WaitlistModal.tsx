"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { useForm } from "../../../hooks/useForm";
import {
  FormField,
  FormError,
  FormGlobalError,
  Input,
} from "@components/ui/FormField";
import { PRESETS, required, minLength } from "@lib/validation";
import type { FormSchema } from "@lib/validation";

// Type declaration for lottie-web library loaded via CDN
declare global {
  interface Window {
    lottie: {
      loadAnimation: (options: {
        container: HTMLElement;
        renderer: string;
        loop: boolean;
        autoplay: boolean;
        animationData: unknown;
      }) => {
        destroy: () => void;
      };
    };
  }
}

interface WaitlistModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: {
    fullName: string;
    email: string;
    currentRole: string;
    dreamRole: string;
  }) => void | Promise<void>;
  submitError?: string | null;
  submitSuccess?: boolean;
}

const WAITLIST_SCHEMA: FormSchema<{
  firstName: string;
  lastName: string;
  email: string;
  currentRole: string;
  dreamRole: string;
}> = {
  firstName: [required, minLength(2)],
  lastName: [required, minLength(2)],
  email: [...PRESETS.email],
  currentRole: [required],
  dreamRole: [required],
};

export function WaitlistModal({
  isOpen,
  onClose,
  onSubmit,
  submitError,
  submitSuccess,
}: WaitlistModalProps) {
  const [logoLoadFailed, setLogoLoadFailed] = React.useState(false);
  const animationContainerRef = React.useRef<HTMLDivElement>(null);
  const lottieInstanceRef = React.useRef<{ destroy: () => void } | null>(null);
  const cancelledRef = React.useRef(false);

  const {
    values,
    errors,
    touched,
    isSubmitting,
    formError,
    handleChange,
    handleBlur,
    handleSubmit,
    reset,
    setFormError,
  } = useForm({
    initialValues: {
      firstName: "",
      lastName: "",
      email: "",
      currentRole: "",
      dreamRole: "",
    },
    schema: WAITLIST_SCHEMA,
    onSubmit: async (v) => {
      await onSubmit({
        fullName:
          `${String(v.firstName).trim()} ${String(v.lastName).trim()}`.trim(),
        email: String(v.email).trim(),
        currentRole: String(v.currentRole).trim(),
        dreamRole: String(v.dreamRole).trim(),
      });
    },
  });

  // Load Lottie library and initialize animation
  React.useEffect(() => {
    if (!isOpen) return;

    cancelledRef.current = false;
    setLogoLoadFailed(false);

    // Load lottie-web script if not already loaded
    const loadLottieScript = (): Promise<void> => {
      return new Promise((resolve, reject) => {
        // Check if script is already loaded
        if (window.lottie) {
          resolve();
          return;
        }

        const script = document.createElement("script");
        script.src =
          "https://cdnjs.cloudflare.com/ajax/libs/lottie-web/5.12.2/lottie.min.js";
        script.async = true;
        script.onload = () => resolve();
        script.onerror = () =>
          reject(new Error("Failed to load Lottie library"));
        document.head.appendChild(script);
      });
    };

    // Initialize animation
    const initAnimation = async () => {
      try {
        await loadLottieScript();
        if (cancelledRef.current || !animationContainerRef.current) return;

        // Clear any existing animation
        if (lottieInstanceRef.current) {
          lottieInstanceRef.current.destroy();
          lottieInstanceRef.current = null;
        }

        const res = await fetch("/logo-animation.json");
        if (cancelledRef.current || !animationContainerRef.current) return;

        const animationData = await res.json();
        if (
          cancelledRef.current ||
          !animationContainerRef.current ||
          !window.lottie
        )
          return;

        lottieInstanceRef.current = window.lottie.loadAnimation({
          container: animationContainerRef.current,
          renderer: "svg",
          loop: true,
          autoplay: true,
          animationData: animationData,
        });
      } catch (error) {
        console.error("Failed to load Lottie animation:", error);
        if (!cancelledRef.current) setLogoLoadFailed(true);
      }
    };

    initAnimation();

    // Cleanup on unmount or when modal closes
    return () => {
      cancelledRef.current = true;
      if (lottieInstanceRef.current) {
        lottieInstanceRef.current.destroy();
        lottieInstanceRef.current = null;
      }
    };
  }, [isOpen]);

  // Add custom breakpoint styles for 1440px
  React.useEffect(() => {
    const style = document.createElement("style");
    style.textContent = `
      /* Custom breakpoint: Aligned with team standards */
      /* Mobile: < 768px */
      .waitlist-modal-container {
        max-width: 448px; /* max-w-md */
      }
      .waitlist-input-field {
        gap: 4px; /* label to input on mobile */
      }
      /* Tablet: 768px - 1439px */
      @media (min-width: 768px) {
        .waitlist-modal-container {
          max-width: 960px;
        }
      }
      /* Laptop: 1440px - 1919px (1440 x 900) */
      @media (min-width: 1440px) {
        .waitlist-modal-container {
          max-width: 960px;
        }
      }
      /* Desktop: 1920px+ (1920 x 1080) */
      @media (min-width: 1920px) {
        .waitlist-modal-container {
          max-width: 1280px;
        }
      }
      /* Header text sizes - Laptop (1440px) */
      @media (min-width: 1440px) {
        .waitlist-header {
          font-size: 36px; /* 36pt for Laptop */
        }
      }
      /* Header text sizes - Desktop (1920px) */
      @media (min-width: 1920px) {
        .waitlist-header {
          font-size: 48px; /* 48pt for Desktop */
        }
      }
      /* Subheader text sizes and max-width - Laptop (1440px) */
      @media (min-width: 1440px) {
        .waitlist-subheader {
          max-width: 800px;
          font-size: 14px; /* 14pt for Laptop */
        }
      }
      /* Subheader text sizes and max-width - Desktop (1920px) */
      @media (min-width: 1920px) {
        .waitlist-subheader {
          max-width: 920px;
          font-size: 16px; /* 16pt for Desktop */
        }
      }
      /* Input field label-to-input gap - Laptop (1440px) */
      @media (min-width: 1440px) {
        .waitlist-input-field {
          gap: 0.5rem; /* gap-2 = 8px for Laptop */
        }
      }
      /* Input field label-to-input gap - Desktop (1920px) */
      @media (min-width: 1920px) {
        .waitlist-input-field {
          gap: 1rem; /* gap-4 = 16px for Desktop */
        }
      }
    `;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  // Handle ESC key press
  React.useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isOpen, onClose]);

  // Lock background scroll when modal is open (desktop and mobile)
  React.useEffect(() => {
    if (!isOpen) return;

    const prevBodyOverflow = document.body.style.overflow;
    const prevDocOverflowY = document.documentElement.style.overflowY;

    document.body.style.overflow = "hidden";
    document.documentElement.style.overflowY = "hidden";

    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflowY = prevDocOverflowY;
    };
  }, [isOpen]);

  React.useEffect(() => {
    if (!isOpen) reset();
  }, [isOpen, reset]);

  // Show submitError from parent as form-level error
  React.useEffect(() => {
    if (submitError) setFormError(submitError);
    else setFormError(null);
  }, [submitError, setFormError]);

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  if (!isOpen) return null;

  const modalContent = (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center p-2 laptop:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Join the waitlist for Pivotor"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50"
        onClick={handleBackdropClick}
        aria-hidden="true"
      />

      {/* Modal Container */}
      <div
        className="waitlist-modal-container relative z-10 bg-white rounded-2xl w-full desktop:max-w-[960px] desktop:max-w-[1280px] p-2 laptop:p-9 flex flex-col items-center justify-center max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 laptop:top-9 laptop:right-9 w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
          aria-label="Close modal"
        >
          <svg
            className="w-5 h-5 text-gray-600"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>

        {/* Content Container */}
        <div className="flex flex-col items-center gap-4 laptop:gap-12 w-full px-3 laptop:px-8 desktop:px-12 py-6 laptop:py-0">
          {/* Logo Animation and Header/Subheader Container */}
          <div className="flex flex-col items-center gap-2 w-full">
            {/* Logo Animation Container */}
            <div
              ref={animationContainerRef}
              className="w-12 h-12 laptop:w-32 laptop:h-32 desktop:w-36 desktop:h-36 relative flex items-center justify-center"
            >
              {logoLoadFailed && (
                <span
                  className="text-2xl laptop:text-5xl desktop:text-6xl font-semibold font-[family-name:var(--font-lexend)] bg-gradient-to-r from-[#001a32] to-[#46e9d9] bg-clip-text text-transparent"
                  aria-hidden
                >
                  Pivotor
                </span>
              )}
            </div>

            {/* Heading and Body Text */}
            <div className="w-full flex flex-col items-center gap-1 text-center">
              {/* Heading */}
              <h2 className="waitlist-header text-[16pt] laptop:text-4xl font-semibold font-[family-name:var(--font-lexend)] bg-gradient-to-r from-[#001a32] to-[#46e9d9] bg-clip-text text-transparent leading-[1.2] laptop:leading-normal">
                Join the waitlist for Pivotor
              </h2>

              {/* Subheader */}
              <div className="waitlist-subheader text-xs laptop:text-sm text-neutral-500 font-[family-name:var(--font-be-vietnam-pro)] leading-[1.4]">
                <p className="mb-0 leading-[1.4]">
                  <span>
                    We&apos;re currently at full capacity, we&apos;re welcoming
                    new users{" "}
                  </span>
                  <span className="font-bold italic text-slate-900">
                    every week
                  </span>
                  <span>, and the waitlist is </span>
                  <span className="font-bold italic text-slate-900">
                    growing fast
                  </span>
                  <span>.</span>
                  <span className="block laptop:hidden">
                    {" "}
                    Join the waitlist by dropping your name and email.
                  </span>
                  <span className="hidden laptop:block">
                    <br />
                    <span>
                      If you&apos;d like, join the waitlist by dropping your
                      name and email so we can reach out as soon as a spot opens
                      up.
                    </span>
                  </span>
                </p>
              </div>
            </div>
          </div>

          {/* Form */}
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-6 w-full laptop:max-w-[576px] items-center"
          >
            <div className="flex flex-col gap-2 laptop:gap-3 w-full items-start">
              <div className="flex flex-wrap gap-3 w-full items-start">
                <FormField
                  label="First Name"
                  name="firstName"
                  error={errors.firstName}
                  touched={touched.firstName}
                  required
                  className="waitlist-input-field w-full laptop:w-[calc(50%-6px)] items-start"
                >
                  <Input
                    id="firstName"
                    type="text"
                    name="firstName"
                    value={values.firstName ?? ""}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="Enter your first name"
                    hasError={!!(touched.firstName && errors.firstName)}
                    className="text-sm desktop:text-sm desktop:text-base text-neutral-500 h-11 border-stone-300 focus:ring-[#001A32]"
                  />
                </FormField>
                <FormField
                  label="Last Name"
                  name="lastName"
                  error={errors.lastName}
                  touched={touched.lastName}
                  required
                  className="waitlist-input-field w-full laptop:w-[calc(50%-6px)] items-start"
                >
                  <Input
                    id="lastName"
                    type="text"
                    name="lastName"
                    value={values.lastName ?? ""}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="Enter your last name"
                    hasError={!!(touched.lastName && errors.lastName)}
                    className="text-sm desktop:text-sm desktop:text-base text-neutral-500 h-11 border-stone-300 focus:ring-[#001A32]"
                  />
                </FormField>
              </div>

              <FormField
                label="Email Address"
                name="email"
                error={errors.email}
                touched={touched.email}
                required
                className="waitlist-input-field w-full items-start"
              >
                <Input
                  id="email"
                  type="email"
                  name="email"
                  value={values.email ?? ""}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="Enter your email"
                  hasError={!!(touched.email && errors.email)}
                  className="text-sm desktop:text-sm desktop:text-base text-neutral-500 h-11 border-stone-300 focus:ring-[#001A32]"
                />
              </FormField>

              <div className="flex flex-wrap gap-3 w-full items-start">
                <FormField
                  label="Current Role"
                  name="currentRole"
                  error={errors.currentRole}
                  touched={touched.currentRole}
                  required
                  className="waitlist-input-field w-full laptop:w-[calc(50%-6px)] items-start"
                >
                  <Input
                    id="currentRole"
                    type="text"
                    name="currentRole"
                    value={values.currentRole ?? ""}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="Pediatric RN"
                    hasError={!!(touched.currentRole && errors.currentRole)}
                    className="text-sm desktop:text-sm desktop:text-base text-neutral-500 h-11 border-stone-300 focus:ring-[#001A32]"
                  />
                </FormField>
                <FormField
                  label="Dream Role"
                  name="dreamRole"
                  error={errors.dreamRole}
                  touched={touched.dreamRole}
                  required
                  className="waitlist-input-field w-full laptop:w-[calc(50%-6px)] items-start"
                >
                  <Input
                    id="dreamRole"
                    type="text"
                    name="dreamRole"
                    value={values.dreamRole ?? ""}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="NICU Unit Director"
                    hasError={!!(touched.dreamRole && errors.dreamRole)}
                    className="text-sm desktop:text-sm desktop:text-base text-neutral-500 h-11 border-stone-300 focus:ring-[#001A32]"
                  />
                </FormField>
              </div>
            </div>

            <FormGlobalError
              message={formError ?? submitError ?? null}
              className="w-full"
            />

            {/* Success Message */}
            {submitSuccess && (
              <div
                className="w-full bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-3 text-sm text-emerald-700 font-[family-name:var(--font-be-vietnam-pro)] flex items-center gap-2"
                role="status"
              >
                <svg
                  className="w-5 h-5 text-emerald-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
                <span>
                  You&apos;ve been added to the waitlist! We&apos;ll be in touch
                  soon.
                </span>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting || submitSuccess}
              className="w-full bg-[#46e9d9] hover:bg-[#3dd6c6] disabled:opacity-50 disabled:cursor-not-allowed rounded-xl h-12 flex items-center justify-center px-6 py-3 transition-colors"
            >
              <span className="text-base text-sky-950 font-medium font-[family-name:var(--font-lexend)]">
                {submitSuccess
                  ? "Added to waitlist!"
                  : isSubmitting
                    ? "Joining..."
                    : "Join the waitlist"}
              </span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );

  // Render via portal to body
  if (typeof window !== "undefined") {
    return createPortal(modalContent, document.body);
  }

  return null;
}
