"use client";

import React, { useCallback } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { CHIP_TO_PATH_TYPE } from "../constants/pathMapping";
import { useWaitlist } from "../../webapp/components/waitlistModal";
import { DeviceType } from "@lib/deviceDetection";
import "../styles/PrebuiltJourneysSection.css";

const journeyPaths = [
  { from: "Physician Assistant", to: "Chief Advanced Practices Officer" },
  { from: "Aesthetic Nurse", to: "Medical Spa Director" },
  { from: "Nurse Practitioner", to: "Behavioral Nurse Practitioner" },
  { from: "ICU RN", to: "Oncology RN" },
  { from: "RN", to: "Clinical/Drug Safety Scientist" },
  { from: "Staff RN", to: "Senior Clinical Analyst" },
];

// Mapping chip names to role IDs for backend (matching CampaignPage.tsx)
const chipToRoleId: Record<string, string> = {
  "Physician Assistant": "physician-assistant",
  "Aesthetic Nurse": "aesthetic-nurse",
  "Nurse Practitioner": "nurse-practitioner",
  "ICU RN": "icu-rn",
  RN: "registered-nurse",
  "Staff RN": "staff-rn",
};

interface PrebuiltJourneysSectionProps {
  routePath?: string;
  enableModal?: boolean; // Explicitly control whether to use modal (mobile) or routing (desktop)
  deviceType?: DeviceType; // Device type for responsive styling
}

