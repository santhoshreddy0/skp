"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { DeviceType } from "@lib/deviceDetection";
import "../styles/MatchHiringSection.css";

const STEP_DURATION = 2000; // Each step lasts 2 seconds

const stepNotifications = [
  {
    step: 1,
    title: "Pediatric Nurse Manager",
    message: "Application submitted successfully",
    time: "1 hr ago",
  },
  {
    step: 2,
    title: "Pediatric Nurse Manager",
    message: "Resume reviewed by hiring manager",
    time: "2 hr ago",
  },
  {
    step: 3,
    title: "Jessica Alba",
    message: "Summary: Interview extended; need to schedule",
    time: "1 day ago",
  },
  {
    step: 4,
    title: "Jessica Alba",
    message: "Summary: Second interview completed successfully",
    time: "2 days ago",
  },
  {
    step: 5,
    title: "Jessica Alba",
    message: "Summary: Offer received and accepted",
    time: "3 days ago",
  },
];

const nextStepTexts = [
  "Application Submitted",
  "Resume reviewed by hiring manager",
  "Interview offer extended",
  "Final Interview Extended",
  "Interview under review",
];

interface MatchHiringSectionProps {
  deviceType?: DeviceType;
}

export default function MatchHiringSection({
  deviceType = "desktop",
}: MatchHiringSectionProps) {
  const isMobile = deviceType === "mobile";
  const [currentStep, setCurrentStep] = useState(0);
  const [activePoint, setActivePoint] = useState(0); // Control the activation state of points
  const [isAnimating, setIsAnimating] = useState(false);
  const [showNotification, setShowNotification] = useState(false);

  useEffect(() => {
    if (isAnimating && currentStep <= 5) {
      // Delay point activation, wait for progress bar animation to complete (0.5 seconds)
      const activatePointTimer = setTimeout(() => {
        setActivePoint(currentStep);
      }, 500);

      // Delay showing notification, wait for progress bar animation to complete (0.5 seconds)
      const showNotificationTimer = setTimeout(() => {
        setShowNotification(true);
      }, 500);

      // Hide the notification after it's displayed for a period
      const hideNotificationTimer = setTimeout(() => {
        setShowNotification(false);
      }, STEP_DURATION - 300);

      // Continue to next step or loop
      let stepTimer: NodeJS.Timeout;
      if (currentStep < 5) {
        // Continue to next step
        stepTimer = setTimeout(() => {
          setCurrentStep((prev) => prev + 1);
        }, STEP_DURATION);
      } else {
        // After reaching step 5, wait a while and restart
        stepTimer = setTimeout(() => {
          setCurrentStep(1);
          setActivePoint(0);
        }, STEP_DURATION + 1000); // Restart after staying at step 5 for 2 seconds
      }

      return () => {
        clearTimeout(activatePointTimer);
        clearTimeout(showNotificationTimer);
        clearTimeout(hideNotificationTimer);
        if (stepTimer) clearTimeout(stepTimer);
      };
    }
  }, [currentStep, isAnimating]);

  const handleViewportEnter = () => {
    if (!isAnimating) {
      setIsAnimating(true);
      setCurrentStep(1);
    }
  };

  // Progress bar width: from point 1 (0%) to point 5 (80%), point 6 will not be reached
  const progressPercentage = ((currentStep - 1) / 5) * 100;

  return (
    <motion.div
      className={`match-hiring-section ${isMobile ? "mobile-device" : ""}`}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7 }}
      viewport={{ once: false, amount: 0.3 }}
    >
      <h2 className="match-hiring-title">
        <span className="highlight">Match</span> directly with{" "}
        <br className="mobile-break" />
        <span className="highlight">hiring managers</span>
      </h2>
      <p className="match-hiring-description">
        Say goodbye to ambiguous hiring processes and unclear rejection emails.
        We share your profile with hiring managers whose goals align with yours
        to give you the best chance at landing your next job.
      </p>

      <motion.div
        className="progress-card-wrapper"
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        onViewportEnter={handleViewportEnter}
        transition={{ duration: 0.5, delay: 0.2 }}
        viewport={{ once: false, amount: 0.5 }}
      >
        <AnimatePresence>
          {showNotification &&
            currentStep > 0 &&
            currentStep <= 5 &&
            stepNotifications[currentStep - 1] && (
              <motion.div
                className="notification-popup"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                <div className="notification-icon">
                  <img
                    src={
                      currentStep <= 2
                        ? "/pediatric-nurse-logo.png"
                        : "/hr-photo.png"
                    }
                    alt="notification icon"
                  />
                </div>
                <div className="notification-content">
                  <div className="notification-header">
                    <span className="notification-title">
                      {stepNotifications[currentStep - 1]?.title}
                    </span>
                    <span className="notification-time">
                      {stepNotifications[currentStep - 1]?.time}
                    </span>
                  </div>
                  <p className="notification-message">
                    {currentStep <= 2 ? (
                      stepNotifications[currentStep - 1]?.message
                    ) : (
                      <>
                        <span className="message-label">Summary:</span>{" "}
                        {stepNotifications[currentStep - 1]?.message.replace(
                          "Summary: ",
                          "",
                        )}
                      </>
                    )}
                  </p>
                </div>
              </motion.div>
            )}
        </AnimatePresence>

        <div className="progress-card">
          <h3 className="progress-card-title">Pediatric Nurse Manager</h3>

          <div className="progress-bar-header">
            <span className="progress-bar-label">Progress Bar</span>
            <span className="progress-bar-steps">
              <span className="progress-bar-step-green">{currentStep}</span>/6
              Steps
            </span>
          </div>

          <div className="progress-bar-container">
            <motion.div
              className="progress-bar-fill"
              animate={{ width: `${progressPercentage}%` }}
              transition={{ duration: 0.5, ease: "easeInOut" }}
            />
            {[...Array(6)].map((_, index) => (
              <div
                key={index}
                className={`progress-dot ${
                  index + 1 < activePoint
                    ? "completed"
                    : index + 1 === activePoint
                      ? "active"
                      : ""
                }`}
              />
            ))}
          </div>

          <p className="next-step-text">
            <span className="step-label">Next Step:</span>{" "}
            {currentStep >= 1 && currentStep <= 5
              ? nextStepTexts[currentStep - 1]
              : "Application Submitted"}
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}
