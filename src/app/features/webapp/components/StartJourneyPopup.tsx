"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import ConfettiComponent from "./Confetti";
import { Logo } from "@components/ui/Logo";

// SVG Icons
function CareerPathwaysIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg width="32" height="24" viewBox="0 0 32 24" fill="none" {...props}>
      <circle cx="29" cy="3" r="2.25" stroke="currentColor" strokeWidth="1.5" />
      <circle
        cx="29"
        cy="15"
        r="2.25"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle
        cx="3"
        cy="9"
        r="2.25"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M24.5 17C16.844 18.914 14.683 19.454 7.5 21.25"
        stroke="currentColor"
        strokeWidth="0.5"
        strokeLinecap="round"
      />
      <path
        d="M3 18.75A2.25 2.25 0 1 0 3 23.25A2.25 2.25 0 0 0 3 18.75Z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M24.6108 2.79321L7.20886 6.86602"
        stroke="currentColor"
        strokeWidth="0.5"
        strokeLinecap="round"
      />
      <path
        d="M24.5 13L12.6713 10.2168C11.3863 9.91443 11.3863 8.08557 12.6713 7.78323L24.5 5"
        stroke="currentColor"
        strokeWidth="0.5"
        strokeLinecap="round"
      />
      <path
        d="M7.5 11L18.9889 13.7852C20.2629 14.094 20.2629 15.906 18.9889 16.2148L7.5 19"
        stroke="currentColor"
        strokeWidth="0.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function JobMatchesIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg width="33" height="25" viewBox="0 0 33 25" fill="none" {...props}>
      <circle
        cx="21.75"
        cy="10.5"
        r="9.5"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M13.9326 3.49121C18.1757 4.83924 21.25 8.81051 21.25 13.5C21.25 16.1937 20.234 18.6491 18.5664 20.5078C14.3239 19.1594 11.25 15.1891 11.25 10.5C11.25 7.80625 12.265 5.34997 13.9326 3.49121Z"
        fill="currentColor"
      />
      <path
        d="M11.7148 3.0459C11.397 3.01694 11.0753 3 10.75 3C4.95101 3 0.25 7.70101 0.25 13.5C0.25 19.299 4.95101 24 10.75 24C13.0414 24 15.1595 23.2633 16.8857 22.0176M10.5205 5.00488C5.9322 5.12653 2.25 8.88234 2.25 13.5C2.25 18.1944 6.05558 22 10.75 22C12.2449 22 13.6487 21.6122 14.8691 20.9346"
        stroke="currentColor"
        strokeWidth="0.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function UpdatesIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg width="33" height="25" viewBox="0 0 33 25" fill="none" {...props}>
      <path
        d="M14.25 23H20.7742C25.7125 23 28.181 23 29.7155 21.6991C31.25 20.3981 31.25 18.0713 31.25 13.8831C31.25 9.69601 31.25 7.60189 29.7155 6.30094C28.181 5 25.7125 5 20.7742 5H15.5357C10.5974 5 8.12756 5 6.59305 6.30094C5.82579 6.95199 5.44147 7.80133 5.25 9.01172"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M11.3905 5.46516C12.0837 3.30957 12.4295 2.23177 13.2542 1.61588C14.0804 1 15.1754 1 17.3695 1H17.7378C19.9291 1 21.0255 1 21.8502 1.61588C22.6764 2.23177 23.0222 3.30957 23.7153 5.46516"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M4.60557 24L1.06033 24C0.758753 24 0.611314 23.6398 0.82577 23.4329L2.01869 22.2455C1.39088 21.6206 0.909224 20.8655 0.608045 20.0342C0.306867 19.2028 0.19357 18.3155 0.276225 17.4356C0.530891 14.6403 2.7894 12.3388 5.59743 12.0319C7.17193 11.8697 8.74739 12.3301 9.98393 13.3138C11.2205 14.2975 12.019 15.7257 12.2072 17.2902C12.3954 18.8547 11.9582 20.4301 10.99 21.6766C10.0218 22.9232 8.60006 23.7409 7.03161 23.9533C6.62951 24 6.28101 23.6865 6.28101 23.2862C6.28101 22.9526 6.52898 22.6724 6.85737 22.6324C9.19628 22.3455 11.0058 20.3375 10.9723 17.9292C10.9387 15.4542 8.84109 13.3662 6.34803 13.3261C3.73435 13.2861 1.58977 15.4009 1.58977 17.9959C1.58977 19.2835 2.11921 20.4509 2.96364 21.2982L4.36431 19.9039C4.57876 19.6904 4.94066 19.8372 4.94066 20.1374L4.94066 23.6664C4.94066 23.8532 4.79322 24 4.60557 24Z"
        stroke="currentColor"
        strokeWidth="0.5"
      />
    </svg>
  );
}

interface StartJourneyPopupProps {
  userName?: string;
  onClose: () => void;
  onStartJourney: () => void;
}

