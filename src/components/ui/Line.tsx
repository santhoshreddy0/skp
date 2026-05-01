"use client";

import React from "react";
import Image from "next/image";
import { cn } from "@lib/utils";

export interface LineProps {
  variant?:
    | "green"
    | "yellow"
    | "blue"
    | "green-highlight"
    | "yellow-highlight"
    | "blue-highlight"
    | "dashed";
  className?: string;
  width?: number;
  height?: number;
}

export function Line({
  variant = "green",
  className,
  width,
  height,
  ...props
}: LineProps) {
  const baseClasses = "relative";

  // Green Highlight Line (from SVG)
  if (variant === "green-highlight") {
    return (
      <div
        className={cn(baseClasses, className)}
        style={{ width: width || 300, height: height || 200 }}
        {...props}
      >
        <Image
          src="/Highlight line Green.svg"
          alt="Green Highlight Line"
          width={width || 300}
          height={height || 200}
          className="w-full h-full object-contain"
          unoptimized
        />
      </div>
    );
  }

  // Green Line (simple version)
  if (variant === "green") {
    return (
      <div
        className={cn(baseClasses, className)}
        style={{ width: width || 300, height: height || 200 }}
        {...props}
      >
        <Image
          src="/Line Green.png"
          alt="Green Line"
          width={width || 300}
          height={height || 200}
          className="w-full h-full object-contain"
          unoptimized
        />
      </div>
    );
  }

  // Yellow Line (simple version)
  if (variant === "yellow") {
    return (
      <div
        className={cn(baseClasses, className)}
        style={{ width: width || 300, height: height || 150 }}
        {...props}
      >
        <Image
          src="/Line Yellow.png"
          alt="Yellow Line"
          width={width || 300}
          height={height || 150}
          className="w-full h-full object-contain"
          unoptimized
        />
      </div>
    );
  }

  // Blue Line (simple version)
  if (variant === "blue") {
    return (
      <div
        className={cn(baseClasses, className)}
        style={{ width: width || 300, height: height || 180 }}
        {...props}
      >
        <Image
          src="/Line Blue.png"
          alt="Blue Line"
          width={width || 300}
          height={height || 180}
          className="w-full h-full object-contain"
          unoptimized
        />
      </div>
    );
  }

  // Yellow Highlight Line
  if (variant === "yellow-highlight") {
    return (
      <div
        className={cn(baseClasses, className)}
        style={{ width: width || 300, height: height || 200 }}
        {...props}
      >
        <Image
          src="/Highlight line Yellow.png"
          alt="Yellow Highlight Line"
          width={width || 300}
          height={height || 200}
          className="w-full h-full object-contain"
          unoptimized
        />
      </div>
    );
  }

  // Blue Highlight Line
  if (variant === "blue-highlight") {
    return (
      <div
        className={cn(baseClasses, className)}
        style={{ width: width || 300, height: height || 200 }}
        {...props}
      >
        <Image
          src="/Highlight line Blue.png"
          alt="Blue Highlight Line"
          width={width || 300}
          height={height || 200}
          className="w-full h-full object-contain"
          unoptimized
        />
      </div>
    );
  }

  // Dashed Line Component
  if (variant === "dashed") {
    return (
      <div
        className={cn(baseClasses, className)}
        style={{ width: width || 200, height: height || 2 }}
        {...props}
      >
        <svg
          width={width || 200}
          height={height || 2}
          viewBox={`0 0 ${width || 200} ${height || 2}`}
          fill="none"
          className="w-full h-full"
        >
          <line
            x1="0"
            y1="1"
            x2={width || 200}
            y2="1"
            stroke="#A3A3A3"
            strokeWidth="2"
            strokeDasharray="5 5"
          />
        </svg>
      </div>
    );
  }

  return null;
}
