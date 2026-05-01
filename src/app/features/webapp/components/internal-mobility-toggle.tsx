"use client";

import * as React from "react";
import { useState } from "react";
import { Icon } from "@components/ui/Icon";
import { cn } from "@lib/utils";
import Image from "next/image";

interface OrganizationDetails {
  department?: string;
  team?: string;
  facility?: string;
  state?: string;
}

interface InternalMobilityToggleProps {
  className?: string;
  organizationName?: string;
  organizationLogo?: string;
  organizationDetails?: OrganizationDetails;
  onToggleChange?: (enabled: boolean) => void;
}

export function InternalMobilityToggle({
  className,
  organizationName = "Stanford Healthcare, Fremont",
  organizationLogo,
  organizationDetails = {
    department: "Department Name",
    team: "Team Name",
    facility: "Hospital - Acute Care",
    state: "California",
  },
  onToggleChange,
}: InternalMobilityToggleProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isEnabled, setIsEnabled] = useState(false);

  const handleToggleChange = (checked: boolean) => {
    setIsEnabled(checked);
    onToggleChange?.(checked);
  };

  // Background classes based on state
  const backgroundClasses = isEnabled
    ? "bg-gradient-to-b from-navy-900 to-navy-700 via-navy-700 via-40%"
    : "bg-[rgba(213,217,221,0.2)]";

  // Text color classes based on state
  const textColorClasses = isEnabled ? "text-white" : "text-text-tertiary";
  const labelTextColorClasses = isEnabled ? "text-white" : "text-text-tertiary";
  const detailLabelColorClasses = isEnabled
    ? "text-neutral-300"
    : "text-text-tertiary";

  return (
    <div
      className={cn(
        "fixed top-[52px] right-8 rounded-[10px] shadow-[0px_0px_4px_0px_rgba(0,0,0,0.25)] w-[256px]",
        backgroundClasses,
        "overflow-hidden z-[9999] -translate-y-[38px]",
        className,
      )}
    >
      <div className="flex flex-col px-2 py-2">
        {/* Header with Organization Name and Dropdown */}
        <div className="flex items-center justify-between w-full h-6">
          <div className="box-border flex gap-[6px] items-center p-0 relative flex-1">
            {/* Organization Logo */}
            <div className="flex gap-[10px] items-center relative size-[24px] shrink-0">
              <div
                className={cn(
                  "h-full min-h-px min-w-px relative rounded-[28px] shrink-0",
                  "shadow-[2px_2px_7px_2px_rgba(191,191,191,0.25)]",
                  isEnabled && "bg-white",
                )}
              >
                {organizationLogo ? (
                  <Image
                    src={organizationLogo}
                    alt="Organization logo"
                    width={24}
                    height={24}
                    className={cn(
                      "absolute inset-0 object-cover pointer-events-none rounded-[28px] size-full",
                      !isEnabled && "opacity-50",
                    )}
                  />
                ) : (
                  <div
                    className={cn(
                      "size-full rounded-[28px] bg-neutral-300",
                      isEnabled && "bg-white",
                    )}
                  />
                )}
              </div>
            </div>

            {/* Organization Name */}
            <div
              className={cn(
                "flex flex-col font-[family-name:var(--font-be-vietnam-pro)] font-semibold justify-center leading-[0] not-italic relative shrink-0 text-[12px] whitespace-nowrap",
                textColorClasses,
              )}
            >
              {organizationName}
            </div>
          </div>

          {/* Dropdown Chevron - Clickable */}
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center justify-center relative shrink-0 p-1 mb-1 cursor-pointer hover:opacity-80 transition-opacity"
            aria-label="Toggle organization details"
            aria-expanded={isExpanded}
          >
            <div
              className={cn(
                "flex-none transition-transform duration-300 ease-in-out",
                isExpanded ? "rotate-180" : "rotate-0",
              )}
            >
              <Icon
                name="chevron-down"
                width={16}
                height={8}
                className={cn(textColorClasses)}
              />
            </div>
          </button>
        </div>

        {/* Expanded Content Container - Smooth height animation */}
        <div
          className={cn(
            "overflow-hidden transition-all duration-300 ease-in-out",
            isExpanded
              ? "max-h-[172px] opacity-100 py-4 px-1"
              : "max-h-0 opacity-0 mt-0",
          )}
        >
          <div className="overflow-hidden">
            <div className={cn("grid grid-cols-[2fr_1fr] gap-y-2 w-full p-1")}>
              {/* Department */}
              <div className="flex flex-col gap-0.5">
                <div
                  className={cn(
                    "text-[10px] font-[family-name:var(--font-be-vietnam-pro)] font-light leading-tight",
                    detailLabelColorClasses,
                  )}
                >
                  Department
                </div>
                <div
                  className={cn(
                    "text-[12px] font-[family-name:var(--font-be-vietnam-pro)] font-normal leading-tight",
                    labelTextColorClasses,
                  )}
                >
                  {organizationDetails.department}
                </div>
              </div>

              {/* Team */}
              <div className="flex flex-col gap-0.5">
                <div
                  className={cn(
                    "text-[10px] font-[family-name:var(--font-be-vietnam-pro)] font-light leading-tight",
                    detailLabelColorClasses,
                  )}
                >
                  Team
                </div>
                <div
                  className={cn(
                    "text-[12px] font-[family-name:var(--font-be-vietnam-pro)] font-normal leading-tight",
                    labelTextColorClasses,
                  )}
                >
                  {organizationDetails.team}
                </div>
              </div>

              {/* Facility */}
              <div className="flex flex-col gap-0.5">
                <div
                  className={cn(
                    "text-[10px] font-[family-name:var(--font-be-vietnam-pro)] font-light leading-tight whitespace-nowrap",
                    detailLabelColorClasses,
                  )}
                >
                  Facility
                </div>
                <div
                  className={cn(
                    "text-[12px] font-[family-name:var(--font-be-vietnam-pro)] font-normal leading-tight",
                    labelTextColorClasses,
                  )}
                >
                  {organizationDetails.facility}
                </div>
              </div>

              {/* State */}
              <div className="flex flex-col gap-0.5">
                <div
                  className={cn(
                    "text-[10px] font-[family-name:var(--font-be-vietnam-pro)] font-light leading-tight",
                    detailLabelColorClasses,
                  )}
                >
                  State
                </div>
                <div
                  className={cn(
                    "text-[12px] font-[family-name:var(--font-be-vietnam-pro)] font-normal leading-tight",
                    labelTextColorClasses,
                  )}
                >
                  {organizationDetails.state}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Toggle Switch Section - Always visible at bottom */}
        <div
          className={cn(
            "flex items-center justify-end gap-1.5 w-full transition-all duration-300 ease-in-out",
          )}
        >
          {isExpanded && isEnabled ? (
            // Expanded on state: text and toggle are separate
            <>
              {/* Toggle Label - positioned on left */}
              <div
                className={cn(
                  "flex flex-col font-[family-name:var(--font-be-vietnam-pro)] font-normal justify-center leading-[0] not-italic text-[12px] tracking-[-0.48px] whitespace-nowrap",
                  labelTextColorClasses,
                )}
              >
                View internal jobs
              </div>
              {/* Toggle Switch - positioned on right, aligned with chevron */}
              <div className="bg-transparent border-0 h-[24px] relative shrink-0 w-[53px]">
                <div
                  className={cn(
                    "absolute h-[24px] left-0 rounded-[9999px] top-0 w-[53px] transition-colors duration-200",
                    "bg-[#46e9d9]",
                  )}
                >
                  <button
                    className="absolute bg-white block border-0 cursor-pointer rounded-[9999px] size-[20px] top-[2px] left-[31px] transition-transform duration-200"
                    onClick={() => handleToggleChange(!isEnabled)}
                    aria-label="Turn off internal jobs"
                  />
                </div>
                <p className="absolute font-[family-name:var(--font-lexend)] font-medium leading-[normal] left-[calc(50%+-18.5px)] text-text-tertiary text-[12px] top-[calc(50%+-8px)]">
                  On
                </p>
              </div>
            </>
          ) : (
            // Collapsed state or expanded off state: text and toggle together, aligned right
            <>
              {/* Toggle Label */}
              <div
                className={cn(
                  "flex flex-col font-[family-name:var(--font-be-vietnam-pro)] font-normal justify-center leading-[0] not-italic relative shrink-0 text-[12px] tracking-[-0.48px] whitespace-nowrap",
                  labelTextColorClasses,
                )}
              >
                View internal jobs
              </div>

              {/* Toggle Switch */}
              <div className="bg-transparent border-0 h-[24px] relative shrink-0 w-[53px]">
                <div
                  className={cn(
                    "absolute h-[24px] left-0 rounded-[9999px] top-0 w-[53px] transition-colors duration-200",
                    isEnabled ? "bg-[#46e9d9]" : "bg-gray-200",
                  )}
                >
                  <button
                    className={cn(
                      "absolute bg-white block border-0 cursor-pointer rounded-[9999px] size-[20px] top-[2px] transition-transform duration-200",
                      isEnabled ? "left-[31px]" : "left-[2px]",
                    )}
                    onClick={() => handleToggleChange(!isEnabled)}
                    aria-label={
                      isEnabled
                        ? "Turn off internal jobs"
                        : "Turn on internal jobs"
                    }
                  />
                </div>
                {/* Toggle Label Text */}
                <p
                  className={cn(
                    "absolute font-[family-name:var(--font-lexend)] font-medium leading-[normal] text-[12px] top-[calc(50%+-8px)] text-text-tertiary",
                    isEnabled
                      ? "left-[calc(50%+-18.5px)]"
                      : "left-[calc(50%+-0.5px)]",
                  )}
                >
                  {isEnabled ? "On" : "Off"}
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default InternalMobilityToggle;
