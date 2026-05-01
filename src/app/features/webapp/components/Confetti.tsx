"use client";

import React, { useEffect, useRef, useState } from "react";
import Confetti from "react-confetti";

interface ConfettiProps {
  isActive: boolean;
  onComplete?: () => void;
  width?: number;
  height?: number;
}

const ConfettiComponent: React.FC<ConfettiProps> = ({
  isActive,
  onComplete,
  width,
  height,
}) => {
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isActive) {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setDimensions({
          width: width || rect.width || window.innerWidth,
          height: height || rect.height || window.innerHeight,
        });
      } else if (width && height) {
        // Use provided dimensions if container not ready yet
        setDimensions({ width, height });
      }
    }
  }, [isActive, width, height]);

  useEffect(() => {
    if (isActive) {
      // Set timeout to call onComplete after confetti animation
      const timeout = setTimeout(() => {
        onComplete?.();
      }, 3000); // Reduced to 3 seconds for faster completion

      return () => clearTimeout(timeout);
    }
  }, [isActive, onComplete]);

  if (!isActive) return null;

  // Use provided dimensions or fallback to container dimensions
  const confettiWidth = width || dimensions.width || 960;
  const confettiHeight = height || dimensions.height || 480;

  if (confettiWidth === 0 || confettiHeight === 0) return null;

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 pointer-events-none z-50"
    >
      <Confetti
        width={confettiWidth}
        height={confettiHeight}
        numberOfPieces={1500}
        colors={[
          "#46E9D9",
          "#8C72FF",
          "#FF6B6B",
          "#4ECDC4",
          "#45B7D1",
          "#96CEB4",
          "#FFEAA7",
          "#DDA0DD",
        ]}
        gravity={0.3}
        initialVelocityY={20}
        initialVelocityX={15}
        recycle={false}
        run={isActive}
        opacity={1}
      />
    </div>
  );
};

export default ConfettiComponent;
