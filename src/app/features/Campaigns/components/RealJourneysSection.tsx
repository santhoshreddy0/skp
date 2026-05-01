"use client";

import React from "react";
import { motion } from "framer-motion";
import { DeviceType } from "@lib/deviceDetection";
import "../styles/RealJourneysSection.css";

interface RealJourneysSectionProps {
  deviceType?: DeviceType;
}

export default function RealJourneysSection({
  deviceType = "desktop",
}: RealJourneysSectionProps) {
  const isMobile = deviceType === "mobile";

  return (
    <motion.div
      className={`real-journeys-section ${isMobile ? "mobile-device" : ""}`}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      viewport={{ once: false, amount: 0.5 }}
    >
      <p className="real-journeys-text">
        Your next pivot&apos;s not a guess, it&apos;s backed by 20,000+ real
        journeys.
      </p>
      <img
        src="/Profile_Users.png"
        alt="Profile users"
        className="profile-users-image"
      />
    </motion.div>
  );
}
