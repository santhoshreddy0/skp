"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, useInView } from "framer-motion";
import { DeviceType } from "@lib/deviceDetection";
import { useMediaQuery } from "../../../../hooks/useMediaQuery";
import { useWaitlist } from "../../webapp/components/waitlistModal";
import "../styles/CareerPathwaysSection.css";

interface CareerPathwaysSectionProps {
  deviceType?: DeviceType;
}

export default function CareerPathwaysSection({
  deviceType = "desktop",
}: CareerPathwaysSectionProps) {
  const isMobile = deviceType === "mobile";
  const isAtLeast390 = useMediaQuery("(min-width: 390px)");
  const showTitleBreak = isMobile && isAtLeast390;
  const { open: openWaitlist } = useWaitlist();
  const [activePathway, setActivePathway] = useState<string | null>(null);
  const [isMoving, setIsMoving] = useState(false);
  const [showVerticalLeft, setShowVerticalLeft] = useState(false);
  const [showLateralLeft, setShowLateralLeft] = useState(false);
  const [showRoleLabel, setShowRoleLabel] = useState(false);
  const [currentRole, setCurrentRole] = useState(1);
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { once: false, amount: 0.3 });

  const handleExploreClick = useCallback(() => {
    openWaitlist?.({ source: "waitlist-campaign-career-pathways" });
  }, [openWaitlist]);

  useEffect(() => {
    if (isMobile) return;
    if (isInView) {
      const runAnimation = () => {
        const timers: NodeJS.Timeout[] = [];

        // Vertical pathway animation
        // Step 1: Activate vertical pathway (green glow) after 1 second
        timers.push(
          setTimeout(() => {
            setActivePathway("vertical");
          }, 1000),
        );

        // Step 2: Start moving the vertical label along the path after 2 seconds
        timers.push(
          setTimeout(() => {
            setIsMoving(true);
          }, 2000),
        );

        // Step 3: Reset vertical to original state and show Role 1 label after movement completes
        timers.push(
          setTimeout(() => {
            setActivePathway(null);
            setIsMoving(false);
            setShowRoleLabel(true);
          }, 4500),
        );

        // Lateral pathway animation
        // Step 4: Activate lateral pathway (blue glow) after 5 seconds
        timers.push(
          setTimeout(() => {
            setActivePathway("lateral");
          }, 5000),
        );

        // Step 5: Start moving the lateral label, show vertical_left icon, and change to Role 2 after 6 seconds
        timers.push(
          setTimeout(() => {
            setIsMoving(true);
            setShowVerticalLeft(true);
            setCurrentRole(2);
          }, 6000),
        );

        // Step 6: Reset lateral after movement completes (vertical_left stays visible)
        timers.push(
          setTimeout(() => {
            setActivePathway(null);
            setIsMoving(false);
          }, 8500),
        );

        // Alternate pathway animation
        // Step 7: Activate alternate pathway (yellow glow) after 9 seconds
        timers.push(
          setTimeout(() => {
            setActivePathway("alternate");
          }, 9000),
        );

        // Step 8: Start moving the alternate label and show lateral_left icon simultaneously after 10 seconds
        timers.push(
          setTimeout(() => {
            setIsMoving(true);
            setShowLateralLeft(true);
            setCurrentRole(3);
          }, 10000),
        );

        // Step 9: Reset alternate after movement completes (lateral_left stays visible)
        timers.push(
          setTimeout(() => {
            setActivePathway(null);
            setIsMoving(false);
          }, 12500),
        );

        // Step 10: Hide both icons and role label, reset to Role 1 after a brief pause
        timers.push(
          setTimeout(() => {
            setShowVerticalLeft(false);
            setShowLateralLeft(false);
            setShowRoleLabel(false);
            setCurrentRole(1);
          }, 14000),
        );

        // Step 11: Restart animation loop
        timers.push(
          setTimeout(() => {
            runAnimation();
          }, 15000),
        );

        return timers;
      };

      const timers = runAnimation();

      return () => timers.forEach((timer) => clearTimeout(timer));
    } else {
      // Reset animation when section leaves viewport
      setActivePathway(null);
      setIsMoving(false);
      setShowVerticalLeft(false);
      setShowLateralLeft(false);
      setShowRoleLabel(false);
      setCurrentRole(1);
    }
  }, [isInView, isMobile]);

  return (
    <motion.div
      ref={sectionRef}
      className={`career-pathways-section ${isMobile ? "mobile-device" : ""}`}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7 }}
      viewport={{ once: false, amount: 0.3 }}
    >
      <h2 className="career-pathways-title">
        Imagine yourself in your {showTitleBreak && <br />}
        <span className="highlight-blue">
          next role, and the next, and the next
        </span>
      </h2>
      <p className="career-pathways-description">
        Dive deep into your imagination and simulate each
        <br />
        career progression with our what-if explorations.
      </p>

      {isMobile ? (
        <div className="career-pathways-cta-wrapper">
          <button
            type="button"
            className="career-pathways-cta"
            onClick={handleExploreClick}
          >
            Explore Career Path
          </button>
        </div>
      ) : (
        <motion.div
          className="pathways-visualization"
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          viewport={{ once: false, amount: 0.5 }}
        >
          {/* Gradient Background */}
          <div className="pathways-visualization-bg" />

          {/* Pathways visualization */}
          <div className="pathways-container">
            {/* User Avatar */}
            <div className="user-node">
              <span
                className={`user-label ${showRoleLabel ? "top-position" : ""}`}
              >
                You
              </span>
              <div className="user-avatar">
                <img src="/Profile.png" alt="You" />
              </div>
              {showRoleLabel && (
                <div className={`role-label role-${currentRole}`}>
                  <span>Role {currentRole}</span>
                </div>
              )}
            </div>

            {/* SVG Paths */}
            <svg
              className="pathways-svg"
              viewBox="0 0 1000 500"
              preserveAspectRatio="xMidYMid meet"
            >
              {/* Vertical Pathway - Green solid line going up */}
              <defs>
                <linearGradient
                  id="greenGradient"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="0%"
                >
                  <stop offset="0%" stopColor="#7BC578" />
                  <stop offset="100%" stopColor="#A3D9A5" />
                </linearGradient>
              </defs>

              {/* Empty circle at the start */}
              <circle
                cx="43"
                cy="250"
                r="36"
                stroke="#BEBEBE"
                strokeWidth="4"
                fill="none"
                className="start-circle"
              />

              {/* Left horizontal line with circle - from circle to user avatar */}
              <line
                x1="79"
                y1="250"
                x2="226"
                y2="250"
                stroke="#BEBEBE"
                strokeWidth="4"
                className="pathway-line left-path"
              />

              {/* Curly brace connector - upper part: from user-avatar to vertical-label */}
              <path
                d="M 226 250 C 380 250, 380 108, 453 108"
                stroke="#8D8D8D"
                strokeOpacity="0.43"
                strokeWidth="3"
                strokeDasharray="8 4"
                fill="none"
                vectorEffect="non-scaling-stroke"
                className={`label-connector vertical-connector ${activePathway === "vertical" ? "active" : ""} ${isMoving && activePathway === "vertical" ? "path-moving" : ""}`}
              />

              {/* Lateral Pathway - Gray dashed line going right */}
              <path
                d="M 226 250 L 900 250"
                stroke="#BEBEBE"
                strokeWidth="3"
                strokeDasharray="8 4"
                fill="none"
                className={`pathway-line lateral-path ${activePathway === "lateral" ? "active" : ""} ${isMoving && activePathway === "lateral" ? "path-moving" : ""}`}
              />

              {/* Curly brace connector - lower part: from user-avatar to alternate-label */}
              <path
                d="M 226 250 C 380 250, 380 392, 453 392"
                stroke="#8D8D8D"
                strokeOpacity="0.43"
                strokeWidth="3"
                strokeDasharray="8 4"
                fill="none"
                vectorEffect="non-scaling-stroke"
                className={`label-connector alternate-connector ${activePathway === "alternate" ? "active" : ""} ${isMoving && activePathway === "alternate" ? "path-moving" : ""}`}
              />
            </svg>

            {/* Pathway Labels */}
            <div
              className={`pathway-label vertical-label ${activePathway === "vertical" ? "active" : ""} ${isMoving && activePathway === "vertical" ? "moving" : ""}`}
            >
              <div className="label-icon vertical-icon">
                <img
                  src={
                    activePathway === "vertical"
                      ? "/Vertical_light_Icon.png"
                      : "/Vertical_Grey_Icon.png"
                  }
                  alt="Vertical pathway"
                />
              </div>
              <span>Vertical pathway</span>
            </div>

            <div
              className={`pathway-label lateral-label ${activePathway === "lateral" ? "active" : ""} ${isMoving && activePathway === "lateral" ? "moving" : ""}`}
            >
              <div className="label-icon lateral-icon">
                <img
                  src={
                    activePathway === "lateral"
                      ? "/Lateral_Light_Icon.png"
                      : "/Lateral_Grey_Icon.png"
                  }
                  alt="Lateral pathway"
                />
              </div>
              <span>Lateral pathway</span>
            </div>

            <div
              className={`pathway-label alternate-label ${activePathway === "alternate" ? "active" : ""} ${isMoving && activePathway === "alternate" ? "moving" : ""}`}
            >
              <div className="label-icon alternate-icon">
                <img
                  src={
                    activePathway === "alternate"
                      ? "/Alt_Light_Icon.png"
                      : "/Alt_Grey_Icon.png"
                  }
                  alt="Alternate pathway"
                />
              </div>
              <span>Alternate pathway</span>
            </div>

            {/* Vertical left icon moving to circle */}
            {showVerticalLeft && (
              <div className="vertical-left-icon">
                <img src="/vertical_left.png" alt="Vertical left" />
              </div>
            )}

            {/* Lateral left icon moving to vertical_left position */}
            {showLateralLeft && (
              <div className="lateral-left-icon">
                <img src="/lateral_left.png" alt="Lateral left" />
              </div>
            )}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
