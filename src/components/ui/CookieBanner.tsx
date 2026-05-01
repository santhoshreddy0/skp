"use client";

import React, { useState, useEffect } from "react";

interface CookieBannerProps {
  onAccept?: () => void;
  onReject?: () => void;
  onSettings?: () => void;
}

export default function CookieBanner({
  onAccept,
  onReject,
  onSettings,
}: CookieBannerProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Check if user has already made a cookie choice
    const cookieConsent = localStorage.getItem("cookieConsent");
    if (!cookieConsent) {
      setIsVisible(true);
    }
  }, []);

  // Injected breakpoint styles (same pattern as WaitlistModal)
  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = `
      /* Mobile: < 768px */
      .cookie-banner-inner {
        padding: 16px;
        flex-direction: column;
        align-items: stretch;
      }
      .cookie-banner-text {
        max-width: 100%;
      }
      /* Tablet: 768px - 1439px */
      @media (min-width: 768px) {
        .cookie-banner-inner {
          padding: 30px 40px;
          flex-direction: row;
          align-items: center;
          justify-content: space-between;
        }
        .cookie-banner-text {
          max-width: 795px;
        }
      }
      /* Laptop: 1440px - 1919px */
      @media (min-width: 1440px) {
        .cookie-banner-text {
          max-width: 795px;
        }
      }
      /* Desktop: 1920px+ */
      @media (min-width: 1920px) {
        .cookie-banner-text {
          max-width: 1275px;
        }
      }
    `;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  const handleAccept = () => {
    localStorage.setItem("cookieConsent", "accepted");
    setIsVisible(false);
    onAccept?.();
  };

  const handleReject = () => {
    localStorage.setItem("cookieConsent", "rejected");
    setIsVisible(false);
    onReject?.();
  };

  const handleSettings = () => {
    onSettings?.();
  };

  if (!isVisible) return null;

  return (
    <div
      className="fixed bottom-0 left-0 z-50 w-screen overflow-hidden"
      style={{ backgroundColor: "#001A32" }}
    >
      <div className="cookie-banner-inner w-full mx-auto flex">
        {/* Text Content - scrollable on mobile, max-width from injected styles on desktop */}
        <div
          className="cookie-banner-text text-white text-xs laptop:text-sm leading-[1.6] max-h-[40vh] overflow-y-auto laptop:max-h-none laptop:overflow-visible shrink-0"
          style={{ fontWeight: 400 }}
        >
          <p className="mb-3">
            By clicking &quot;Accept All Cookies,&quot; you consent to the use
            of first party and third party cookies and similar technologies on
            your device. These technologies are used to enable core site
            functionality, enhance site navigation, analyze site usage, measure
            site performance, and support relevant content and services.
          </p>
          <p className="mb-3">
            You also acknowledge and consent that your personal data may be
            processed and stored in the United States and other countries where
            Pivotor AI or its service providers operate. These jurisdictions may
            have data protection laws that differ from those in California.
          </p>
          <p>
            You may manage your cookie preferences at any time through Cookie
            Settings. For more information about how we use cookies and how we
            handle personal data, please review our{" "}
            <a
              href="/cookie-policy"
              className="underline hover:opacity-80"
              style={{ textDecorationColor: "white" }}
            >
              Cookie Policy
            </a>{" "}
            and{" "}
            <a
              href="/privacy-policy"
              className="underline hover:opacity-80"
              style={{ textDecorationColor: "white" }}
            >
              Privacy Policy
            </a>
            .
          </p>
        </div>

        {/* Mobile: Cookie Settings link centered, then Reject + Accept stacked vertically */}
        <div className="laptop:hidden flex flex-col gap-4 w-full flex-shrink-0 mt-4">
          <div className="flex justify-center w-full">
            <button
              onClick={handleSettings}
              className="text-white text-sm font-medium hover:opacity-80 transition-opacity underline py-2"
              style={{ textDecorationColor: "white" }}
              type="button"
            >
              Cookie Settings
            </button>
          </div>
          <div className="flex flex-col gap-3 w-full">
            <button
              onClick={handleReject}
              className="w-full min-h-[44px] rounded-full border border-white text-white text-sm font-medium hover:bg-white/10 transition-all duration-200 flex items-center justify-center"
              type="button"
            >
              Reject All
            </button>
            <button
              onClick={handleAccept}
              className="w-full min-h-[44px] rounded-full bg-white text-sm font-medium hover:bg-white/90 transition-all duration-200 flex items-center justify-center"
              style={{ color: "#001A32" }}
              type="button"
            >
              Accept All Cookies
            </button>
          </div>
        </div>

        {/* Desktop: Cookies Settings + Reject + Accept in one row */}
        <div
          className="hidden laptop:flex items-center flex-shrink-0 ml-[68px] 2k:ml-[68px]"
          style={{ gap: "32px" }}
        >
          <button
            onClick={handleSettings}
            className="text-white text-sm font-medium hover:opacity-80 transition-opacity whitespace-nowrap"
            style={{ width: "113px", height: "34px" }}
            type="button"
          >
            Cookies Settings
          </button>
          <button
            onClick={handleReject}
            className="rounded-full border border-white text-white text-sm font-medium hover:bg-white/10 transition-all duration-200 flex items-center justify-center"
            style={{ width: "160px", height: "44px" }}
            type="button"
          >
            Reject All
          </button>
          <button
            onClick={handleAccept}
            className="rounded-full bg-white text-sm font-medium hover:bg-white/90 transition-all duration-200 flex items-center justify-center"
            style={{ width: "160px", height: "44px", color: "#001A32" }}
            type="button"
          >
            Accept All Cookies
          </button>
        </div>
      </div>
    </div>
  );
}
