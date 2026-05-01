"use client";

import React, { useCallback, useRef, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface PathChipsProps {
  chips: string[];
  selectedChip: string;
  onSelectChip: (chip: string) => void;
}

const chipsList = [
  "Physician Assistant",
  "Aesthetic Nurse",
  "Nurse Practitioner",
  "ICU RN",
  "RN",
  "Staff RN",
];

export default function PathChips({
  selectedChip,
  onSelectChip,
}: PathChipsProps) {
  const chipRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const selectedIndex = chipsList.indexOf(selectedChip);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  // Keyboard navigation
  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent, index: number) => {
      switch (event.key) {
        case "ArrowLeft":
          event.preventDefault();
          const prevIndex = index > 0 ? index - 1 : chipsList.length - 1;
          chipRefs.current[prevIndex]?.focus();
          break;
        case "ArrowRight":
          event.preventDefault();
          const nextIndex = index < chipsList.length - 1 ? index + 1 : 0;
          chipRefs.current[nextIndex]?.focus();
          break;
        case "Enter":
        case " ":
          event.preventDefault();
          onSelectChip(chipsList[index] || "");
          break;
      }
    },
    [onSelectChip],
  );

  // Roving tabindex
  useEffect(() => {
    chipRefs.current.forEach((ref, index) => {
      if (ref) ref.tabIndex = index === selectedIndex ? 0 : -1;
    });
  }, [selectedIndex]);

  return (
    <div
      role="tablist"
      aria-label="Career path options"
      className="flex gap-3 justify-center w-full"
      style={{
        paddingTop: "0px",
        paddingBottom: "8px",
        paddingLeft: "8px",
        paddingRight: "8px",
        overflow: "visible",
        flexWrap: "nowrap",
      }}
    >
      {chipsList.map((chip, index) => {
        const isSelected = chip === selectedChip;
        const isHovered = hoveredIndex === index;

        return (
          <div key={chip} style={{ position: "relative" }}>
            <motion.button
              ref={(el) => {
                chipRefs.current[index] = el;
              }}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onSelectChip(chip)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
              role="tab"
              className="rounded-full transition-all duration-200 focus:outline-none"
              style={{
                backgroundColor: isSelected
                  ? "#B4F6F0"
                  : isHovered
                    ? "#CEF6F2"
                    : "#ffffff",
                color: "#001A32",
                border: "1px solid #46E9D9",
                outline: "none",
                fontSize: "16px",
                lineHeight: "auto",
                fontWeight: 600,
                fontFamily: "var(--font-be-vietnam-pro)",
                paddingTop: "12px",
                paddingBottom: "12px",
                paddingLeft: "24px",
                paddingRight: "24px",
                margin: 0,
                boxShadow: "2px 2px 7px 2px rgba(191, 191, 191, 0.25)",
                cursor: "pointer",
              }}
            >
              {chip}
            </motion.button>

            <AnimatePresence>
              {hoveredIndex === index && (
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 5 }}
                  transition={{ duration: 0.15 }}
                  style={{
                    position: "absolute",
                    bottom: "calc(100% + 12px)",
                    left: "50%",
                    width: "175px",
                    height: "31px",
                    backgroundColor: "#253A4D",
                    color: "#FFFFFF",
                    borderRadius: "31px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "12px",
                    fontWeight: 400,
                    whiteSpace: "nowrap",
                    zIndex: 100,
                    pointerEvents: "none",
                    marginLeft: "-87.5px",
                    boxShadow: "2px 2px 7px 2px rgba(191, 191, 191, 0.25)",
                  }}
                >
                  Try Pivotor AI Yourself →
                  <div
                    style={{
                      position: "absolute",
                      bottom: "-6px",
                      left: "50%",
                      marginLeft: "-6px",
                      width: 0,
                      height: 0,
                      borderLeft: "6px solid transparent",
                      borderRight: "6px solid transparent",
                      borderTop: "6px solid #253A4D",
                    }}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
