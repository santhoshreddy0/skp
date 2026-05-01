"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import ConfettiComponent from "../../features/webapp/components/Confetti";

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

export default function StartJourneyDesignSystemPage() {
  const [viewMode, setViewMode] = useState<"desktop" | "laptop">("desktop");
  const [userName] = useState("Julia");
  const [showConfetti, setShowConfetti] = useState(true);

  return (
    <div className="min-h-screen bg-background-primary">
      {/* Header */}
      <div className="border-b border-neutral-200 bg-white sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-display-2 text-text-primary mb-2">
                Start Your Journey Popup
              </h1>
              <p className="text-body-lg text-text-secondary">
                Welcome popup modal component for desktop and laptop viewports
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 bg-neutral-100 rounded-lg p-1">
                <button
                  onClick={() => {
                    setViewMode("desktop");
                    setShowConfetti(false);
                    setTimeout(() => setShowConfetti(true), 100);
                  }}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    viewMode === "desktop"
                      ? "bg-white text-text-primary shadow-sm"
                      : "text-text-secondary hover:text-text-primary"
                  }`}
                >
                  Desktop (≥1920px)
                </button>
                <button
                  onClick={() => {
                    setViewMode("laptop");
                    setShowConfetti(false);
                    setTimeout(() => setShowConfetti(true), 100);
                  }}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    viewMode === "laptop"
                      ? "bg-white text-text-primary shadow-sm"
                      : "text-text-secondary hover:text-text-primary"
                  }`}
                >
                  Laptop (≥1024px)
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="space-y-16">
          {/* Viewport Indicator */}
          <div className="bg-primary-teal/10 border border-primary-teal/20 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-3 w-3 rounded-full bg-primary-teal"></div>
                <p className="text-body text-text-primary">
                  Current view:{" "}
                  <strong>
                    {viewMode === "desktop"
                      ? "Desktop (≥1920px)"
                      : "Laptop (≥1024px)"}
                  </strong>
                </p>
              </div>
              <button
                onClick={() => {
                  setShowConfetti(false);
                  setTimeout(() => setShowConfetti(true), 100);
                }}
                className="px-4 py-2 bg-primary-teal text-primary-navy rounded-lg text-sm font-medium hover:bg-primary-teal/90 transition-colors"
              >
                Replay Confetti
              </button>
            </div>
          </div>

          {/* Component Preview */}
          <section>
            <h2 className="text-h3 text-text-primary mb-4">
              Component Preview
            </h2>
            <p className="text-body text-text-secondary mb-8">
              The &quot;Start Your Journey&quot; welcome popup modal shown after
              signup completion
            </p>

            <div className="flex justify-center items-center min-h-[600px]">
              {/* Modal Container */}
              <div
                className={`relative bg-white rounded-2xl shadow-2xl overflow-hidden ${
                  viewMode === "desktop"
                    ? "w-[720px] h-[780px]"
                    : "w-[480px] h-[520px]"
                }`}
                id="modal-container"
              >
                {/* Blue Top Section */}
                <div
                  className={`relative bg-[#14395C] flex flex-col items-center justify-center text-center overflow-hidden ${
                    viewMode === "desktop" ? "h-[264px]" : "h-[197px]"
                  }`}
                >
                  {/* Confetti */}
                  {showConfetti && (
                    <ConfettiComponent
                      isActive={showConfetti}
                      onComplete={() => setShowConfetti(false)}
                      width={viewMode === "desktop" ? 720 : 480}
                      height={viewMode === "desktop" ? 264 : 197}
                    />
                  )}

                  {/* Topography Mask Background */}
                  {/* <div className="absolute inset-0">
                    <img
                      src="/Topography Mask.svg"
                      alt=""
                      className="w-full h-full object-cover opacity-90"
                    />
                  </div> */}

                  {/* Close Button */}
                  <button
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
                    <img
                      src="/Talentix Logo.svg"
                      alt="Talentix"
                      className={
                        viewMode === "desktop" ? "h-12 w-12" : "h-10 w-10"
                      }
                    />
                  </div>

                  {/* Welcome Message */}
                  <div className="relative z-10 px-4">
                    <h2
                      className={`font-bold text-white ${
                        viewMode === "desktop" ? "text-2xl" : "text-xl"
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
                    left: viewMode === "desktop" ? "80.5px" : "43px",
                    right: viewMode === "desktop" ? "80.5px" : "43px",
                    top: viewMode === "desktop" ? "328px" : "233px", // Desktop: 264px blue + 64px = 328px
                    zIndex: 10,
                  }}
                >
                  <p
                    className={`text-[#0A2141] leading-relaxed ${
                      viewMode === "desktop" ? "text-sm" : "text-xs"
                    }`}
                    style={{
                      fontFamily: "Be Vietnam Pro, sans-serif",
                    }}
                  >
                    We&apos;re here to guide you through everything you need to
                    feel confident, prepared, and excited for what&apos;s ahead.
                    <br />
                    Here&apos;s what you can look forward to:
                  </p>
                </div>

                {/* Feature List - Desktop: 205.5px from bottom | Laptop: Last item 117.5px from bottom */}
                <div
                  className="absolute left-1/2 -translate-x-1/2"
                  style={{
                    bottom: viewMode === "desktop" ? "205.5px" : "117.5px",
                    zIndex: 10,
                  }}
                >
                  <div
                    className={`flex flex-col ${
                      viewMode === "desktop" ? "gap-4" : "gap-3"
                    }`}
                  >
                    <div
                      className={`flex items-center ${
                        viewMode === "desktop" ? "gap-3" : "gap-2.5"
                      }`}
                    >
                      <CareerPathwaysIcon
                        className={`text-[#0A2141] flex-shrink-0 ${
                          viewMode === "desktop" ? "w-6 h-6" : "w-5 h-5"
                        }`}
                      />
                      <span
                        className={`font-medium text-[#0A2141] ${
                          viewMode === "desktop" ? "text-sm" : "text-xs"
                        }`}
                        style={{
                          fontFamily: "Be Vietnam Pro, sans-serif",
                        }}
                      >
                        Building personalized career path
                      </span>
                    </div>
                    <div
                      className={`flex items-center ${
                        viewMode === "desktop" ? "gap-3" : "gap-2.5"
                      }`}
                    >
                      <JobMatchesIcon
                        className={`text-[#0A2141] flex-shrink-0 ${
                          viewMode === "desktop" ? "w-6 h-6" : "w-5 h-5"
                        }`}
                      />
                      <span
                        className={`font-medium text-[#0A2141] ${
                          viewMode === "desktop" ? "text-sm" : "text-xs"
                        }`}
                        style={{
                          fontFamily: "Be Vietnam Pro, sans-serif",
                        }}
                      >
                        Applying to the best-matching roles
                      </span>
                    </div>
                    <div
                      className={`flex items-center ${
                        viewMode === "desktop" ? "gap-3" : "gap-2.5"
                      }`}
                    >
                      <UpdatesIcon
                        className={`text-[#0A2141] flex-shrink-0 ${
                          viewMode === "desktop" ? "w-6 h-6" : "w-5 h-5"
                        }`}
                      />
                      <span
                        className={`font-medium text-[#0A2141] ${
                          viewMode === "desktop" ? "text-sm" : "text-xs"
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
                    onClick={() => {
                      console.log("Start Your Journey clicked");
                    }}
                    className="rounded-lg font-semibold transition-all flex items-center justify-center gap-2"
                    style={{
                      width: viewMode === "desktop" ? "400px" : "280px",
                      height: viewMode === "desktop" ? "64px" : "44px",
                      backgroundColor: "#46E9D9",
                      color: "#001A32",
                      fontFamily: "Be Vietnam Pro, sans-serif",
                      fontSize: viewMode === "desktop" ? "14px" : "12px",
                    }}
                  >
                    Start Your Journey 🚀
                  </motion.button>
                </div>

                {/* White Bottom Section */}
                <div className="relative bg-white flex-1" />
              </div>
            </div>
          </section>

          {/* Specifications */}
          <section>
            <h2 className="text-h3 text-text-primary mb-4">Specifications</h2>
            <div className="grid gap-8 laptop:grid-cols-2">
              {/* Desktop Specs */}
              <div className="bg-white rounded-lg border border-neutral-200 p-6">
                <h3 className="text-h5 text-text-primary mb-4">
                  Desktop Popup (≥1920px)
                </h3>
                <ul className="space-y-3 text-body text-text-secondary">
                  <li>
                    <strong>Modal Size:</strong> 720px × 780px
                  </li>
                  <li>
                    <strong>Border Radius:</strong> rounded-2xl (16px)
                  </li>
                  <li>
                    <strong>Blue Section:</strong> 720px × 264px, bg-[#14395C]
                  </li>
                  <li>
                    <strong>Confetti:</strong> Active in blue section
                  </li>
                  <li>
                    <strong>Topography Mask:</strong> Overlay with opacity-90
                  </li>
                  <li>
                    <strong>Close Button:</strong> Top right, 32px × 32px
                  </li>
                  <li>
                    <strong>Logo:</strong> Talentix Logo.svg, 48px × 48px
                  </li>
                  <li>
                    <strong>Welcome Text:</strong> text-2xl, Lexend font
                  </li>
                  <li>
                    <strong>White Section:</strong> 720px × 516px (780 - 264)
                  </li>
                  <li>
                    <strong>Bottom Padding:</strong> px-8 py-8
                  </li>
                  <li>
                    <strong>Description:</strong> text-sm
                  </li>
                  <li>
                    <strong>Icons:</strong> 24px × 24px (w-6 h-6)
                  </li>
                  <li>
                    <strong>Feature Text:</strong> text-sm
                  </li>
                  <li>
                    <strong>Button:</strong> px-6 py-3 text-sm
                  </li>
                  <li>
                    <strong>Feature Gap:</strong> gap-4
                  </li>
                </ul>
              </div>

              {/* Laptop Specs */}
              <div className="bg-white rounded-lg border border-neutral-200 p-6">
                <h3 className="text-h5 text-text-primary mb-4">
                  Laptop Popup (≥1024px)
                </h3>
                <ul className="space-y-3 text-body text-text-secondary">
                  <li>
                    <strong>Modal Size:</strong> 480px × 520px
                  </li>
                  <li>
                    <strong>Border Radius:</strong> rounded-2xl (16px)
                  </li>
                  <li>
                    <strong>Blue Section:</strong> 480px × 197px, bg-[#14395C]
                  </li>
                  <li>
                    <strong>Confetti:</strong> Active in blue section
                  </li>
                  <li>
                    <strong>Topography Mask:</strong> Overlay with opacity-90
                  </li>
                  <li>
                    <strong>Close Button:</strong> Top right, 32px × 32px
                  </li>
                  <li>
                    <strong>Logo:</strong> Talentix Logo.svg, 40px × 40px
                  </li>
                  <li>
                    <strong>Welcome Text:</strong> text-xl, Lexend font
                  </li>
                  <li>
                    <strong>White Section:</strong> 480px × 323px (520 - 197)
                  </li>
                  <li>
                    <strong>Bottom Padding:</strong> px-6 py-6
                  </li>
                  <li>
                    <strong>Description:</strong> text-xs
                  </li>
                  <li>
                    <strong>Icons:</strong> 20px × 20px (w-5 h-5)
                  </li>
                  <li>
                    <strong>Feature Text:</strong> text-xs
                  </li>
                  <li>
                    <strong>Button:</strong> px-5 py-2.5 text-xs
                  </li>
                  <li>
                    <strong>Feature Gap:</strong> gap-3
                  </li>
                </ul>
              </div>
            </div>
          </section>

          {/* Color Palette */}
          <section>
            <h2 className="text-h3 text-text-primary mb-4">Color Palette</h2>
            <div className="grid gap-4 laptop:grid-cols-4">
              <div className="bg-white rounded-lg border border-neutral-200 p-4">
                <div className="w-full h-16 rounded-lg bg-[#14395C] mb-2"></div>
                <p className="text-sm font-medium text-text-primary">
                  Top Section BG
                </p>
                <p className="text-xs text-text-tertiary">#14395C</p>
              </div>
              <div className="bg-white rounded-lg border border-neutral-200 p-4">
                <div className="w-full h-16 rounded-lg bg-[#46E9D9] mb-2"></div>
                <p className="text-sm font-medium text-text-primary">
                  CTA Button
                </p>
                <p className="text-xs text-text-tertiary">#46E9D9</p>
              </div>
              <div className="bg-white rounded-lg border border-neutral-200 p-4">
                <div className="w-full h-16 rounded-lg bg-[#0A2141] mb-2"></div>
                <p className="text-sm font-medium text-text-primary">
                  Text Color
                </p>
                <p className="text-xs text-text-tertiary">#0A2141</p>
              </div>
              <div className="bg-white rounded-lg border border-neutral-200 p-4">
                <div className="w-full h-16 rounded-lg bg-white border-2 border-neutral-200 mb-2"></div>
                <p className="text-sm font-medium text-text-primary">
                  Background
                </p>
                <p className="text-xs text-text-tertiary">#FFFFFF</p>
              </div>
            </div>
          </section>

          {/* Typography */}
          <section>
            <h2 className="text-h3 text-text-primary mb-4">Typography</h2>
            <div className="bg-white rounded-lg border border-neutral-200 p-6">
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-text-tertiary mb-1">
                    Welcome Message
                  </p>
                  <p
                    className="text-2xl font-bold text-white bg-[#14395C] px-4 py-2 rounded inline-block"
                    style={{ fontFamily: "Lexend, sans-serif" }}
                  >
                    👋 Welcome aboard, {userName}!
                  </p>
                  <p className="text-xs text-text-tertiary mt-1">
                    Lexend, Bold, Desktop: 3xl, Laptop: 2xl
                  </p>
                </div>
                <div>
                  <p className="text-sm text-text-tertiary mb-1">Description</p>
                  <p
                    className="text-sm text-[#0A2141]"
                    style={{ fontFamily: "Be Vietnam Pro, sans-serif" }}
                  >
                    We&apos;re here to guide you through everything you need to
                    feel confident, prepared, and excited for what&apos;s ahead.
                  </p>
                  <p className="text-xs text-text-tertiary mt-1">
                    Be Vietnam Pro, Regular, Desktop: base, Laptop: sm
                  </p>
                </div>
                <div>
                  <p className="text-sm text-text-tertiary mb-1">
                    Feature Items
                  </p>
                  <p
                    className="text-sm font-medium text-[#0A2141]"
                    style={{ fontFamily: "Be Vietnam Pro, sans-serif" }}
                  >
                    Building personalized career path
                  </p>
                  <p className="text-xs text-text-tertiary mt-1">
                    Be Vietnam Pro, Medium, Desktop: base, Laptop: sm
                  </p>
                </div>
                <div>
                  <p className="text-sm text-text-tertiary mb-1">Button Text</p>
                  <p
                    className="text-sm font-semibold text-[#001A32] bg-[#46E9D9] px-6 py-3 rounded-lg inline-block"
                    style={{ fontFamily: "Be Vietnam Pro, sans-serif" }}
                  >
                    Start Your Journey 🚀
                  </p>
                  <p className="text-xs text-text-tertiary mt-1">
                    Be Vietnam Pro, Semibold, Desktop: base, Laptop: sm
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
