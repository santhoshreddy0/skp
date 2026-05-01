"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import "../styles/ExpertJourneysSection.css";

interface Journey {
  id: string;
  from: string;
  to: string;
  insight: string;
  coach: {
    name: string;
    avatar: string;
  };
}

const journeys: Journey[] = [
  {
    id: "travel-crna",
    from: "Travel Nurse",
    to: "CRNA",
    insight: "Insights from the career coach about the career pivot",
    coach: {
      name: "Lena Caldwell",
      avatar: "/placeholder-avatar-1.png",
    },
  },
  {
    id: "rn-practitioner",
    from: "Registered Nurse",
    to: "Nurse Practitioner",
    insight: "Insights from the career coach about the career pivot",
    coach: {
      name: "Marcus Ellery",
      avatar: "/placeholder-avatar-2.png",
    },
  },
  {
    id: "er-flight",
    from: "ER RN",
    to: "Flight Nurse",
    insight: "Insights from the career coach about the career pivot",
    coach: {
      name: "Tara Winslow",
      avatar: "/placeholder-avatar-3.png",
    },
  },
  {
    id: "school-pediatric",
    from: "School Nurse",
    to: "Pediatric RN",
    insight: "Insights from the career coach about the career pivot",
    coach: {
      name: "Raina Calder",
      avatar: "/placeholder-avatar-4.png",
    },
  },
  {
    id: "pediatric-nicu",
    from: "Pediatric RN",
    to: "NICU RN",
    insight: "Insights from the career coach about the career pivot",
    coach: {
      name: "Elise Marston",
      avatar: "/placeholder-avatar-5.png",
    },
  },
];

export default function ExpertJourneysSection() {
  const [activeIndex, setActiveIndex] = useState<number>(0);

  const handleCardClick = (index: number) => {
    setActiveIndex(index);
  };

  const handlePrevious = () => {
    setActiveIndex((prev) => (prev === 0 ? journeys.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev === journeys.length - 1 ? 0 : prev + 1));
  };

  // Get the three cards to display (left, center, right)
  const getVisibleCards = () => {
    const leftIndex = activeIndex === 0 ? journeys.length - 1 : activeIndex - 1;
    const centerIndex = activeIndex;
    const rightIndex =
      activeIndex === journeys.length - 1 ? 0 : activeIndex + 1;

    return [
      {
        journey: journeys[leftIndex]!,
        originalIndex: leftIndex,
        position: "left" as const,
      },
      {
        journey: journeys[centerIndex]!,
        originalIndex: centerIndex,
        position: "center" as const,
      },
      {
        journey: journeys[rightIndex]!,
        originalIndex: rightIndex,
        position: "right" as const,
      },
    ];
  };

  const visibleCards = getVisibleCards();

  return (
    <motion.div
      className="expert-journeys-section"
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7 }}
      viewport={{ once: false, amount: 0.3 }}
    >
      {/* Header */}
      <div className="expert-journeys-header">
        <h2 className="expert-journeys-title">
          Expert-curated journeys,{" "}
          <span className="highlight-blue">built for you.</span>
        </h2>
        <p className="expert-journeys-description">
          We give you guided pathways crafted by professional career coaches so
          you can make them your own.
        </p>
      </div>

      {/* Cards Carousel */}
      <div className="expert-journeys-carousel">
        {/* Previous Button */}
        <button
          className="carousel-nav-button prev"
          onClick={handlePrevious}
          aria-label="Previous"
        >
          <img src="/Arrow_left.png" alt="Previous" />
        </button>

        <div className="carousel-viewport">
          <div className="carousel-container">
            {visibleCards.map(({ journey, originalIndex, position }) => {
              const isActive = position === "center";

              // Define position-specific animation values
              const getPositionStyles = () => {
                switch (position) {
                  case "left":
                    return {
                      x: "calc(-50% - 350px)",
                      scale: 0.9,
                      z: -100,
                      zIndex: 1,
                    };
                  case "center":
                    return {
                      x: "-50%",
                      scale: 1,
                      z: 0,
                      zIndex: 3,
                    };
                  case "right":
                    return {
                      x: "calc(-50% + 350px)",
                      scale: 0.9,
                      z: -100,
                      zIndex: 1,
                    };
                }
              };

              return (
                <motion.div
                  key={`${journey.id}-${originalIndex}`}
                  className={`journey-card ${position}`}
                  onClick={() => handleCardClick(originalIndex)}
                  initial={false}
                  animate={{
                    ...getPositionStyles(),
                    opacity: isActive ? 1 : 0.6,
                  }}
                  transition={{
                    duration: 0.6,
                    ease: [0.25, 0.1, 0.25, 1],
                    x: { duration: 0.6 },
                    z: { duration: 0.6 },
                    scale: { duration: 0.6 },
                    opacity: { duration: 0.4 },
                  }}
                >
                  {/* Career Path Header */}
                  <div className="journey-card-header">
                    <span className="journey-path">
                      {journey.from} <span className="arrow">→</span>{" "}
                      {journey.to}
                    </span>
                  </div>

                  {/* Insight Text */}
                  <p className="journey-insight">{journey.insight}</p>

                  {/* Coach Info */}
                  <div className="journey-coach">
                    <div className="coach-avatar">
                      <div className="avatar-placeholder">
                        {journey.coach.name.charAt(0)}
                      </div>
                    </div>
                    <span className="coach-name">{journey.coach.name}</span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Next Button */}
        <button
          className="carousel-nav-button next"
          onClick={handleNext}
          aria-label="Next"
        >
          <img src="/Arrow_right.png" alt="Next" />
        </button>
      </div>
    </motion.div>
  );
}
