"use client";

import { Icon } from "./Icon";
import { cn } from "@lib/utils";

// ============ Salary Tag ============

export interface SalaryTagProps {
  /**
   * Salary value in format "###k/yr" or "###/hr" (e.g., "160k/yr", "45/hr")
   * Or legacy format like "145,000" which will be displayed as "{value}K"
   */
  value: string;
  className?: string;
}

export function SalaryTag({ value, className }: SalaryTagProps) {
  // Handle different salary formats:
  // - Already formatted: "160k/yr", "45/hr" -> use as-is
  // - Legacy format with comma: "145,000" -> "145,000K"
  // - Plain number: "160" -> "160k/yr" (default)
  let displayValue = value;

  if (value.includes("/") || value.includes("k/yr") || value.includes("/hr")) {
    // Already has format, use as-is
    displayValue = value;
  } else if (
    value.length > 1 &&
    !value.includes("/") &&
    (value.endsWith("K") || value.endsWith("k"))
  ) {
    // Already has thousands suffix (e.g. "65K" from career-map), append only /yr
    displayValue = `${value}/yr`;
  } else if (value.includes(",")) {
    // Legacy format with comma (e.g., "145,000")
    displayValue = `${value}K`;
  } else {
    // Plain number, default to k/yr format
    displayValue = `${value}k/yr`;
  }

  return (
    <div
      className={cn(
        "inline-flex h-[26px] items-center gap-[2px] border border-[#cbcbcb] rounded-[4px] pr-[6px] pl-[4px] py-[4px]",
        className,
      )}
    >
      <Icon name="dollar" size="sm" className="text-[#4a4a4a] shrink-0" />
      <span className="font-[family-name:var(--font-lexend)] text-[12px] font-normal text-[#4a4a4a] tracking-[-0.48px] leading-none">
        {displayValue}
      </span>
    </div>
  );
}

// ============ Match Percent Tag ============

export interface MatchPercentTagProps {
  /**
   * Match percentage as number (e.g., 78) or string (e.g., "78%")
   */
  value: number | string;
  /**
   * Whether to blur the sensitive data (percentage number)
   */
  blurSensitiveData?: boolean;
  /**
   * Whether to show "Match" label after the percentage
   */
  showLabel?: boolean;
  className?: string;
}

export function MatchPercentTag({
  value,
  blurSensitiveData = false,
  showLabel = true,
  className,
}: MatchPercentTagProps) {
  // Normalize value to number
  const percentValue =
    typeof value === "string" ? value.replace("%", "") : value;
  const displayPercent = `${percentValue}%`;

  return (
    <div
      className={cn(
        "inline-flex h-[26px] items-center gap-[4px] border border-[#cbcbcb] rounded-[4px] px-[6px] py-[4px]",
        className,
      )}
    >
      <Icon name="like" size="sm" className="text-[#4a4a4a] shrink-0" />
      <span className="font-[family-name:var(--font-lexend)] text-[12px] font-normal text-[#4a4a4a] tracking-[-0.48px] leading-none">
        <span
          style={
            blurSensitiveData
              ? { filter: "blur(3px)", display: "inline-block" }
              : undefined
          }
        >
          {displayPercent}
        </span>
        {blurSensitiveData && showLabel ? " " : ""}
        {showLabel && "Match"}
      </span>
    </div>
  );
}

// ============ Time to Role Tag ============

export interface TimeToRoleTagProps {
  /**
   * Time to role value (e.g., "2 years", "3.5 years")
   */
  value: string;
  /**
   * Whether to blur the sensitive data (number only, keeps "years" visible)
   */
  blurSensitiveData?: boolean;
  /**
   * Color variant: "gray" for unauth flow, "purple" for auth flow
   */
  variant?: "gray" | "purple";
  className?: string;
}

export function TimeToRoleTag({
  value,
  blurSensitiveData = false,
  variant = "purple",
  className,
}: TimeToRoleTagProps) {
  const isGray = variant === "gray";

  // Extract the number part for blur logic
  const timeValue = value.replace(/\s*years?$/i, "").trim();

  return (
    <div
      className={cn(
        "inline-flex h-[26px] items-center gap-[4px] rounded-[4px] px-[6px] py-[4px]",
        isGray ? "border border-[#cbcbcb]" : "border border-[#8c72ff]",
        className,
      )}
    >
      <Icon
        name="arrow-target"
        size="sm"
        className={cn("shrink-0", isGray ? "text-[#4a4a4a]" : "text-[#8c72ff]")}
      />
      <span
        className={cn(
          "font-[family-name:var(--font-lexend)] text-[12px] tracking-[-0.48px] leading-none",
          isGray ? "font-normal text-[#4a4a4a]" : "font-medium text-[#8c72ff]",
        )}
      >
        {blurSensitiveData ? (
          <>
            <span style={{ filter: "blur(3px)", display: "inline-block" }}>
              {timeValue}
            </span>
            {" years"}
          </>
        ) : (
          value
        )}
      </span>
    </div>
  );
}

// ============ Faster Tag ============

export interface FasterTagProps {
  /**
   * Text to display (e.g., "2x faster to role")
   */
  value: string;
  className?: string;
}

export function FasterTag({ value, className }: FasterTagProps) {
  return (
    <div
      className={cn(
        "inline-flex h-[26px] items-center gap-[4px] border border-[#8c72ff] rounded-[4px] px-[6px] py-[4px]",
        className,
      )}
    >
      <Icon name="flash" size="xs" className="text-[#8c72ff] shrink-0" />
      <span className="font-[family-name:var(--font-lexend)] text-[12px] font-medium text-[#8c72ff] tracking-[-0.48px] leading-[1.2]">
        {value}
      </span>
    </div>
  );
}

// ============ Avg Time to Role Tag ============

export interface AvgTimeToRoleTagProps {
  /**
   * Average time to role value (e.g., "4 Years")
   */
  value: string;
  className?: string;
}

export function AvgTimeToRoleTag({ value, className }: AvgTimeToRoleTagProps) {
  return (
    <div
      className={cn(
        "inline-flex h-[26px] items-center gap-[4px] bg-[#f4f4f4] rounded-[4px] px-[6px] py-[4px]",
        className,
      )}
    >
      <Icon name="users" size="xs" className="text-[#4a4a4a] shrink-0" />
      <span className="font-[family-name:var(--font-lexend)] text-[12px] font-normal text-[#4a4a4a] tracking-[-0.48px] leading-none">
        avg ≈ {value}
      </span>
    </div>
  );
}