export default function StartJourneyPopup({
  userName = "Julia",
  onClose,
  onStartJourney,
}: StartJourneyPopupProps) {
  const [showConfetti, setShowConfetti] = useState(true);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const updateViewport = () => {
      setIsDesktop(window.innerWidth >= 1920); // desktop breakpoint (design tokens)
    };
    updateViewport();
    window.addEventListener("resize", updateViewport);
    return () => window.removeEventListener("resize", updateViewport);
  }, []);

  return (
    <div className="h-full flex flex-col relative">
      {/* Blue Top Section */}
      <div
        className={`relative bg-navy-700 flex flex-col items-center justify-center text-center overflow-hidden ${
          isDesktop ? "h-[264px]" : "h-[197px]"
        }`}
      >
        {/* Confetti */}
        {showConfetti && (
          <ConfettiComponent
            isActive={showConfetti}
            onComplete={() => setShowConfetti(false)}
            width={isDesktop ? 720 : 480}
            height={isDesktop ? 264 : 197}
          />
        )}

        {/* Topography Mask Background */}
        <div className="absolute inset-0">
          <img
            // src="/Topography Mask.svg"
            src="/Topography.svg"
            alt=""
            className="w-full h-full object-cover opacity-90"
          />
        </div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/20 transition-colors"
          aria-label="Close"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M12 4L4 12M4 4l8 8"
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        {/* Logo */}
        <div className="relative z-10 mb-3">
          <Logo variant="dark" size={isDesktop ? 64 : 56} />
        </div>

        {/* Welcome Message */}
        <div className="relative z-10 px-4">
          <h2
            className={`font-bold text-white ${
              isDesktop ? "text-2xl" : "text-xl"
            }`}
            style={{
              fontFamily: "Lexend, sans-serif",
            }}
          >
            👋 Welcome aboard, {userName}!
          </h2>
        </div>
      </div>

      {/* Description Text - Desktop: 80.5px from edges, 64px from blue (264px + 64px = 328px from top) | Laptop: 43px from sides, 233px from top */}
      <div
        className="absolute text-center"
        style={{
          left: isDesktop ? "80.5px" : "43px",
          right: isDesktop ? "80.5px" : "43px",
          top: isDesktop ? "328px" : "233px",
          zIndex: 10,
        }}
      >
        <p
          className={`text-text-primary leading-relaxed ${
            isDesktop ? "text-sm" : "text-xs"
          }`}
          style={{
            fontFamily: "Be Vietnam Pro, sans-serif",
          }}
        >
          We&apos;re here to guide you through everything you need to feel
          confident, prepared, and excited for what&apos;s ahead.
          <br />
          Here&apos;s what you can look forward to:
        </p>
      </div>

      {/* Feature List - Desktop: 205.5px from bottom | Laptop: Last item 117.5px from bottom */}
      <div
        className="absolute left-1/2 -translate-x-1/2"
        style={{
          bottom: isDesktop ? "205.5px" : "117.5px",
          zIndex: 10,
        }}
      >
        <div className={`flex flex-col ${isDesktop ? "gap-4" : "gap-3"}`}>
          <div
            className={`flex items-center ${isDesktop ? "gap-3" : "gap-2.5"}`}
          >
            <CareerPathwaysIcon
              className={`text-text-primary flex-shrink-0 ${
                isDesktop ? "w-6 h-6" : "w-5 h-5"
              }`}
            />
            <span
              className={`font-medium text-text-primary ${
                isDesktop ? "text-sm" : "text-xs"
              }`}
              style={{
                fontFamily: "Be Vietnam Pro, sans-serif",
              }}
            >
              Building personalized career path
            </span>
          </div>
          <div
            className={`flex items-center ${isDesktop ? "gap-3" : "gap-2.5"}`}
          >
            <JobMatchesIcon
              className={`text-text-primary flex-shrink-0 ${
                isDesktop ? "w-6 h-6" : "w-5 h-5"
              }`}
            />
            <span
              className={`font-medium text-text-primary ${
                isDesktop ? "text-sm" : "text-xs"
              }`}
              style={{
                fontFamily: "Be Vietnam Pro, sans-serif",
              }}
            >
              Applying to the best-matching roles
            </span>
          </div>
          <div
            className={`flex items-center ${isDesktop ? "gap-3" : "gap-2.5"}`}
          >
            <UpdatesIcon
              className={`text-text-primary flex-shrink-0 ${
                isDesktop ? "w-6 h-6" : "w-5 h-5"
              }`}
            />
            <span
              className={`font-medium text-text-primary ${
                isDesktop ? "text-sm" : "text-xs"
              }`}
              style={{
                fontFamily: "Be Vietnam Pro, sans-serif",
              }}
            >
              Tracking your application progress
            </span>
          </div>
        </div>
      </div>

      {/* CTA Button - Desktop: 400x64, 48px from bottom | Laptop: 280x44, 48px from bottom */}
      <div
        className="absolute left-1/2 -translate-x-1/2"
        style={{
          bottom: "48px",
          zIndex: 10,
        }}
      >
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onStartJourney}
          className="rounded-lg font-semibold transition-all flex items-center justify-center gap-2"
          style={{
            width: isDesktop ? "400px" : "280px",
            height: isDesktop ? "64px" : "44px",
            backgroundColor: "var(--color-background-brand)",
            color: "var(--color-text-primary)",
            fontFamily: "Be Vietnam Pro, sans-serif",
            fontSize: isDesktop ? "14px" : "12px",
          }}
        >
          Start Your Journey 🚀
        </motion.button>
      </div>

      {/* White Bottom Section - Background only */}
      <div className="relative bg-white flex-1" />
    </div>
  );
}