export default function PrebuiltJourneysSection({
  routePath = "/career-unauth",
  enableModal = false,
  deviceType = "desktop",
}: PrebuiltJourneysSectionProps) {
  const router = useRouter();
  const waitlistContext = useWaitlist(); // Always call hook unconditionally

  const shouldUseModal = enableModal && waitlistContext !== null;

  // Helper function to get the route for a specific journey
  const getJourneyRoute = useCallback(
    (fromRole: string) => {
      // Get roleId and pathType
      const roleId = chipToRoleId[fromRole] || "registered-nurse";
      const pathType = CHIP_TO_PATH_TYPE[fromRole] || "alternate";

      // Determine base route from routePath prop (default to /career-unauth)
      // If routePath contains waitlist-career, use that; otherwise use career-unauth
      const baseRoute = routePath.includes("waitlist-career")
        ? "/waitlist-career"
        : "/career-unauth";

      return `${baseRoute}?roleId=${roleId}&pathType=${pathType}`;
    },
    [routePath],
  );

  // Click handler for individual journey pills
  const handleJourneyClick = useCallback(
    (fromRole: string) => {
      if (shouldUseModal && waitlistContext) {
        waitlistContext.open({
          source: "waitlist-campaign-mobile-prebuilt-journeys",
        });
      } else {
        router.push(getJourneyRoute(fromRole));
      }
    },
    [router, getJourneyRoute, shouldUseModal, waitlistContext],
  );

  // Handler for the central button
  const handleExploreJourneys = useCallback(() => {
    if (shouldUseModal && waitlistContext) {
      waitlistContext.open({
        source: "waitlist-campaign-mobile-prebuilt-journeys",
      });
    } else {
      router.push(routePath);
    }
  }, [router, routePath, shouldUseModal, waitlistContext]);

  return (
    <motion.div
      className={`prebuilt-journeys-section ${deviceType === "mobile" ? "mobile-device" : ""}`}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7 }}
      viewport={{ once: false, amount: 0.3 }}
    >
      {/* Central Button */}
      <div className="prebuilt-journeys-button-container">
        <button
          className="prebuilt-journeys-button"
          onClick={handleExploreJourneys}
        >
          <span className="prebuilt-journeys-button-text">
            Turn a pre-built journey into <span className="italic">your</span>{" "}
            journey
          </span>
          <div className="prebuilt-journeys-arrow">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M12 19V5M12 5L5 12M12 5L19 12"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </button>
      </div>

      {/* Scrolling Rows */}
      <div className="prebuilt-journeys-rows">
        {/* Row 1 - Scroll Left */}
        <div className="journey-row journey-row-left">
          <div className="journey-row-content">
            {journeyPaths.map((path, i) => (
              <div
                key={`row1-${i}`}
                className="journey-tab"
                onClick={() => handleJourneyClick(path.from)}
              >
                <div className="journey-tab-default-content">
                  <div className="journey-tab-avatar" />
                  <span className="journey-tab-text">{path.from}</span>
                  <svg
                    className="journey-tab-arrow"
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                  >
                    <path
                      d="M6 12L10 8L6 4"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span className="journey-tab-text">{path.to}</span>
                </div>
                <div className="journey-tab-hover-content">
                  <span className="journey-tab-text">Craft your journey</span>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path
                      d="M6 12L10 8L6 4"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>
            ))}
          </div>
          <div className="journey-row-content" aria-hidden="true">
            {journeyPaths.map((path, i) => (
              <div
                key={`row1-dup-${i}`}
                className="journey-tab"
                onClick={() => handleJourneyClick(path.from)}
              >
                <div className="journey-tab-default-content">
                  <div className="journey-tab-avatar" />
                  <span className="journey-tab-text">{path.from}</span>
                  <svg
                    className="journey-tab-arrow"
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                  >
                    <path
                      d="M6 12L10 8L6 4"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span className="journey-tab-text">{path.to}</span>
                </div>
                <div className="journey-tab-hover-content">
                  <span className="journey-tab-text">Craft your journey</span>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path
                      d="M6 12L10 8L6 4"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Row 2 - Scroll Right */}
        <div className="journey-row journey-row-right">
          <div className="journey-row-content">
            {journeyPaths.map((path, i) => (
              <div
                key={`row2-${i}`}
                className="journey-tab"
                onClick={() => handleJourneyClick(path.from)}
              >
                <div className="journey-tab-default-content">
                  <div className="journey-tab-avatar" />
                  <span className="journey-tab-text">{path.from}</span>
                  <svg
                    className="journey-tab-arrow"
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                  >
                    <path
                      d="M6 12L10 8L6 4"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span className="journey-tab-text">{path.to}</span>
                </div>
                <div className="journey-tab-hover-content">
                  <span className="journey-tab-text">Craft your journey</span>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path
                      d="M6 12L10 8L6 4"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>
            ))}
          </div>
          <div className="journey-row-content" aria-hidden="true">
            {journeyPaths.map((path, i) => (
              <div
                key={`row2-dup-${i}`}
                className="journey-tab"
                onClick={() => handleJourneyClick(path.from)}
              >
                <div className="journey-tab-default-content">
                  <div className="journey-tab-avatar" />
                  <span className="journey-tab-text">{path.from}</span>
                  <svg
                    className="journey-tab-arrow"
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                  >
                    <path
                      d="M6 12L10 8L6 4"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span className="journey-tab-text">{path.to}</span>
                </div>
                <div className="journey-tab-hover-content">
                  <span className="journey-tab-text">Craft your journey</span>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path
                      d="M6 12L10 8L6 4"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Row 3 - Scroll Left */}
        <div className="journey-row journey-row-left">
          <div className="journey-row-content">
            {journeyPaths.map((path, i) => (
              <div
                key={`row3-${i}`}
                className="journey-tab"
                onClick={() => handleJourneyClick(path.from)}
              >
                <div className="journey-tab-default-content">
                  <div className="journey-tab-avatar" />
                  <span className="journey-tab-text">{path.from}</span>
                  <svg
                    className="journey-tab-arrow"
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                  >
                    <path
                      d="M6 12L10 8L6 4"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span className="journey-tab-text">{path.to}</span>
                </div>
                <div className="journey-tab-hover-content">
                  <span className="journey-tab-text">Craft your journey</span>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path
                      d="M6 12L10 8L6 4"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>
            ))}
          </div>
          <div className="journey-row-content" aria-hidden="true">
            {journeyPaths.map((path, i) => (
              <div
                key={`row3-dup-${i}`}
                className="journey-tab"
                onClick={() => handleJourneyClick(path.from)}
              >
                <div className="journey-tab-default-content">
                  <div className="journey-tab-avatar" />
                  <span className="journey-tab-text">{path.from}</span>
                  <svg
                    className="journey-tab-arrow"
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                  >
                    <path
                      d="M6 12L10 8L6 4"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span className="journey-tab-text">{path.to}</span>
                </div>
                <div className="journey-tab-hover-content">
                  <span className="journey-tab-text">Craft your journey</span>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path
                      d="M6 12L10 8L6 4"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Row 4 - Scroll Right */}
        <div className="journey-row journey-row-right">
          <div className="journey-row-content">
            {journeyPaths.map((path, i) => (
              <div
                key={`row4-${i}`}
                className="journey-tab"
                onClick={() => handleJourneyClick(path.from)}
              >
                <div className="journey-tab-default-content">
                  <div className="journey-tab-avatar" />
                  <span className="journey-tab-text">{path.from}</span>
                  <svg
                    className="journey-tab-arrow"
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                  >
                    <path
                      d="M6 12L10 8L6 4"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span className="journey-tab-text">{path.to}</span>
                </div>
                <div className="journey-tab-hover-content">
                  <span className="journey-tab-text">Craft your journey</span>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path
                      d="M6 12L10 8L6 4"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>
            ))}
          </div>
          <div className="journey-row-content" aria-hidden="true">
            {journeyPaths.map((path, i) => (
              <div
                key={`row4-dup-${i}`}
                className="journey-tab"
                onClick={() => handleJourneyClick(path.from)}
              >
                <div className="journey-tab-default-content">
                  <div className="journey-tab-avatar" />
                  <span className="journey-tab-text">{path.from}</span>
                  <svg
                    className="journey-tab-arrow"
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                  >
                    <path
                      d="M6 12L10 8L6 4"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span className="journey-tab-text">{path.to}</span>
                </div>
                <div className="journey-tab-hover-content">
                  <span className="journey-tab-text">Craft your journey</span>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path
                      d="M6 12L10 8L6 4"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
