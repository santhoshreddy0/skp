"use client";

import React, { useMemo, useState, useEffect } from "react";
import Image from "next/image";

interface CareerPathingProps {
  selectedChip: string;
}

// Career path data mapping pills to SVG types
const pathData = {
  // Vertical pathways (2 pills) - Physician Assistant path
  "Physician Assistant": {
    type: "vertical",
    svgPath: "/PhysicianAssistant-VerticalPath.svg",
    color: "#46E9D9",
    nodes: [],
  },
  "Aesthetic Nurse": {
    type: "vertical",
    svgPath: "/AestheticNurse-VerticalPath.svg",
    color: "#46E9D9",
    nodes: [],
  },
  // Lateral pathways (2 pills) - Nurse Practitioner path
  "Nurse Practitioner": {
    type: "lateral",
    svgPath: "/NursePractitioner-LateralPath.svg",
    color: "#46E9D9",
    nodes: [],
  },
  "ICU RN": {
    type: "lateral",
    svgPath: "/ICURN-LateralPath.svg",
    color: "#46E9D9",
    nodes: [],
  },
  // Alternate pathways (2 pills) - Registered Nurse path
  RN: {
    type: "alternate",
    svgPath: "/RegisteredNurse-AlternatePath.svg",
    color: "#46E9D9",
    nodes: [],
  },
  "Staff RN": {
    type: "alternate",
    svgPath: "/StaffRN-AlternatePath.svg",
    color: "#46E9D9",
    nodes: [],
  },
};

export default function CareerPathing({ selectedChip }: CareerPathingProps) {
  const [isLargeScreen, setIsLargeScreen] = useState(false);

  useEffect(() => {
    const checkScreenSize = () => {
      setIsLargeScreen(window.innerWidth >= 1920);
    };

    // Initial check
    checkScreenSize();

    // Listen for window resize
    window.addEventListener("resize", checkScreenSize);
    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);

  const currentPath = useMemo(
    () =>
      pathData[selectedChip as keyof typeof pathData] ||
      pathData["Physician Assistant"],
    [selectedChip],
  );

  // Define dimensions for all pathway types (unified size)
  const getDimensions = () => {
    // Scale factor to compensate for panel scale animation (1.135) on large screens
    const scaleFactor = isLargeScreen ? 1 / 1.135 : 1;

    // Use consistent dimensions for all pathway types (enlarged)
    return {
      width: Math.round(1100 * scaleFactor),
      height: Math.round(680 * scaleFactor),
    };
  };

  const dimensions = getDimensions();

  return (
    <div
      className="relative w-full h-full flex items-center justify-center"
      suppressHydrationWarning
    >
      {/* SVG centered */}
      <div
        style={{
          width: `${dimensions.width}px`,
          height: `${dimensions.height}px`,
          maxWidth: `${dimensions.width}px`,
          maxHeight: `${dimensions.height}px`,
          overflow: "visible",
          flexShrink: 0,
          position: "relative",
        }}
      >
        {/* Main SVG with smooth transition */}
        <img
          key={currentPath.svgPath}
          src={currentPath.svgPath}
          alt={`${currentPath.type} pathway`}
          style={{
            width: `${dimensions.width}px`,
            height: `${dimensions.height}px`,
            display: "block",
            position: "relative",
            zIndex: 2,
            opacity: 0.9,
            margin: 0,
            padding: 0,
            border: "none",
          }}
          loading="lazy"
          decoding="async"
        />
      </div>
    </div>
  );
}
