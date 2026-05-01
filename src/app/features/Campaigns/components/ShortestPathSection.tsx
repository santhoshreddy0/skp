"use client";

import React from "react";
import { motion } from "framer-motion";
import { DeviceType } from "@lib/deviceDetection";
import "../styles/ShortestPathSection.css";

interface ShortestPathSectionProps {
  deviceType?: DeviceType;
}

export default function ShortestPathSection({
  deviceType = "desktop",
}: ShortestPathSectionProps) {
  const isMobile = deviceType === "mobile";

  return (
    <motion.div
      className={`shortest-path-section ${isMobile ? "mobile-device" : ""}`}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7 }}
      viewport={{ once: false, amount: 0.3 }}
    >
      <motion.div
        className="shortest-path-content"
        initial={{ opacity: 0, x: -30 }}
        whileInView={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        viewport={{ once: false, amount: 0.5 }}
      >
        <h2 className="shortest-path-title">
          The <span className="highlight">shortest path</span> to your dream
          role
        </h2>
        <p className="shortest-path-description">
          We&apos;ve found the shortest path to your next role, <br />
          built from millions of real journeys.
        </p>
      </motion.div>

      <motion.div
        className="shortest-path-video-wrapper"
        initial={{ opacity: 0, x: 30 }}
        whileInView={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, delay: 0.3 }}
        viewport={{ once: false, amount: 0.5 }}
      >
        {/* Gradient Background */}
        <div className="shortest-path-video-bg" />

        {/* Animation Container */}
        <div className="shortest-path-video">
          <video
            src="campaign-shortest-path-animation.webm"
            autoPlay
            loop
            muted
            playsInline
            aria-label="Shortest path animation"
          />
        </div>
      </motion.div>
    </motion.div>
  );
}
