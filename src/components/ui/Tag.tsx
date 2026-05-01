"use client";

import React, { useState } from "react";

// Basic Tag Component
export function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-block rounded bg-black/5 px-2 py-0.5 text-xs">
      {children}
    </span>
  );
}

// Checkmark Icon Component
const CheckIcon = ({ size = "sm" }: { size?: "sm" | "lg" }) => {
  // sm: 11.25px icon in 12px container; lg: 18.75px icon in 20px container
  const sizeMap = {
    sm: { width: 11, height: 11, strokeWidth: 1.2 },
    lg: { width: 14, height: 14, strokeWidth: 1.5 },
  };

  const { width, height, strokeWidth } = sizeMap[size];

  return (
    <svg width={width} height={height} viewBox="0 0 12 12" fill="none">
      <path
        d="M2 6L5 9L10 3"
        stroke="white"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

// Close/Delete Button Component for hover state - red circle with minus icon on gray background
const CloseButton = ({
  onClick,
}: {
  onClick: (e: React.MouseEvent) => void;
}) => (
  <button
    onClick={onClick}
    className="absolute -top-[10px] -right-[10px] w-[20px] h-[20px] bg-[#EFEFEF] rounded-full flex items-center justify-center z-10 hover:opacity-80 transition-opacity"
    aria-label="Remove skill"
  >
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      {/* Red circle outline */}
      <circle
        cx="7"
        cy="7"
        r="6"
        stroke="#EF4444"
        strokeWidth="1.2"
        fill="white"
      />
      {/* Minus/dash icon */}
      <path
        d="M4.5 7H9.5"
        stroke="#EF4444"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  </button>
);

// Skill Tag Props
interface SkillTagProps {
  skill: string;
  size?: "sm" | "lg";
  showCheck?: boolean;
  className?: string;
  onDelete?: (skill: string) => void;
}

/**
 * SkillTag Component
 *
 * A purple-themed tag component for displaying skills with a checkmark.
 *
 * @param skill - The skill text to display
 * @param size - Size variant: "sm" (small) or "lg" (large)
 * @param showCheck - Whether to show the checkmark icon (default: true)
 * @param className - Additional CSS classes
 * @param onDelete - Optional callback when delete button is clicked (enables hover delete state)
 *
 * Usage:
 * - sm: For work experience transferable skills (12px text, compact)
 * - lg: For My Skills section (14px text, fixed width 232px)
 */
export function SkillTag({
  skill,
  size = "sm",
  showCheck = true,
  className = "",
  onDelete,
}: SkillTagProps) {
  const [isHovered, setIsHovered] = useState(false);

  // Size-based styles matching Figma exactly (sm = compact, lg = large)
  const sizeStyles = {
    sm: {
      // Work Experience Transferable Skills
      // px-[15px] py-[8px], rounded-[4.455px], gap-[10px]
      // text: 12px, checkmark: 12px circle
      container: "gap-[10px] px-[15px] py-[8px] rounded-[4.455px]",
      text: "text-[12px]",
      checkContainer: "w-[12px] h-[12px] p-[0.375px]",
      checkSize: "sm" as const,
    },
    lg: {
      // Resume My Skills
      // px-[12px] py-[10px], rounded-[4.994px], justify-between, w-[220px] on hover
      // text: 14px, checkmark: 20px circle
      container:
        "justify-between px-[12px] py-[10px] rounded-[4.994px] w-[220px]",
      text: "text-[14px]",
      checkContainer: "w-[20px] h-[20px]",
      checkSize: "lg" as const,
    },
  };

  const styles = sizeStyles[size];
  const canDelete = !!onDelete;
  const showDeleteButton = canDelete && isHovered;

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onDelete) {
      onDelete(skill);
    }
  };

  return (
    <div
      className={`
        flex items-center bg-[#EDE9FF] relative transition-all duration-200
        ${styles.container}
        ${canDelete ? "cursor-pointer" : ""}
        ${showDeleteButton ? "border border-[#CBCBCB]" : "border border-transparent"}
        ${className}
      `}
      onMouseEnter={() => canDelete && setIsHovered(true)}
      onMouseLeave={() => canDelete && setIsHovered(false)}
    >
      <span
        className={`font-medium text-[#4E3AA6] font-[family-name:var(--font-be-vietnam-pro)] leading-[1.2] ${styles.text}`}
      >
        {skill}
      </span>

      {/* Checkmark - always visible when showCheck is true */}
      {showCheck && (
        <div
          className={`${styles.checkContainer} bg-[#8C72FF] rounded-full flex items-center justify-center flex-shrink-0`}
        >
          <CheckIcon size={styles.checkSize} />
        </div>
      )}

      {/* Delete button - positioned at top-right outside the tag, visible on hover */}
      {showDeleteButton && <CloseButton onClick={handleDelete} />}
    </div>
  );
}

export default Tag;
