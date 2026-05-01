"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { DeviceType } from "@lib/deviceDetection";
import "../styles/JourneyMapping.css";

interface JourneyStep {
  id: string;
  title: string;
  description: string;
  image: string;
}

const journeySteps: JourneyStep[] = [
  {
    id: "build-profile",
    title: "Build your profile",
    description:
      "Upload your resume or LinkedIn profile to start exploring your paths.",
    image: "/Build-your-profile.gif",
  },
  {
    id: "transfer-skills",
    title: "Transfer your skills",
    description:
      "We extract your skills, so you don't have to start from scratch.",
    image: "/Transfer-your-skills.gif",
  },
  {
    id: "job-matches",
    title: "Curated job matches",
    description:
      "Curated by combining your experience, context, and preferences. Find moves within your organization with our internal mobility.",
    image: "/Curated-job-matches.gif",
  },
  {
    id: "chat-managers",
    title: "Chat with hiring managers",
    description:
      "Hiring conversations streamlined to your inbox, with no middleman.",
    image: "/Chat-with-hiring-managers.gif",
  },
  {
    id: "accept-offer",
    title: "Accept your offer",
    description:
      "We are here to celebrate when you receive an offer, and we'll be here to prepare for the next step you want to take.",
    image: "/Accept-your-offer.gif",
  },
];

interface JourneyMappingProps {
  deviceType?: DeviceType;
}

export default function JourneyMapping({
  deviceType = "desktop",
}: JourneyMappingProps) {
  const [activeStep, setActiveStep] = useState<string>(
    journeySteps[0]?.id || "build-profile",
  );

  const activeStepData = journeySteps.find((step) => step.id === activeStep);
  const isMobile = deviceType === "mobile";

  const stepRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (!isMobile) return;
    const refs = stepRefs.current;
    const intersectingByIndex = new Set<number>();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const index = refs.findIndex((r) => r === entry.target);
          if (index === -1) return;
          if (entry.isIntersecting) intersectingByIndex.add(index);
          else intersectingByIndex.delete(index);
        });
        const indices = Array.from(intersectingByIndex).sort((a, b) => a - b);
        const lastIndex = indices[indices.length - 1];
        if (lastIndex !== undefined) {
          const stepId = journeySteps[lastIndex]?.id;
          if (stepId) setActiveStep(stepId);
        }
      },
      { rootMargin: "0px 0px -40% 0px", threshold: [0, 0.01, 1] },
    );

    refs.forEach((el) => {
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [isMobile]);

  return (
    <motion.div
      className={`journey-mapping-section ${isMobile ? "journey-mapping-section--mobile" : ""}`}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7 }}
      viewport={{ once: false, amount: 0.3 }}
    >
      <div className="journey-mapping-container">
        {/* Header */}
        <div className="journey-mapping-header">
          <p className="journey-mapping-subtitle">Start your journey</p>
          <h2 className="journey-mapping-title">
            Mapping your journey
            <br />
            with{" "}
            <span className="highlight-purple ease-with-icon">
              ease
              <img
                src="/Talena-AI-Icon.svg"
                alt="Talena AI"
                className="ease-icon"
              />
            </span>
          </h2>
          <p className="journey-mapping-description">
            We turn resumes into roadmaps, roadmaps into matches, and{" "}
            <span className="journey-mapping-description-break">
              matches into offers.
            </span>
          </p>
        </div>

        {/* Content - Steps and Image */}
        <div className="journey-mapping-content">
          {/* Left side - Steps list */}
          <div className="journey-steps-list">
            {journeySteps.map((step, index) => (
              <motion.div
                key={step.id}
                ref={(el) => {
                  stepRefs.current[index] = el as HTMLDivElement | null;
                }}
                className={`journey-step-item ${activeStep === step.id ? "active" : ""}`}
                onClick={!isMobile ? () => setActiveStep(step.id) : undefined}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: false, amount: 0.5 }}
              >
                <div className="step-content">
                  <h3 className="step-title">{step.title}</h3>
                  <p className="step-description">{step.description}</p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Right side - Image preview (hidden on mobile) */}
          {!isMobile && (
            <div className="journey-image-container">
              <AnimatePresence mode="wait">
                {activeStepData && (
                  <motion.div
                    key={activeStepData.id}
                    className="journey-image-wrapper"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.3 }}
                  >
                    {/* Gradient Background */}
                    <div className="journey-image-bg" />

                    {/* Image */}
                    <div className="journey-image-placeholder">
                      <img
                        src={activeStepData.image}
                        alt={activeStepData.title}
                        className="journey-step-image"
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
