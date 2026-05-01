"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { DeviceType } from "@lib/deviceDetection";
import "../styles/ToggleBar.css";

interface ToggleBarProps {
  defaultOption?: "hire" | "get-hired";
  onToggle?: (option: "hire" | "get-hired") => void;
  deviceType?: DeviceType;
}

export default function ToggleBar({
  defaultOption = "get-hired",
  onToggle,
  deviceType = "desktop",
}: ToggleBarProps) {
  const [selected, setSelected] = useState<"hire" | "get-hired">(defaultOption);
  const hireRef = useRef<HTMLButtonElement>(null);
  const getHiredRef = useRef<HTMLButtonElement>(null);
  const [sliderStyle, setSliderStyle] = useState({ left: 0, width: 0 });

  const handleToggle = (option: "hire" | "get-hired") => {
    setSelected(option);
    onToggle?.(option);
  };

  useEffect(() => {
    const updateSlider = () => {
      const activeButton =
        selected === "hire" ? hireRef.current : getHiredRef.current;
      if (activeButton) {
        setSliderStyle({
          left: activeButton.offsetLeft,
          width: activeButton.offsetWidth,
        });
      }
    };

    updateSlider();
    window.addEventListener("resize", updateSlider);
    return () => window.removeEventListener("resize", updateSlider);
  }, [selected]);

  const isMobile = deviceType === "mobile";

  return (
    <div className={`toggle-bar-wrapper ${isMobile ? "mobile-device" : ""}`}>
      <div className="toggle-bar-container">
        <motion.div
          className="toggle-slider"
          animate={sliderStyle}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
        />
        <button
          ref={hireRef}
          className={`toggle-option ${selected === "hire" ? "active" : ""}`}
          onClick={() => handleToggle("hire")}
        >
          Hire
        </button>
        <button
          ref={getHiredRef}
          className={`toggle-option ${selected === "get-hired" ? "active" : ""}`}
          onClick={() => handleToggle("get-hired")}
        >
          Get Hired
        </button>
      </div>
    </div>
  );
}
