"use client";

import React, { useRef, useState, useEffect } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import CareerPathing from "./CareerPathing";
import PathChips from "./PathChips";
import PromptBar from "./PromptBar";

interface CareerPathPanelProps {
  selectedChip: string;
  chips: string[];
  promptValue: string;
  onSelectChip: (chip: string) => void;
  onPromptChange: (value: string) => void;
  onPromptSubmit: (value: string) => void;
}

export default function CareerPathPanel({
  selectedChip,
  chips,
  promptValue,
  onSelectChip,
  onPromptChange,
  onPromptSubmit,
}: CareerPathPanelProps) {
  const careerPanelRef = useRef<HTMLDivElement>(null);
  const [panelMinHeight, setPanelMinHeight] = useState(
    "min(799px, calc(95vw * 799 / 1128))",
  );

  useEffect(() => {
    const updateHeight = () => {
      if (window.innerWidth >= 1920) {
        // For 1920px+ screens, set to 798px so that after scale(1.135), it becomes ~906px
        setPanelMinHeight("798px");
      } else {
        setPanelMinHeight("min(799px, calc(95vw * 799 / 1128))");
      }
    };

    updateHeight();
    window.addEventListener("resize", updateHeight);
    return () => window.removeEventListener("resize", updateHeight);
  }, []);

  // Scroll animation for career-path-widget-panel
  // Scale from 1 (1128x799) to 1.135 (1280x906) as it comes into view
  const { scrollYProgress: careerPanelProgress } = useScroll({
    target: careerPanelRef,
    offset: ["start end", "start center"],
  });

  const careerPanelScale = useTransform(
    careerPanelProgress,
    [0, 1],
    [1, 1.135],
  );

  return (
    <motion.div
      ref={careerPanelRef}
      className="career-path-widget-panel"
      initial={{ opacity: 0, y: 20, scale: 1 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.3 }}
      style={{
        scale: careerPanelScale,
        transformOrigin: "center center",
        position: "relative",
        marginTop: "140px",
        marginLeft: "auto",
        marginRight: "auto",
        marginBottom: "0px",
        background: "rgba(255, 255, 255, 0.12)",
        backdropFilter: "blur(20px)",
        border: "1px solid F9F9F9",
        borderRadius: "18px",
        padding: "1px",
        width: "min(1128px, 95vw)",
        minHeight: panelMinHeight,
        zIndex: 10,
        boxShadow: "0 4px 10px rgba(0, 0, 0, 0.15)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
      suppressHydrationWarning
    >
      {/* Career Path Widget with Enhanced Glass Background */}
      <div
        className="career-path-graph-container rounded-3xl max-w-7xl mx-auto"
        suppressHydrationWarning
      >
        <CareerPathing selectedChip={selectedChip} />
      </div>

      {/* Integrated pills and prompt bar with enhanced intersection and glass morphism */}
      <motion.div
        className="rounded-3xl z-30 max-w-6xl mx-auto"
        style={{
          scale: 0.9,
          marginTop: "71px",
          marginBottom: "30px",
          padding: "24px",
          paddingTop: "0px",
          overflow: "visible",
        }}
      >
        <PathChips
          chips={chips}
          selectedChip={selectedChip}
          onSelectChip={onSelectChip}
        />

        <PromptBar
          selectedChip={selectedChip}
          value={promptValue}
          onChange={onPromptChange}
          onSubmit={onPromptSubmit}
        />
      </motion.div>
    </motion.div>
  );
}
