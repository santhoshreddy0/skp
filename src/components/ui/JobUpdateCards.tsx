"use client";

import {
  forwardRef,
  HTMLAttributes,
  Fragment,
  useRef,
  useState,
  useEffect,
} from "react";
import Image from "next/image";
import { Icon } from "./Icon";
import { cn } from "@lib/utils";

type BannerTone = "green" | "blue" | "yellow";

export type BetterMatchOption =
  | "not-right-specialty"
  | "shift-doesnt-work"
  | "pay-too-low"
  | "location-not-ideal"
  | "something-else";

export interface JobUpdateCardProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "onClick"
> {
  variant?: "match" | "saved" | "applied";
  size?: "desktop" | "laptop";
  updateTitle: string;
  updateSalary?: string;
  updateMatch?: number;
  updateCertificate?: string;
  updateLocation?: string;
  updateMessage?: string;
  appliedTime?: string;
  appliedPosition?: "Top" | "Regular";
  appliedState?: "Default" | "Hover/Selected";
  isHovered?: boolean;
  onUpdateAction?: () => void;
  updateActionLabel?: string;
  onRemove?: () => void;
  onExpand?: () => void;
  onDropdownSelect?: (option: BetterMatchOption) => void;
  bannerTone?: BannerTone;
  isApplied?: boolean;
  className?: string;
  onClick?: () => void;
}

export const JobUpdateCard = forwardRef<
  HTMLDivElement | HTMLButtonElement,
  JobUpdateCardProps
>(
  (
    {
      variant = "match",
      size = "desktop",
      updateTitle,
      updateSalary,
      updateMatch,
      updateLocation,
      updateMessage,
      appliedTime,
      appliedPosition = "Top",
      appliedState = "Default",
      isHovered = false,
      onUpdateAction,
      updateActionLabel,
      onRemove,
      onExpand,
      onDropdownSelect,
      bannerTone = "green",
      isApplied = false,
      className = "",
      ...props
    },
    ref,
  ) => {
    const isLaptop = size === "laptop";

    // Hooks must be called unconditionally at the top level
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [selectedOption, setSelectedOption] =
      useState<BetterMatchOption | null>(null);
    const dropdownButtonRef = useRef<HTMLButtonElement>(null);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Close dropdown when clicking outside - only active for match variant
    useEffect(() => {
      if (variant !== "match") return; // Early return if not match variant

      const handleClickOutside = (event: MouseEvent) => {
        if (
          dropdownButtonRef.current &&
          dropdownRef.current &&
          !dropdownButtonRef.current.contains(event.target as Node) &&
          !dropdownRef.current.contains(event.target as Node)
        ) {
          setIsDropdownOpen(false);
        }
      };

      if (isDropdownOpen) {
        document.addEventListener("mousedown", handleClickOutside);
      }

      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
      };
    }, [isDropdownOpen, variant]);

    const handleOptionSelect = (option: BetterMatchOption) => {
      setSelectedOption(option);
      setIsDropdownOpen(false);
      // Call the callback if provided (for match variant)
      if (variant === "match" && onDropdownSelect) {
        console.log("Calling onDropdownSelect with option:", option);
        onDropdownSelect(option);
      }
    };

    /* ======================================
       JOB UPDATE MATCH CARD
    ====================================== */
    if (variant === "match") {
      return (
        <div
          ref={ref as React.Ref<HTMLDivElement>}
          className={cn(
            "relative overflow-visible rounded-[10px] bg-white border border-[#d9d9d9] shadow-[1px_1px_8px_2px_rgba(191,191,191,0.4)]",
            isLaptop ? "w-[1208px]" : "w-[1615px]",
            className,
          )}
          {...props}
        >
          {/* Left border - 8px purple for desktop, matches Figma */}
          <div
            className={cn(
              "absolute left-0 top-0 h-full bg-[#8C72FF] rounded-l-[10px]",
              isLaptop ? "w-[8px]" : "w-[8px]",
            )}
          />

          {/* Smart match bar - exact Figma specs */}
          <div
            className={cn(
              "bg-[#e8e3ff] px-[24px] flex items-center justify-between rounded-tl-[10px] rounded-tr-[10px]",
              isLaptop ? "py-[8px]" : "py-[12px]",
            )}
          >
            <div className="flex items-center gap-[8px]">
              <Image
                src="/Talena-AI-Icon.svg"
                alt="Smart match"
                width={24}
                height={24}
                className="flex-shrink-0"
                unoptimized
              />
              <p
                className="text-[#4e3aa6] text-[14px] font-medium leading-[1.2]"
                style={{ fontFamily: "var(--font-lexend), sans-serif" }}
              >
                {updateMessage ||
                  "Smart matches curated for you based on your location input in "}
                {updateMessage ? null : (
                  <span className="font-extrabold">my preferences</span>
                )}
                {updateMessage ? null : "."}
              </p>
            </div>
            <div
              className="relative shrink-0 size-[24px] cursor-pointer hover:opacity-70 transition-opacity flex items-center justify-center"
              onClick={(e) => {
                e.stopPropagation();
                onExpand?.();
              }}
            >
              <Icon name="arrow-outward" width={17.1568} height={17.1575} />
            </div>
          </div>

          {/* Match content - exact Figma specs */}
          <div
            className={cn(
              "bg-white pl-[48px] pr-[28px] rounded-bl-[10px] rounded-br-[10px]",
              isLaptop ? "py-[24px]" : "py-[28px]",
            )}
          >
            <div
              className={cn(
                "flex items-center justify-between",
                isLaptop ? "gap-[25px]" : "gap-[24px]",
              )}
            >
              <div className="flex flex-[1_0_0] flex-col gap-[12px] items-start min-w-0">
                <p
                  className={cn(
                    "font-bold text-[#001a32] leading-normal",
                    isLaptop ? "text-[16px]" : "text-[20px]",
                  )}
                  style={{ fontFamily: "var(--font-lexend), sans-serif" }}
                >
                  {updateTitle}
                </p>
                <div className="flex gap-[8px] items-center">
                  {updateSalary && (
                    <div className="bg-white border-[#cbcbcb] border-[0.5px] border-solid flex gap-[4px] h-[26px] items-center px-[6px] py-[4px] rounded-[4px]">
                      <div className="relative shrink-0 size-[18px] overflow-clip flex items-center justify-center">
                        <Icon
                          name="wallet"
                          width={7.125}
                          height={13.125}
                          className="flex-shrink-0"
                        />
                      </div>
                      <span
                        className="text-[12px] font-normal text-[#4a4a4a] tracking-[-0.48px]"
                        style={{ fontFamily: "var(--font-lexend), sans-serif" }}
                      >
                        {updateSalary}
                      </span>
                    </div>
                  )}
                  {updateMatch && (
                    <div className="bg-white border-[#cbcbcb] border-[0.5px] border-solid flex gap-[4px] h-[26px] items-center px-[6px] py-[4px] rounded-[4px]">
                      <div className="relative shrink-0 size-[18px] overflow-clip flex items-center justify-center">
                        <Icon
                          name="like"
                          width={14.7148}
                          height={12.8666}
                          className="flex-shrink-0"
                        />
                      </div>
                      <span
                        className="text-[12px] font-normal text-[#4a4a4a] tracking-[-0.48px]"
                        style={{ fontFamily: "var(--font-lexend), sans-serif" }}
                      >
                        {updateMatch}% Match
                      </span>
                    </div>
                  )}
                  {updateLocation && (
                    <div className="bg-white border-[#cbcbcb] border-[0.5px] border-solid flex gap-[4px] h-[26px] items-center px-[6px] py-[4px] rounded-[4px]">
                      <div className="relative shrink-0 size-[18px] overflow-clip flex items-center justify-center">
                        <Icon
                          name="location"
                          width={13.5}
                          height={14.7644}
                          className="flex-shrink-0"
                        />
                      </div>
                      <span
                        className="text-[12px] font-normal text-[#4a4a4a] tracking-[-0.48px]"
                        style={{ fontFamily: "var(--font-lexend), sans-serif" }}
                      >
                        {updateLocation}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div
                className={cn(
                  "relative flex gap-[16px]",
                  isLaptop ? "h-[44px] items-start" : "items-center",
                )}
              >
                <div className="relative overflow-visible">
                  <button
                    ref={dropdownButtonRef}
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    className={cn(
                      "flex items-center justify-between rounded-[36px] bg-[#f4f4f4] text-[#001a32] font-semibold hover:bg-[#f4f4f4]/80 transition-colors px-[16px]",
                      isLaptop
                        ? "h-[44px] w-[240px] text-[14px]"
                        : "h-[44px] w-[240px] text-[14px]",
                    )}
                    style={{ fontFamily: "var(--font-lexend), sans-serif" }}
                  >
                    <span className="flex-1 text-center leading-[1.2]">
                      Need a better match?
                    </span>
                    <Icon
                      name="chevron-down"
                      width={16}
                      height={8}
                      className={cn(
                        "flex-shrink-0 transition-transform duration-300 ease-in-out",
                        isDropdownOpen && "rotate-180",
                      )}
                    />
                  </button>
                  {/* Better Match Dropdown */}
                  {isDropdownOpen && (
                    <div
                      ref={dropdownRef}
                      className="absolute top-full left-0 mt-[8px] z-50"
                    >
                      <BetterMatchDropdown
                        selectedOption={selectedOption}
                        onOptionSelect={handleOptionSelect}
                      />
                    </div>
                  )}
                </div>
                <button
                  onClick={onUpdateAction}
                  disabled={isApplied}
                  className={cn(
                    "flex items-center justify-center rounded-[35px] font-medium transition-colors",
                    isApplied
                      ? "bg-[#e0e0e0] text-[#6e6e6e] cursor-not-allowed"
                      : "bg-white border border-[#46e9d9] border-solid text-[#001a32] hover:bg-[#46e9d9]/10 cursor-pointer",
                    isLaptop
                      ? "h-[44px] w-[130px] text-[14px] px-[45px]"
                      : "h-[44px] w-[130px] text-[14px] px-[45px]",
                  )}
                  style={{ fontFamily: "var(--font-lexend), sans-serif" }}
                >
                  {isApplied ? "Applied" : updateActionLabel || "Apply"}
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    /* ======================================
       JOB UPDATE SAVED CARD
       Based on Figma design: node-id 126:12482
    ====================================== */
    if (variant === "saved") {
      // Map bannerTone to exact Figma colors (from Figma node analysis)
      const borderColor =
        bannerTone === "green"
          ? "#9CBB8F" // rgb(156, 187, 143)
          : bannerTone === "yellow"
            ? "#EBC04C" // rgb(235, 204, 76)
            : bannerTone === "blue"
              ? "#8CB5E1" // rgb(140, 181, 225)
              : "#9CBB8F";

      return (
        <div
          ref={ref as React.Ref<HTMLDivElement>}
          className={cn(
            "relative h-[171px]",
            isLaptop ? "w-[594px]" : "w-[801px]",
            className,
          )}
          {...props}
        >
          {/* Left border - 8px for both laptop and desktop with color variants */}
          <div
            className={cn(
              "absolute left-0 top-0 z-10 h-[171px] rounded-l-[10px] w-[8px]",
            )}
            style={{ backgroundColor: borderColor }}
          />

          {/* Card container - exact Figma specs */}
          <div
            className={cn(
              "absolute inset-0 z-0 bg-white border border-[#d9d9d9] rounded-[10px] shadow-[1px_1px_8px_2px_rgba(191,191,191,0.4)] py-0",
              isLaptop
                ? "px-[48px] flex flex-col items-start justify-center"
                : "px-[48px] flex items-center justify-center",
            )}
          >
            <div
              className={cn(
                "flex flex-[1_0_0] flex-col items-start min-w-0",
                isLaptop
                  ? "gap-[24px] justify-center px-0 py-[24px]"
                  : "gap-[24px] justify-center px-0 py-[24px]",
              )}
            >
              <div className="flex flex-col gap-[8px] items-start w-full">
                <p
                  className={cn(
                    "font-bold text-[#001a32] leading-normal w-full",
                    isLaptop ? "text-[16px]" : "text-[20px]",
                  )}
                  style={{ fontFamily: "var(--font-lexend), sans-serif" }}
                >
                  {updateTitle}
                </p>
                <div className="flex gap-[8px] items-center">
                  {updateSalary && (
                    <div className="bg-white border-[#cbcbcb] border-[0.5px] border-solid flex gap-[4px] h-[26px] items-center justify-center px-[6px] py-[4px] rounded-[4px]">
                      <div className="relative shrink-0 size-[18px] overflow-clip flex items-center justify-center">
                        <Icon name="wallet" width={7.125} height={13.125} />
                      </div>
                      <span
                        className="text-[12px] font-normal text-[#4a4a4a] tracking-[-0.48px]"
                        style={{ fontFamily: "var(--font-lexend), sans-serif" }}
                      >
                        {updateSalary}
                      </span>
                    </div>
                  )}
                  {updateMatch && (
                    <div className="bg-white border-[#cbcbcb] border-[0.5px] border-solid flex gap-[4px] h-[26px] items-center justify-center px-[6px] py-[4px] rounded-[4px]">
                      <div className="relative shrink-0 size-[18px] overflow-clip flex items-center justify-center">
                        <Icon name="like" width={14.7148} height={12.8666} />
                      </div>
                      <span
                        className="text-[12px] font-normal text-[#4a4a4a] tracking-[-0.48px]"
                        style={{ fontFamily: "var(--font-lexend), sans-serif" }}
                      >
                        {updateMatch}% Match
                      </span>
                    </div>
                  )}
                  {updateLocation && (
                    <div className="bg-white border-[#cbcbcb] border-[0.5px] border-solid flex gap-[4px] h-[26px] items-center px-[6px] py-[4px] rounded-[4px]">
                      <div className="relative shrink-0 size-[18px] overflow-clip flex items-center justify-center">
                        <Icon
                          name="location"
                          width={13.5}
                          height={14.7644}
                          className="flex-shrink-0"
                        />
                      </div>
                      <span
                        className="text-[12px] font-normal text-[#4a4a4a] tracking-[-0.48px]"
                        style={{ fontFamily: "var(--font-lexend), sans-serif" }}
                      >
                        {updateLocation}
                      </span>
                    </div>
                  )}
                </div>
              </div>
              <div className="flex gap-[16px] items-center">
                <button
                  onClick={onRemove}
                  className={cn(
                    "h-[36px] w-[130px] rounded-[36px] bg-[#f4f4f4] text-[#001a32] font-medium inline-flex items-center justify-center gap-[8px] hover:bg-[#e0e0e0] transition-colors",
                    isLaptop ? "text-[12px]" : "text-[12px]",
                  )}
                  style={{ fontFamily: "var(--font-lexend), sans-serif" }}
                >
                  <Icon
                    name="bookmark-off"
                    width={18}
                    height={20}
                    className="transition-colors"
                  />
                  <span>Remove</span>
                </button>
                <button
                  onClick={onUpdateAction}
                  disabled={isApplied}
                  className={cn(
                    "h-[36px] w-[130px] rounded-[35px] font-medium inline-flex items-center justify-center transition-colors px-[45px] py-[9px]",
                    isApplied
                      ? "bg-[#e0e0e0] text-[#6e6e6e] cursor-not-allowed"
                      : "bg-white border border-[#46e9d9] border-solid text-[#001a32] hover:bg-[#46e9d9]/10 cursor-pointer",
                    isLaptop ? "text-[12px]" : "text-[12px]",
                  )}
                  style={{ fontFamily: "var(--font-lexend), sans-serif" }}
                >
                  {updateActionLabel || "Apply"}
                </button>
              </div>
            </div>
          </div>
          {/* Arrow outward icon - top right */}
          <div
            className="absolute right-[16px] top-[16px] z-20 size-[24px] cursor-pointer hover:opacity-70 transition-opacity flex items-center justify-center"
            onClick={(e) => {
              e.stopPropagation();
              onExpand?.();
            }}
          >
            <Icon name="arrow-outward" width={17.1568} height={17.1575} />
          </div>
        </div>
      );
    }

    /* ======================================
       JOB UPDATE APPLIED CARD
    ====================================== */
    if (variant === "applied") {
      const isAppliedDefault = appliedState === "Default";
      const isAppliedHoverSelected = appliedState === "Hover/Selected";
      const shouldApplyDefault = isAppliedDefault && !isHovered;
      const shouldApplyHover = isHovered && !isAppliedHoverSelected;
      const shouldApplySelected = isAppliedHoverSelected;

      const appliedClassName = cn(
        "relative flex items-center text-left transition-colors",
        // Height: Desktop 111px, Laptop 117px
        isLaptop ? "h-[117px]" : "h-[111px]",
        // Border radius: Top uses rounded-tl-[29px], Regular has no border radius
        appliedPosition === "Top" && "rounded-tl-[29px]",
        // Default: only bottom border
        shouldApplyDefault &&
          "bg-[#fbfbfb] border-[rgba(141,141,141,0.4)] border-b-[0.5px] border-l-0 border-r-0 border-t-0",
        // Hover state (temporary): all borders, teal color (same for both desktop and laptop)
        shouldApplyHover && "bg-[#eefffd] border border-[#46e9d9] border-solid",
        // Hover/Selected (permanent): all borders, teal color (same for both desktop and laptop)
        shouldApplySelected &&
          "bg-[#eefffd] border border-[#46e9d9] border-solid",
        // Laptop: pl-[36px] pr-[24px] py-[20px]
        // Desktop: pr-[36px], Top uses pt-[32px] pb-[24px], Regular uses py-[28px]
        isLaptop
          ? "w-[480px] pl-[36px] pr-[24px] py-[20px]"
          : appliedPosition === "Top"
            ? "w-[804px] pl-[80px] pr-[36px] pt-[32px] pb-[24px]"
            : "w-[804px] pl-[80px] pr-[36px] py-[28px]",
        className,
      );
      const appliedContent = (
        <div className="flex flex-col gap-[8px] min-w-0">
          <div
            className={cn(
              "min-w-0",
              isLaptop
                ? "flex flex-col items-start gap-[8px]"
                : "flex items-center gap-[24px]",
            )}
          >
            {isLaptop ? (
              <>
                {appliedTime && (
                  <p
                    className={cn(
                      "font-medium text-[#8c72ff] leading-[1.25]",
                      isLaptop ? "text-[12px]" : "text-[14px]",
                    )}
                    style={{ fontFamily: "var(--font-lexend), sans-serif" }}
                  >
                    {appliedTime}
                  </p>
                )}
                <p
                  className={cn(
                    "font-bold text-[#001a32] leading-normal",
                    isLaptop ? "text-[16px]" : "text-[20px]",
                  )}
                  style={{ fontFamily: "var(--font-lexend), sans-serif" }}
                >
                  {updateTitle}
                </p>
              </>
            ) : (
              <>
                <p
                  className={cn(
                    "font-bold text-[#001a32] leading-normal",
                    isLaptop ? "text-[16px]" : "text-[20px]",
                  )}
                  style={{ fontFamily: "var(--font-lexend), sans-serif" }}
                >
                  {updateTitle}
                </p>
                {appliedTime && (
                  <p
                    className={cn(
                      "font-medium text-[#8c72ff] leading-[1.2]",
                      isLaptop ? "text-[12px]" : "text-[14px]",
                    )}
                    style={{ fontFamily: "var(--font-lexend), sans-serif" }}
                  >
                    {appliedTime}
                  </p>
                )}
              </>
            )}
          </div>
          <div className="flex gap-[8px] items-center">
            {updateSalary && (
              <div
                className={cn(
                  "border-[#cbcbcb] border-[0.5px] border-solid flex gap-[4px] items-center px-[6px] py-[4px] rounded-[4px]",
                  isLaptop ? "h-[26px]" : "h-[26px]",
                )}
              >
                <div className="relative shrink-0 size-[18px] overflow-clip flex items-center justify-center">
                  <Icon
                    name="wallet"
                    width={7.125}
                    height={13.125}
                    className="flex-shrink-0"
                  />
                </div>
                <span
                  className={cn(
                    "font-normal text-[#4a4a4a] tracking-[-0.48px]",
                    isLaptop ? "text-[12px]" : "text-[14px]",
                  )}
                  style={{ fontFamily: "var(--font-lexend), sans-serif" }}
                >
                  {updateSalary}
                </span>
              </div>
            )}
            {updateMatch && (
              <div
                className={cn(
                  "border-[#cbcbcb] border-[0.5px] border-solid flex gap-[4px] items-center px-[6px] py-[4px] rounded-[4px]",
                  isLaptop ? "h-[26px]" : "h-[26px]",
                )}
              >
                <div className="relative shrink-0 size-[18px] overflow-clip flex items-center justify-center">
                  <Icon
                    name="like"
                    width={14.7148}
                    height={12.8666}
                    className="flex-shrink-0"
                  />
                </div>
                <span
                  className={cn(
                    "font-normal text-[#4a4a4a] tracking-[-0.48px]",
                    isLaptop ? "text-[12px]" : "text-[14px]",
                  )}
                  style={{ fontFamily: "var(--font-lexend), sans-serif" }}
                >
                  {updateMatch}% Match
                </span>
              </div>
            )}
            {updateLocation && (
              <div
                className={cn(
                  "border-[#cbcbcb] border-[0.5px] border-solid flex gap-[4px] items-center px-[6px] py-[4px] rounded-[4px]",
                  isLaptop ? "h-[26px]" : "h-[26px]",
                )}
              >
                <div
                  className={cn(
                    "relative shrink-0 size-[18px] flex items-center justify-center",
                    isLaptop ? "" : "overflow-clip", // Desktop has overflow-clip, laptop doesn't per Figma
                  )}
                >
                  <Icon
                    name="location"
                    width={13.5}
                    height={14.7644}
                    className="flex-shrink-0"
                  />
                </div>
                <span
                  className={cn(
                    "font-normal text-[#4a4a4a] tracking-[-0.48px]",
                    isLaptop ? "text-[12px]" : "text-[14px]",
                  )}
                  style={{ fontFamily: "var(--font-lexend), sans-serif" }}
                >
                  {updateLocation}
                </span>
              </div>
            )}
          </div>
        </div>
      );

      if (isAppliedDefault) {
        const { onMouseEnter, onMouseLeave, ...buttonProps } =
          props as React.ButtonHTMLAttributes<HTMLButtonElement>;
        return (
          <button
            ref={ref as React.Ref<HTMLButtonElement>}
            onClick={onUpdateAction}
            onMouseEnter={onMouseEnter}
            onMouseLeave={onMouseLeave}
            type="button"
            className={appliedClassName}
            {...buttonProps}
          >
            {appliedContent}
          </button>
        );
      }

      const {
        onClick: _ignoredOnClick,
        onMouseEnter,
        onMouseLeave,
        ...appliedProps
      } = props as React.HTMLAttributes<HTMLDivElement>;
      void _ignoredOnClick;

      return (
        <div
          ref={ref as React.Ref<HTMLDivElement>}
          className={appliedClassName}
          onMouseEnter={onMouseEnter}
          onMouseLeave={onMouseLeave}
          {...appliedProps}
        >
          {appliedContent}
        </div>
      );
    }

    return null;
  },
);

JobUpdateCard.displayName = "JobUpdateCard";

/* ======================================
   SAVED/MATCHES EXPANDED CARD
   Based on Figma design: node-id 2331-8378
====================================== */

export interface SavedMatchesExpandedCardProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "onClick"
> {
  size?: "desktop" | "laptop";
  jobTitle: string;
  hospitalName?: string;
  applicantsCount?: number;
  hospitalLogo?: string;
  aboutTheRole?: string;
  requirements?: Array<{
    title: string;
    items: string[];
  }>;
  keySkills?: Array<{
    name: string;
    matched: boolean;
  }>;
  matchPercentage?: number;
  startDate?: string;
  shiftType?: string;
  shiftSchedule?: string;
  locationName?: string;
  locationAddress?: string;
  salary?: string;
  salaryType?: string;
  postedTime?: string;
  bannerTone?: BannerTone;
  onApply?: () => void;
  isApplied?: boolean;
  className?: string;
}

export const SavedMatchesExpandedCard = forwardRef<
  HTMLDivElement,
  SavedMatchesExpandedCardProps
>(
  (
    {
      size = "desktop",
      jobTitle,
      hospitalName,
      applicantsCount,
      hospitalLogo,
      aboutTheRole,
      requirements = [],
      keySkills = [],
      matchPercentage,
      startDate,
      shiftType,
      shiftSchedule,
      locationName,
      locationAddress,
      salary,
      salaryType,
      postedTime,
      bannerTone,
      onApply,
      isApplied = false,
      className = "",
      ...props
    },
    ref,
  ) => {
    const isLaptop = size === "laptop";

    // Map bannerTone to sidebar color: if provided, use matching saved card colors; otherwise use default purple from Figma
    const sidebarColor = bannerTone
      ? bannerTone === "green"
        ? "#9CBB8F" // rgb(156, 187, 143)
        : bannerTone === "yellow"
          ? "#EBC04C" // rgb(235, 204, 76)
          : bannerTone === "blue"
            ? "#8CB5E1" // rgb(140, 181, 225)
            : "#8c72ff" // fallback to purple
      : "#8c72ff"; // Default purple color from Figma when bannerTone is not provided

    // Map bannerTone to top bar background and text colors (from Figma)
    const topBarBgColor = bannerTone
      ? bannerTone === "green"
        ? "#ebf1e9" // Light green background
        : bannerTone === "yellow"
          ? "#fff6df" // Light yellow background
          : bannerTone === "blue"
            ? "#e7f3ff" // Light blue background
            : isLaptop
              ? "#e8e3ff"
              : "#ede9ff" // Purple fallback
      : isLaptop
        ? "#e8e3ff"
        : "#ede9ff"; // Default purple

    const topBarTextColor = bannerTone
      ? bannerTone === "green"
        ? "#375828" // Dark green text
        : bannerTone === "yellow"
          ? "#8a6b2a" // Dark yellow/brown text
          : bannerTone === "blue"
            ? "#295c8a" // Dark blue text
            : "#4e3aa6" // Purple fallback
      : "#4e3aa6"; // Default purple text
    const leftContentRef = useRef<HTMLDivElement>(null);
    const scrollbarThumbRef = useRef<HTMLDivElement>(null);
    const [scrollPosition, setScrollPosition] = useState(0);
    const [scrollHeight, setScrollHeight] = useState(0);
    const [clientHeight, setClientHeight] = useState(0);

    // Calculate scrollbar thumb position and size
    useEffect(() => {
      const leftContent = leftContentRef.current;
      if (!leftContent) return;

      const updateScrollInfo = () => {
        setScrollPosition(leftContent.scrollTop);
        setScrollHeight(leftContent.scrollHeight);
        setClientHeight(leftContent.clientHeight);
      };

      updateScrollInfo();
      leftContent.addEventListener("scroll", updateScrollInfo);
      window.addEventListener("resize", updateScrollInfo);

      return () => {
        leftContent.removeEventListener("scroll", updateScrollInfo);
        window.removeEventListener("resize", updateScrollInfo);
      };
    }, [aboutTheRole, requirements, keySkills]);

    // Calculate scrollbar thumb dimensions
    // Use clientHeight for scrollbar track height to match the actual scrollable area
    const scrollbarTrackHeight = clientHeight || (!isLaptop ? 549 : 446);
    const scrollableHeight = Math.max(0, scrollHeight - clientHeight);
    const hasScrollableContent =
      scrollHeight > clientHeight && scrollHeight > 0 && clientHeight > 0;

    const thumbHeight = hasScrollableContent
      ? Math.max(
          56,
          Math.min(
            scrollbarTrackHeight,
            (clientHeight / scrollHeight) * scrollbarTrackHeight,
          ),
        )
      : 56; // Default thumb height

    const maxThumbTop = Math.max(0, scrollbarTrackHeight - thumbHeight);
    // Calculate thumb position: when scrollPosition = 0, thumbTop = 0; when scrollPosition = scrollableHeight, thumbTop = maxThumbTop
    const thumbTop =
      hasScrollableContent && scrollableHeight > 0
        ? Math.min(
            maxThumbTop,
            Math.max(0, (scrollPosition / scrollableHeight) * maxThumbTop),
          )
        : 0;

    return (
      <div
        ref={ref}
        className={cn(
          "bg-white content-stretch flex items-stretch relative rounded-[15px] shadow-[1px_1px_8px_2px_rgba(191,191,191,0.4)]",
          !isLaptop ? "w-[1080px]" : isLaptop ? "w-[884px]" : "",
          className,
        )}
        {...props}
      >
        {/* Left border - 12px with color matching bannerTone */}
        {isLaptop ? (
          <div
            className="h-[712px] rounded-bl-[16px] rounded-tl-[16px] shrink-0 w-[12px]"
            style={{ backgroundColor: sidebarColor }}
          />
        ) : (
          <div
            className="self-stretch rounded-bl-[16px] rounded-tl-[16px] shrink-0 w-[12px]"
            style={{ backgroundColor: sidebarColor }}
          />
        )}

        {/* Card Content */}
        <div
          className={cn(
            "content-stretch flex flex-col relative",
            !isLaptop
              ? "w-[1068px] items-end"
              : isLaptop
                ? "w-[872px] items-start"
                : "",
          )}
        >
          {/* Top Bar */}
          {!isLaptop ? (
            <div
              className="content-stretch flex h-[50px] items-center px-[56px] py-[16px] relative rounded-br-[15px] rounded-tr-[15px] w-full"
              style={{ backgroundColor: topBarBgColor }}
            >
              <div className="content-stretch flex gap-[10px] items-center relative shrink-0">
                {!bannerTone && (
                  <div className="relative shrink-0 size-[18px]">
                    <Image
                      src="/Talena-AI-Icon.svg"
                      alt="Talena AI"
                      width={18}
                      height={18}
                      className="flex-shrink-0"
                      unoptimized
                    />
                  </div>
                )}
                <div
                  className="flex flex-col font-bold justify-center leading-[0] relative text-[12px] tracking-[-0.48px] whitespace-nowrap"
                  style={{ color: topBarTextColor }}
                >
                  <p className="leading-[1.2]">
                    Salary / Location / Shift Match
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div
              className="content-stretch flex gap-[8px] h-[42px] items-center px-[36px] py-[12px] relative rounded-br-[16px] rounded-tr-[16px] w-[872px]"
              style={{ backgroundColor: topBarBgColor }}
            >
              {!bannerTone && (
                <div className="relative shrink-0 size-[18px]">
                  <Image
                    src="/Talena-AI-Icon.svg"
                    alt="Talena AI"
                    width={18}
                    height={18}
                    className="flex-shrink-0"
                    unoptimized
                  />
                </div>
              )}
              <div
                className="flex flex-col font-bold justify-center leading-[0] relative text-[12px] tracking-[-0.48px] whitespace-nowrap"
                style={{ color: topBarTextColor }}
              >
                <p className="leading-[normal]">
                  Salary / Location / Shift Match
                </p>
              </div>
            </div>
          )}

          {/* All Information Section */}
          <div
            className={cn(
              "content-stretch flex flex-col items-start justify-end relative shrink-0",
              !isLaptop
                ? "bg-white gap-[36px] rounded-[15px] p-[36px]"
                : isLaptop
                  ? "gap-[24px] p-[36px]"
                  : "",
            )}
          >
            {/* Job Title & Share Section */}
            <div className="content-stretch flex gap-[24px] items-start relative shrink-0 w-full">
              {hospitalLogo && (
                <div
                  className={cn(
                    "relative shrink-0",
                    !isLaptop
                      ? "rounded-[38.4px] shadow-[2.743px_2.743px_9.6px_2.743px_rgba(191,191,191,0.25)] size-[48px]"
                      : isLaptop
                        ? "rounded-[28.8px] shadow-[2.057px_2.057px_7.2px_2.057px_rgba(191,191,191,0.25)] size-[36px]"
                        : "",
                  )}
                >
                  <Image
                    src={hospitalLogo}
                    alt={hospitalName || "Hospital"}
                    fill
                    className={cn(
                      "absolute inset-0 max-w-none object-cover pointer-events-none rounded-full",
                      !isLaptop
                        ? "rounded-[38.4px]"
                        : isLaptop
                          ? "rounded-[28.8px]"
                          : "",
                    )}
                    unoptimized
                  />
                </div>
              )}
              <div
                className={cn(
                  "content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-h-px min-w-px relative shrink-0",
                  !isLaptop
                    ? "max-h-[76px]"
                    : isLaptop
                      ? "max-h-[61.136531829833984px]"
                      : "",
                )}
              >
                <p
                  className={cn(
                    "font-bold leading-[normal] overflow-ellipsis overflow-hidden relative shrink-0 text-[#001a32]",
                    !isLaptop
                      ? "max-h-[60px] max-w-[858px] text-[24px] w-[686px] whitespace-pre-wrap"
                      : isLaptop
                        ? "max-h-[48.265682220458984px] max-w-[690.1992797851562px] text-[20px]"
                        : "",
                  )}
                  style={{ fontFamily: "var(--font-lexend), sans-serif" }}
                >
                  {jobTitle}
                </p>
                {(hospitalName || applicantsCount) && (
                  <div className="content-stretch flex gap-[4px] items-center relative shrink-0">
                    {hospitalName && (
                      <p
                        className="font-medium leading-[normal] not-italic relative shrink-0 text-[#6e6e6e] text-[12px]"
                        style={{
                          fontFamily: "var(--font-be-vietnam-pro), sans-serif",
                        }}
                      >
                        {hospitalName}
                      </p>
                    )}
                    {hospitalName && applicantsCount && (
                      <div className="relative shrink-0 size-[2px]">
                        <div className="bg-[#6e6e6e] w-full h-full rounded-full" />
                      </div>
                    )}
                    {applicantsCount && (
                      <p
                        className="font-medium leading-[normal] not-italic relative shrink-0 text-[#6e6e6e] text-[12px]"
                        style={{
                          fontFamily: "var(--font-be-vietnam-pro), sans-serif",
                        }}
                      >
                        {applicantsCount} Applicants
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Details & Bottom Section */}
            <div className="content-stretch flex flex-col gap-[24px] items-start relative shrink-0">
              {/* Details Section */}
              <div
                className={cn(
                  "content-stretch flex items-start relative shrink-0",
                  !isLaptop
                    ? "gap-[36px] w-full"
                    : isLaptop
                      ? "gap-[24px] h-[446px] w-[800px]"
                      : "",
                )}
              >
                {/* Left Side Details */}
                <div
                  ref={leftContentRef}
                  className={cn(
                    "content-stretch flex flex-col gap-[24px] items-start overflow-x-clip overflow-y-auto relative shrink-0",
                    !isLaptop
                      ? "h-[549px] w-[708px]"
                      : isLaptop
                        ? "flex-[1_0_0] h-[446px] min-h-px min-w-px"
                        : "",
                    "[&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]",
                  )}
                >
                  {/* About Job */}
                  {aboutTheRole && (
                    <div
                      className={cn(
                        "content-stretch flex flex-col gap-[16px] items-start not-italic relative shrink-0 text-[#001a32] w-full whitespace-pre-wrap",
                        isLaptop ? "leading-[normal]" : "",
                      )}
                    >
                      <p
                        className={cn(
                          "font-bold relative shrink-0 w-full",
                          !isLaptop
                            ? "leading-[1.2] text-[18px]"
                            : isLaptop
                              ? "text-[14px]"
                              : "",
                        )}
                        style={{
                          fontFamily: "var(--font-be-vietnam-pro), sans-serif",
                        }}
                      >
                        About the role
                      </p>
                      <p
                        className={cn(
                          "font-normal relative shrink-0 w-full",
                          !isLaptop
                            ? "leading-[1.4] text-[14px]"
                            : isLaptop
                              ? "text-[12px]"
                              : "",
                        )}
                        style={{
                          fontFamily: "var(--font-be-vietnam-pro), sans-serif",
                        }}
                      >
                        {aboutTheRole}
                      </p>
                    </div>
                  )}

                  {/* Requirements */}
                  {requirements.length > 0 && (
                    <div className="content-stretch flex flex-col gap-[16px] items-start not-italic relative shrink-0 text-[#001a32] w-full">
                      <p
                        className={cn(
                          "font-bold relative shrink-0 w-full whitespace-pre-wrap",
                          !isLaptop
                            ? "leading-[1.2] text-[18px]"
                            : isLaptop
                              ? "leading-[normal] text-[14px]"
                              : "",
                        )}
                        style={{
                          fontFamily: "var(--font-be-vietnam-pro), sans-serif",
                        }}
                      >
                        Requirements
                      </p>
                      <div
                        className={cn(
                          "font-normal leading-[0] relative shrink-0 w-full",
                          !isLaptop
                            ? "text-[14px]"
                            : isLaptop
                              ? "text-[12px]"
                              : "",
                        )}
                        style={{
                          fontFamily: "var(--font-be-vietnam-pro), sans-serif",
                        }}
                      >
                        {requirements.map((req, idx) => {
                          const isLastRequirement =
                            idx === requirements.length - 1;
                          const isAdditionalJobDetails =
                            req.title === "Additional Job Details";

                          return (
                            <Fragment key={idx}>
                              {isAdditionalJobDetails ? (
                                <>
                                  <ul
                                    className={cn(
                                      !isLastRequirement
                                        ? !isLaptop
                                          ? "mb-[19.6px]"
                                          : "mb-[16.8px]"
                                        : "mb-0",
                                    )}
                                  >
                                    <li
                                      className={cn(
                                        "list-disc whitespace-pre-wrap",
                                        !isLaptop
                                          ? "ms-[21px]"
                                          : isLaptop
                                            ? "ms-[18px]"
                                            : "",
                                      )}
                                    >
                                      <span
                                        className={cn(
                                          !isLaptop
                                            ? "leading-[1.4]"
                                            : isLaptop
                                              ? "leading-[normal]"
                                              : "",
                                        )}
                                      >
                                        {req.title}
                                      </span>
                                    </li>
                                  </ul>
                                  <p
                                    className={cn(
                                      "mb-0 whitespace-pre-wrap",
                                      !isLaptop
                                        ? "leading-[1.4]"
                                        : isLaptop
                                          ? "leading-[normal]"
                                          : "",
                                    )}
                                  />
                                  <ul className="list-disc whitespace-pre-wrap mb-0">
                                    {req.items.map((item, itemIdx) => (
                                      <li
                                        key={itemIdx}
                                        className={cn(
                                          !isLaptop
                                            ? "ms-[21px] mb-0"
                                            : isLaptop
                                              ? "ms-[18px] mb-0"
                                              : "",
                                        )}
                                      >
                                        <span
                                          className={cn(
                                            !isLaptop
                                              ? "leading-[1.4]"
                                              : isLaptop
                                                ? "leading-[normal]"
                                                : "",
                                          )}
                                        >
                                          {item}
                                        </span>
                                      </li>
                                    ))}
                                  </ul>
                                </>
                              ) : (
                                <ul
                                  className={cn(
                                    !isLastRequirement
                                      ? !isLaptop
                                        ? "mb-[19.6px]"
                                        : "mb-[16.8px]"
                                      : "mb-0",
                                  )}
                                >
                                  <li
                                    className={cn(
                                      "list-disc whitespace-pre-wrap",
                                      !isLaptop
                                        ? "ms-[21px]"
                                        : isLaptop
                                          ? "ms-[18px]"
                                          : "",
                                    )}
                                  >
                                    <span
                                      className={cn(
                                        !isLaptop
                                          ? "leading-[1.4]"
                                          : isLaptop
                                            ? "leading-[normal]"
                                            : "",
                                      )}
                                    >
                                      {req.title}
                                      {req.items.map((item, itemIdx) => (
                                        <span key={itemIdx}>
                                          <br aria-hidden="true" />
                                          {item}
                                        </span>
                                      ))}
                                    </span>
                                  </li>
                                </ul>
                              )}
                              {!isLastRequirement && (
                                <p
                                  className={cn(
                                    "mb-0 whitespace-pre-wrap",
                                    !isLaptop
                                      ? "leading-[1.4]"
                                      : isLaptop
                                        ? "leading-[normal]"
                                        : "",
                                  )}
                                />
                              )}
                            </Fragment>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Key Skills */}
                  {keySkills.length > 0 && (
                    <div
                      className={cn(
                        "content-stretch flex flex-col items-start relative shrink-0 w-full",
                        !isLaptop ? "gap-[14px]" : isLaptop ? "gap-[16px]" : "",
                      )}
                    >
                      <div
                        className={cn(
                          "content-stretch flex flex-col gap-[4px] items-start not-italic relative shrink-0 w-full",
                          !isLaptop ? "leading-[1.2]" : "",
                        )}
                      >
                        <div
                          className={cn(
                            "content-stretch flex font-bold gap-[4px] items-start relative shrink-0 text-[#001a32]",
                            !isLaptop
                              ? "text-[18px]"
                              : isLaptop
                                ? "leading-[normal] text-[14px]"
                                : "",
                          )}
                          style={{
                            fontFamily:
                              "var(--font-be-vietnam-pro), sans-serif",
                          }}
                        >
                          <p className="relative shrink-0">Key Skills Match</p>
                          <p className="relative shrink-0">
                            ({keySkills.filter((s) => s.matched).length}/
                            {keySkills.length})
                          </p>
                        </div>
                        <p
                          className={cn(
                            "font-normal relative shrink-0 text-[#6e6e6e] text-[12px] whitespace-pre-wrap",
                            !isLaptop
                              ? "w-[557px]"
                              : isLaptop
                                ? "leading-[1.2] min-w-full w-[min-content]"
                                : "",
                          )}
                          style={{
                            fontFamily:
                              "var(--font-be-vietnam-pro), sans-serif",
                          }}
                        >
                          See which key skills you already have and which you
                          can develop next.
                        </p>
                      </div>
                      <div
                        className={cn(
                          "content-stretch flex flex-col items-start relative shrink-0",
                          !isLaptop
                            ? "gap-[10px]"
                            : isLaptop
                              ? "gap-[8px]"
                              : "",
                        )}
                      >
                        {keySkills.map((skill, idx) => (
                          <div
                            key={idx}
                            className={cn(
                              "content-stretch flex gap-[10px] items-center justify-center relative rounded-[4px] shrink-0",
                              skill.matched
                                ? "bg-[#ede9ff] px-[10px] py-[8px]"
                                : "bg-[#f4f4f4] px-[10px] py-[8px]",
                            )}
                          >
                            <div
                              className={cn(
                                "flex flex-col justify-center leading-[0] not-italic relative shrink-0 text-[12px] whitespace-nowrap",
                                skill.matched
                                  ? "font-semibold text-[#4e3aa6]"
                                  : "font-medium text-[#4a4a4a]",
                              )}
                              style={{
                                fontFamily:
                                  "var(--font-be-vietnam-pro), sans-serif",
                              }}
                            >
                              <p className="leading-[1.2]">{skill.name}</p>
                            </div>
                            <div
                              className={cn(
                                "content-stretch flex items-center justify-center relative rounded-[72px] shrink-0 size-[16px] p-[7.2px]",
                                skill.matched ? "bg-[#8c72ff]" : "bg-[#cbcbcb]",
                              )}
                            >
                              <Icon
                                name="tick"
                                width={15}
                                height={15}
                                className="text-white"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Scroll Bar */}
                <div
                  className={cn(
                    "flex items-start justify-center px-[6px] py-0 relative shrink-0",
                    !isLaptop
                      ? "w-[16px] self-stretch"
                      : isLaptop
                        ? "w-[16px] h-full"
                        : "",
                  )}
                >
                  {/* Scrollbar Track */}
                  <div
                    className={cn(
                      "absolute bg-[#cbcbcb] left-[calc(50%+0.5px)] rounded-[2px] top-0 translate-x-[-50%] w-px",
                    )}
                    style={{
                      height: `${scrollbarTrackHeight}px`,
                    }}
                  />
                  {/* Scrollbar Thumb */}
                  <div
                    ref={scrollbarThumbRef}
                    className="absolute bg-[#cbcbcb] left-[calc(50%+0.5px)] rounded-[2px] translate-x-[-50%] w-[4px]"
                    style={{
                      height: `${thumbHeight}px`,
                      top: `${thumbTop}px`,
                    }}
                  />
                </div>

                {/* Right Side Details */}
                <div
                  className={cn(
                    "content-stretch flex flex-col gap-[48px] items-start relative shrink-0",
                    !isLaptop ? "w-[200px]" : "",
                  )}
                >
                  {/* Match */}
                  {matchPercentage !== undefined && (
                    <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-full">
                      <div
                        className={cn(
                          "content-stretch flex items-center relative shrink-0",
                          !isLaptop
                            ? "gap-[6px] w-full"
                            : isLaptop
                              ? "gap-[4px]"
                              : "",
                        )}
                      >
                        <Icon
                          name="like"
                          width={!isLaptop ? 24 : 18}
                          height={!isLaptop ? 24 : 18}
                          className="text-[#001a32]"
                        />
                        <p
                          className={cn(
                            "font-bold not-italic relative shrink-0 text-[#001a32] uppercase",
                            !isLaptop
                              ? "leading-[1.2] text-[14px] tracking-[0.28px]"
                              : isLaptop
                                ? "leading-[normal] text-[12px] tracking-[0.24px]"
                                : "",
                          )}
                          style={{
                            fontFamily:
                              "var(--font-be-vietnam-pro), sans-serif",
                          }}
                        >
                          Match
                        </p>
                      </div>
                      <p
                        className={cn(
                          "font-medium not-italic relative shrink-0 text-[#6e6e6e] whitespace-pre-wrap",
                          !isLaptop
                            ? "leading-[1.2] text-[14px] w-full"
                            : isLaptop
                              ? "leading-[normal] text-[12px] min-w-full w-[min-content]"
                              : "",
                        )}
                        style={{
                          fontFamily: "var(--font-be-vietnam-pro), sans-serif",
                        }}
                      >
                        {matchPercentage}% Match
                      </p>
                    </div>
                  )}

                  {/* Start Date */}
                  {startDate && (
                    <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-full">
                      <div
                        className={cn(
                          "content-stretch flex items-center relative shrink-0",
                          !isLaptop
                            ? "gap-[6px] w-full"
                            : isLaptop
                              ? "gap-[4px]"
                              : "",
                        )}
                      >
                        <Icon
                          name="calendar"
                          width={!isLaptop ? 24 : 18}
                          height={!isLaptop ? 24 : 18}
                          className="text-[#001a32]"
                        />
                        <p
                          className={cn(
                            "font-bold not-italic relative shrink-0 text-[#001a32] uppercase",
                            !isLaptop
                              ? "leading-[1.2] text-[14px] tracking-[0.28px]"
                              : isLaptop
                                ? "leading-[normal] text-[12px] tracking-[0.24px]"
                                : "",
                          )}
                          style={{
                            fontFamily:
                              "var(--font-be-vietnam-pro), sans-serif",
                          }}
                        >
                          Start Date
                        </p>
                      </div>
                      <p
                        className={cn(
                          "font-medium not-italic relative shrink-0 text-[#6e6e6e] whitespace-pre-wrap",
                          !isLaptop
                            ? "leading-[1.2] text-[14px] w-full"
                            : isLaptop
                              ? "leading-[normal] text-[12px] min-w-full w-[min-content]"
                              : "",
                        )}
                        style={{
                          fontFamily: "var(--font-be-vietnam-pro), sans-serif",
                        }}
                      >
                        {startDate}
                      </p>
                    </div>
                  )}

                  {/* Shift Type */}
                  {(shiftType || shiftSchedule) && (
                    <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-full">
                      <div
                        className={cn(
                          "content-stretch flex items-center relative shrink-0",
                          !isLaptop
                            ? "gap-[6px] w-full"
                            : isLaptop
                              ? "gap-[4px]"
                              : "",
                        )}
                      >
                        <Icon
                          name="clockshift"
                          width={!isLaptop ? 24 : 18}
                          height={!isLaptop ? 24 : 18}
                          className="text-[#001a32]"
                        />
                        <p
                          className={cn(
                            "font-bold not-italic relative shrink-0 text-[#001a32] uppercase",
                            !isLaptop
                              ? "leading-[1.2] text-[14px] tracking-[0.28px]"
                              : isLaptop
                                ? "leading-[normal] text-[12px] tracking-[0.24px]"
                                : "",
                          )}
                          style={{
                            fontFamily:
                              "var(--font-be-vietnam-pro), sans-serif",
                          }}
                        >
                          Shift Type
                        </p>
                      </div>
                      <div
                        className={cn(
                          "font-medium not-italic relative shrink-0 text-[#6e6e6e] whitespace-pre-wrap",
                          !isLaptop
                            ? "leading-[1.2] text-[14px] w-full"
                            : isLaptop
                              ? "leading-[normal] text-[12px] min-w-full w-[min-content]"
                              : "",
                        )}
                        style={{
                          fontFamily: "var(--font-be-vietnam-pro), sans-serif",
                        }}
                      >
                        {shiftType && <p className="mb-0">{shiftType}</p>}
                        {shiftSchedule && <p>{shiftSchedule}</p>}
                      </div>
                    </div>
                  )}

                  {/* Location */}
                  {(locationName || locationAddress) && (
                    <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-full">
                      <div
                        className={cn(
                          "content-stretch flex items-center relative shrink-0",
                          !isLaptop
                            ? "gap-[6px] w-full"
                            : isLaptop
                              ? "gap-[4px]"
                              : "",
                        )}
                      >
                        <Icon
                          name="location"
                          width={!isLaptop ? 24 : 18}
                          height={!isLaptop ? 24 : 18}
                          className="text-[#001a32]"
                        />
                        <p
                          className={cn(
                            "font-bold not-italic relative shrink-0 text-[#001a32] uppercase",
                            !isLaptop
                              ? "leading-[1.2] text-[14px] tracking-[0.28px]"
                              : isLaptop
                                ? "leading-[normal] text-[12px] tracking-[0.24px]"
                                : "",
                          )}
                          style={{
                            fontFamily:
                              "var(--font-be-vietnam-pro), sans-serif",
                          }}
                        >
                          Location
                        </p>
                      </div>
                      <div
                        className={cn(
                          "font-medium not-italic relative shrink-0 text-[#6e6e6e] whitespace-pre-wrap",
                          !isLaptop
                            ? "leading-[1.2] text-[14px] w-full"
                            : isLaptop
                              ? "leading-[normal] text-[12px] w-[180.996px]"
                              : "",
                        )}
                        style={{
                          fontFamily: "var(--font-be-vietnam-pro), sans-serif",
                        }}
                      >
                        {locationName && <p className="mb-0">{locationName}</p>}
                        {locationAddress && <p>{locationAddress}</p>}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Divider */}
              <div className="h-0 relative shrink-0 w-full">
                <div className="absolute inset-[-1px_0_0_0] border-t border-[#d9d9d9]" />
              </div>

              {/* Salary & CTAs Section */}
              <div
                className={cn(
                  "content-stretch flex justify-between relative shrink-0 w-full",
                  !isLaptop
                    ? "items-center"
                    : isLaptop
                      ? "h-[36px] items-end"
                      : "",
                )}
              >
                <div
                  className={
                    !isLaptop
                      ? "content-stretch flex flex-col gap-[4px] items-start leading-[normal] not-italic relative shrink-0"
                      : isLaptop
                        ? "content-stretch flex flex-[1_0_0] flex-col gap-[4px] h-full items-start leading-[normal] min-h-px min-w-px not-italic relative shrink-0"
                        : ""
                  }
                >
                  {salary && (
                    <div
                      className={cn(
                        "content-stretch flex font-bold items-center relative shrink-0 text-[#001a32]",
                        !isLaptop
                          ? "gap-[2px] text-[18px] w-full"
                          : isLaptop
                            ? "gap-[1.609px] text-[14px]"
                            : "",
                      )}
                      style={{
                        fontFamily: "var(--font-be-vietnam-pro), sans-serif",
                      }}
                    >
                      <p className="relative shrink-0">$</p>
                      <p className="relative shrink-0">{salary}</p>
                      {salaryType && (
                        <p className="relative shrink-0">{salaryType}</p>
                      )}
                    </div>
                  )}
                  {postedTime && (
                    <p
                      className={cn(
                        "font-medium relative shrink-0 text-[12px]",
                        !isLaptop
                          ? "text-[#878787] w-full whitespace-pre-wrap"
                          : isLaptop
                            ? "text-[#6e6e6e]"
                            : "",
                      )}
                      style={{
                        fontFamily: "var(--font-be-vietnam-pro), sans-serif",
                      }}
                    >
                      {postedTime}
                    </p>
                  )}
                </div>
                {onApply && (
                  <div className="content-stretch flex items-center relative shrink-0">
                    <button
                      onClick={onApply}
                      disabled={isApplied}
                      className={cn(
                        "content-stretch flex items-center justify-center relative rounded-[35px] shrink-0 transition-colors duration-200",
                        isApplied
                          ? "bg-[#e0e0e0] cursor-not-allowed"
                          : "bg-[#46e9d9] hover:bg-[#3dd4c4] active:bg-[#35bfb0] cursor-pointer",
                        !isLaptop
                          ? "h-[44px] w-[150px] px-[36px] py-[16px]"
                          : isLaptop
                            ? "h-[36px] w-[120px] px-[36px] py-[16px]"
                            : "",
                      )}
                    >
                      <p
                        className={cn(
                          "font-medium leading-[normal] relative shrink-0",
                          isApplied ? "text-[#6e6e6e]" : "text-[#001a32]",
                          !isLaptop
                            ? "text-[14px]"
                            : isLaptop
                              ? "text-[12px]"
                              : "",
                        )}
                        style={{ fontFamily: "var(--font-lexend), sans-serif" }}
                      >
                        {isApplied ? "Applied" : "Apply"}
                      </p>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  },
);

SavedMatchesExpandedCard.displayName = "SavedMatchesExpandedCard";

/* ======================================
   PROGRESS BAR COMPONENT
   Based on Figma design: node-id 10542-19407
====================================== */

export interface ProgressBarProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "onClick"
> {
  currentStep: number;
  totalSteps: number;
  nextStep?: string;
  size?: "desktop" | "laptop";
}

export const ProgressBar = forwardRef<HTMLDivElement, ProgressBarProps>(
  (
    {
      currentStep,
      totalSteps,
      nextStep,
      size = "desktop",
      className = "",
      ...props
    },
    ref,
  ) => {
    const isLaptop = size === "laptop";

    // Calculate progress bar width and gap based on size
    const gap = isLaptop ? 80 : 88;
    const circleSize = 12;

    // Calculate the width of the filled progress segment
    // Desktop: for 2 steps, width is 102.4px, starting at 1px
    // Laptop: for 1 step, width is 94px, starting at 1px
    // The segment extends from 1px to cover completed steps
    // Formula for desktop: (currentStep - 1) * (gap + circleSize) + circleSize + 1.4px padding
    // Formula for laptop: extends from first circle to current step circle
    // For 1 step: 94px (from Figma)
    // For 2+ steps: (currentStep - 1) * (gap + circleSize) + circleSize - some adjustment
    const filledSegmentWidth = isLaptop
      ? currentStep > 1
        ? (currentStep - 1) * (gap + circleSize) + circleSize - 1
        : currentStep === 1
          ? 94
          : 0
      : currentStep > 1
        ? (currentStep - 1) * (gap + circleSize) + circleSize + 1.4
        : currentStep === 1
          ? circleSize
          : 0;

    // Position of the filled segment (starts at 1px per Figma)
    const filledSegmentLeft = 1;

    return (
      <div
        ref={ref}
        className={cn(
          "content-stretch flex flex-col gap-[16px] items-start relative shrink-0",
          !isLaptop ? "w-[512px]" : "w-[472px]",
          className,
        )}
        {...props}
      >
        {/* Header */}
        <div className="content-stretch flex font-bold h-[22px] items-center justify-between not-italic pl-0 pr-[12px] py-0 relative shrink-0 text-[#001a32] w-full">
          <p
            className={cn(
              "leading-[1.2] relative shrink-0",
              !isLaptop ? "text-[18px]" : "text-[16px]",
            )}
            style={{
              fontFamily: "var(--font-be-vietnam-pro), sans-serif",
            }}
          >
            Progress Bar
          </p>
          <p
            className={cn(
              "leading-[1.2] relative shrink-0",
              !isLaptop ? "text-[18px]" : "text-[16px]",
            )}
            style={{
              fontFamily: "var(--font-be-vietnam-pro), sans-serif",
            }}
          >
            <span className="text-[#9cbb8f]">{currentStep}</span>/{totalSteps}{" "}
            Steps
          </p>
        </div>

        {/* Progress Bar Visual */}
        <div className="h-[12px] relative shrink-0 w-full">
          {/* Background bar */}
          <div
            className={cn(
              "absolute bg-[rgba(156,187,143,0.4)] bottom-[33.33%] left-0 rounded-[5px] top-1/4",
              isLaptop ? "right-[0.21%]" : "right-0",
            )}
          />

          {/* Filled progress segment - connects completed steps */}
          {filledSegmentWidth > 0 && (
            <div
              className="absolute bg-[#9cbb8f] h-[6px] rounded-[5px] top-[3px]"
              style={{
                left: `${filledSegmentLeft}px`,
                width: `${filledSegmentWidth}px`,
              }}
            />
          )}

          {/* Step circles */}
          <div
            className={cn(
              "absolute content-stretch flex items-center left-0 top-0",
              !isLaptop ? "gap-[88px] w-[512px]" : "gap-[80px] w-[512px]",
            )}
          >
            {Array.from({ length: totalSteps }).map((_, index) => {
              const isCompleted = index < currentStep;
              return (
                <div key={index} className="relative shrink-0 size-[12px]">
                  {isCompleted ? (
                    // Completed: filled green circle
                    <div className="bg-[#9cbb8f] rounded-full size-full" />
                  ) : (
                    // Uncompleted: hollow circle with light green border
                    <div className="border-2 border-[#d9e3d4] bg-white rounded-full size-full" />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Next Step Text */}
        {nextStep && (
          <p
            className={cn(
              "font-medium leading-[1.2] not-italic relative shrink-0 text-[#001a32] w-full whitespace-pre-wrap",
              !isLaptop ? "text-[14px]" : "text-[12px]",
            )}
            style={{
              fontFamily: "var(--font-be-vietnam-pro), sans-serif",
            }}
          >
            <span className="text-[#83ac72]">Next Step:</span>{" "}
            <span className="text-[#6e6e6e]">{nextStep}</span>
          </p>
        )}
      </div>
    );
  },
);

ProgressBar.displayName = "ProgressBar";

// Applied Job Expanded Card Component
export interface AppliedJobExpandedCardProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "onClick"
> {
  size?: "desktop" | "laptop";
  jobTitle: string;
  hospitalName?: string;
  applicantsCount?: number;
  hospitalLogo: string;
  aboutTheRole: string;
  requirements?: Array<{ title: string; items: string[] }>;
  keySkills?: Array<{ name: string; matched: boolean }>;
  matchPercentage?: number;
  startDate?: string;
  shiftType?: string;
  shiftSchedule?: string;
  locationName?: string;
  locationAddress?: string;
  currentStep?: number;
  totalSteps?: number;
  nextStep?: string;
  className?: string;
}

export const AppliedJobExpandedCard = forwardRef<
  HTMLDivElement,
  AppliedJobExpandedCardProps
>(
  (
    {
      size = "desktop",
      jobTitle,
      hospitalName,
      applicantsCount,
      hospitalLogo,
      aboutTheRole,
      requirements = [],
      keySkills = [],
      matchPercentage,
      startDate,
      shiftType,
      shiftSchedule,
      locationName,
      locationAddress,
      currentStep = 1,
      totalSteps = 6,
      nextStep = "Application submitted",
      className = "",
      ...props
    },
    ref,
  ) => {
    const isLaptop = size === "laptop";
    const leftContentRef = useRef<HTMLDivElement>(null);
    const scrollbarRef = useRef<HTMLDivElement>(null);
    const [scrollPosition, setScrollPosition] = useState(0);
    const [scrollHeight, setScrollHeight] = useState(0);
    const [clientHeight, setClientHeight] = useState(0);

    // Calculate scrollbar thumb position and size
    useEffect(() => {
      const leftContent = leftContentRef.current;
      if (!leftContent) return;

      const updateScrollInfo = () => {
        setScrollPosition(leftContent.scrollTop);
        setScrollHeight(leftContent.scrollHeight);
        setClientHeight(leftContent.clientHeight);
      };

      updateScrollInfo();
      leftContent.addEventListener("scroll", updateScrollInfo);
      window.addEventListener("resize", updateScrollInfo);

      return () => {
        leftContent.removeEventListener("scroll", updateScrollInfo);
        window.removeEventListener("resize", updateScrollInfo);
      };
    }, [aboutTheRole, requirements, keySkills]);

    // Calculate scrollbar thumb dimensions
    const scrollbarTrackHeight = clientHeight || 537; // Default height
    const scrollableHeight = scrollHeight - clientHeight;
    const thumbHeight = Math.max(
      56,
      Math.min(
        scrollbarTrackHeight,
        (clientHeight / scrollHeight) * scrollbarTrackHeight,
      ),
    );
    const maxThumbTop = scrollbarTrackHeight - thumbHeight;
    const thumbTop =
      scrollableHeight > 0
        ? (scrollPosition / scrollableHeight) * maxThumbTop
        : 0;

    return (
      <div
        ref={ref}
        className={cn(
          "content-stretch flex flex-col items-start relative shrink-0",
          !isLaptop ? "gap-[28px] w-[823px]" : "gap-[24px] w-[725px]",
          className,
        )}
        {...props}
      >
        {/* Job Title & Share Section */}
        <div className="content-stretch flex gap-[24px] items-start relative shrink-0 w-full">
          {hospitalLogo && (
            <div
              className={cn(
                "relative shrink-0 rounded-[38.4px] shadow-[2.743px_2.743px_9.6px_2.743px_rgba(191,191,191,0.25)]",
                !isLaptop ? "size-[48px]" : "size-[48px]",
              )}
            >
              <Image
                src={hospitalLogo}
                alt={hospitalName || "Hospital"}
                fill
                className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[38.4px]"
                unoptimized
              />
            </div>
          )}
          <div className="content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start max-h-[61.136531829833984px] min-h-px min-w-px relative shrink-0">
            <p
              className={cn(
                "font-bold leading-[normal] overflow-ellipsis overflow-hidden relative shrink-0 text-[#001a32]",
                !isLaptop
                  ? "max-h-[48.265682220458984px] max-w-[690.1992797851562px] text-[24px]"
                  : "text-[20px]",
              )}
              style={{ fontFamily: "var(--font-lexend), sans-serif" }}
            >
              {jobTitle}
            </p>
            {(hospitalName || applicantsCount) && (
              <div className="content-stretch flex gap-[4px] items-center relative shrink-0">
                {hospitalName && (
                  <p
                    className="font-medium leading-[normal] not-italic relative shrink-0 text-[#6e6e6e] text-[12px]"
                    style={{
                      fontFamily: "var(--font-be-vietnam-pro), sans-serif",
                    }}
                  >
                    {hospitalName}
                  </p>
                )}
                {hospitalName && applicantsCount && (
                  <div className="relative shrink-0 size-[2px]">
                    <div className="bg-[#6e6e6e] w-full h-full rounded-full" />
                  </div>
                )}
                {applicantsCount && (
                  <p
                    className="font-medium leading-[normal] not-italic relative shrink-0 text-[#6e6e6e] text-[12px]"
                    style={{
                      fontFamily: "var(--font-be-vietnam-pro), sans-serif",
                    }}
                  >
                    {applicantsCount} Applicants
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Details Section */}
        <div
          className={cn(
            "content-stretch flex gap-[24px] items-start relative shrink-0 w-full",
            isLaptop ? "h-[439px]" : "",
          )}
        >
          {/* Left Side Details */}
          <div
            ref={leftContentRef}
            className={cn(
              "content-stretch flex flex-col gap-[24px] items-start relative shrink-0",
              "overflow-y-auto",
              !isLaptop ? "w-[583px] max-h-[537px]" : "w-[488px] h-[448px]",
              "[&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]",
            )}
          >
            {/* About Job */}
            <div className="content-stretch flex flex-col gap-[16px] items-start leading-[normal] not-italic relative shrink-0 text-[#001a32] w-full whitespace-pre-wrap">
              <p
                className={cn(
                  "font-bold relative shrink-0 w-full",
                  !isLaptop ? "text-[18px]" : "text-[16px]",
                )}
                style={{ fontFamily: "var(--font-be-vietnam-pro), sans-serif" }}
              >
                About the role
              </p>
              <p
                className="font-normal relative shrink-0 text-[14px] w-full"
                style={{ fontFamily: "var(--font-be-vietnam-pro), sans-serif" }}
              >
                {aboutTheRole}
              </p>
            </div>

            {/* Progress Bar */}
            <ProgressBar
              currentStep={currentStep}
              totalSteps={totalSteps}
              nextStep={nextStep}
              size={isLaptop ? "laptop" : "desktop"}
            />

            {/* Requirements */}
            {requirements.length > 0 && (
              <div className="content-stretch flex flex-col gap-[16px] items-start not-italic relative shrink-0 text-[#001a32] w-full">
                <p
                  className={cn(
                    "font-bold leading-[normal] relative shrink-0 w-full whitespace-pre-wrap",
                    !isLaptop ? "text-[18px]" : "text-[16px]",
                  )}
                  style={{
                    fontFamily: "var(--font-be-vietnam-pro), sans-serif",
                  }}
                >
                  Requirements
                </p>
                <div
                  className="font-normal leading-[0] relative shrink-0 text-[14px] w-full"
                  style={{
                    fontFamily: "var(--font-be-vietnam-pro), sans-serif",
                  }}
                >
                  {requirements.map((req, reqIndex) => {
                    const isLastRequirement =
                      reqIndex === requirements.length - 1;
                    const isAdditionalJobDetails =
                      req.title === "Additional Job Details";

                    return (
                      <Fragment key={reqIndex}>
                        {isAdditionalJobDetails ? (
                          <>
                            <ul
                              className={
                                !isLastRequirement
                                  ? !isLaptop
                                    ? "mb-[19.6px]"
                                    : "mb-[16.8px]"
                                  : "mb-0"
                              }
                            >
                              <li
                                className={cn(
                                  "list-disc whitespace-pre-wrap",
                                  !isLaptop ? "ms-[21px]" : "ms-[21px]",
                                )}
                              >
                                <span
                                  className={cn(
                                    !isLaptop
                                      ? "leading-[1.4]"
                                      : "leading-[normal]",
                                  )}
                                >
                                  {req.title}
                                </span>
                              </li>
                            </ul>
                            <p
                              className={cn(
                                "mb-0 whitespace-pre-wrap",
                                !isLaptop
                                  ? "leading-[1.4]"
                                  : "leading-[normal]",
                              )}
                            />
                            <ul className="list-disc whitespace-pre-wrap mb-0">
                              {req.items.map((item, itemIdx) => (
                                <li
                                  key={itemIdx}
                                  className={cn(
                                    !isLaptop
                                      ? "ms-[21px] mb-0"
                                      : "ms-[21px] mb-0",
                                  )}
                                >
                                  <span
                                    className={cn(
                                      !isLaptop
                                        ? "leading-[1.4]"
                                        : "leading-[normal]",
                                    )}
                                  >
                                    {item}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          </>
                        ) : (
                          <ul
                            className={
                              !isLastRequirement
                                ? !isLaptop
                                  ? "mb-[19.6px]"
                                  : "mb-[16.8px]"
                                : "mb-0"
                            }
                          >
                            <li
                              className={cn(
                                "list-disc whitespace-pre-wrap",
                                !isLaptop ? "ms-[21px]" : "ms-[21px]",
                              )}
                            >
                              <span
                                className={cn(
                                  !isLaptop
                                    ? "leading-[1.4]"
                                    : "leading-[normal]",
                                )}
                              >
                                {req.title}
                                {req.items.map((item, itemIdx) => (
                                  <Fragment key={itemIdx}>
                                    <br aria-hidden="true" />
                                    {item}
                                  </Fragment>
                                ))}
                              </span>
                            </li>
                          </ul>
                        )}
                        {!isLastRequirement && (
                          <p
                            className={cn(
                              "mb-0 whitespace-pre-wrap",
                              !isLaptop ? "leading-[1.4]" : "leading-[normal]",
                            )}
                          />
                        )}
                      </Fragment>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Key Skills */}
            {keySkills.length > 0 && (
              <div className="content-stretch flex flex-col gap-[16px] items-start relative shrink-0 w-full">
                <div className="content-stretch flex flex-col gap-[4px] items-start not-italic relative shrink-0 w-full">
                  <div
                    className={cn(
                      "content-stretch flex font-bold gap-[4px] items-start leading-[normal] relative shrink-0 text-[#001a32]",
                      !isLaptop ? "text-[18px]" : "text-[16px]",
                    )}
                  >
                    <p
                      style={{
                        fontFamily: "var(--font-be-vietnam-pro), sans-serif",
                      }}
                    >
                      Key Skills Match
                    </p>
                    <p
                      style={{
                        fontFamily: "var(--font-be-vietnam-pro), sans-serif",
                      }}
                    >
                      ({keySkills.filter((s) => s.matched).length}/
                      {keySkills.length})
                    </p>
                  </div>
                  <p
                    className="font-normal leading-[1.2] min-w-full relative shrink-0 text-[#6e6e6e] text-[14px] w-[min-content] whitespace-pre-wrap"
                    style={{
                      fontFamily: "var(--font-be-vietnam-pro), sans-serif",
                    }}
                  >
                    See which key skills you already have and which you can
                    develop next.
                  </p>
                </div>
                <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0">
                  {keySkills.map((skill, index) => (
                    <div
                      key={index}
                      className={cn(
                        "content-stretch flex gap-[10px] items-center justify-center px-[10px] py-[8px] relative rounded-[4px] shrink-0",
                        skill.matched ? "bg-[#ede9ff]" : "bg-[#f4f4f4]",
                      )}
                    >
                      <div
                        className={cn(
                          "flex flex-col justify-center leading-[0] not-italic relative shrink-0 text-[12px] whitespace-nowrap",
                          skill.matched
                            ? "font-semibold text-[#4e3aa6]"
                            : "font-medium text-[#4a4a4a]",
                        )}
                        style={{
                          fontFamily: "var(--font-be-vietnam-pro), sans-serif",
                        }}
                      >
                        <p className="leading-[1.2]">{skill.name}</p>
                      </div>
                      <div
                        className={cn(
                          "content-stretch flex items-center justify-center p-[7.2px] relative rounded-[72px] shrink-0 size-[16px]",
                          skill.matched ? "bg-[#8c72ff]" : "bg-[#cbcbcb]",
                        )}
                      >
                        <Icon
                          name="tick"
                          width={15}
                          height={15}
                          className={
                            skill.matched ? "text-white" : "text-white"
                          }
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Scroll Bar */}
          <div
            ref={scrollbarRef}
            className={cn(
              "content-stretch flex items-start justify-center px-[6px] py-0 relative shrink-0",
              !isLaptop ? "self-stretch h-[537px]" : "h-full",
            )}
          >
            {/* Scroll track line - full height */}
            <div
              className={cn(
                "absolute bg-[#cbcbcb] left-[calc(50%+0.5px)] rounded-[2px] top-0 translate-x-[-50%] w-px",
                !isLaptop ? "h-[537px]" : "h-[448px]",
              )}
            />
            {/* Scroll thumb - moves based on scroll position */}
            {scrollableHeight > 0 && (
              <div
                className="absolute bg-[#cbcbcb] left-[calc(50%+0.5px)] rounded-[2px] translate-x-[-50%] w-[4px] cursor-grab active:cursor-grabbing transition-[top] duration-100 ease-out"
                style={{
                  height: `${thumbHeight}px`,
                  top: `${thumbTop}px`,
                }}
              />
            )}
          </div>

          {/* Right Side Details */}
          <div
            className={cn(
              "content-stretch flex flex-col gap-[48px] items-start relative shrink-0",
              !isLaptop ? "flex-[1_0_0] min-h-px min-w-px" : "w-[174px]",
            )}
          >
            {matchPercentage !== undefined && (
              <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-full">
                <div className="content-stretch flex gap-[6px] items-center relative shrink-0 w-full">
                  <Icon
                    name="like"
                    width={isLaptop ? 20 : 24}
                    height={isLaptop ? 20 : 24}
                    className="text-[#001a32]"
                  />
                  <p
                    className={cn(
                      "font-bold leading-[1.2] not-italic relative shrink-0 text-[#001a32] tracking-[0.28px] uppercase",
                      !isLaptop ? "text-[14px]" : "text-[12px]",
                    )}
                    style={{
                      fontFamily: "var(--font-be-vietnam-pro), sans-serif",
                    }}
                  >
                    Match
                  </p>
                </div>
                <p
                  className={cn(
                    "font-medium not-italic relative shrink-0 text-[#6e6e6e] w-full whitespace-pre-wrap",
                    !isLaptop
                      ? "leading-[1.2] text-[14px]"
                      : "leading-[1.2] text-[12px]",
                  )}
                  style={{
                    fontFamily: "var(--font-be-vietnam-pro), sans-serif",
                  }}
                >
                  {matchPercentage}% Match
                </p>
              </div>
            )}

            {startDate && (
              <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-full">
                <div className="content-stretch flex gap-[6px] items-center relative shrink-0 w-full">
                  <Icon
                    name="calendar"
                    width={isLaptop ? 20 : 24}
                    height={isLaptop ? 20 : 24}
                    className="text-[#001a32]"
                  />
                  <p
                    className={cn(
                      "font-bold leading-[1.2] not-italic relative shrink-0 text-[#001a32] tracking-[0.28px] uppercase",
                      !isLaptop ? "text-[14px]" : "text-[12px]",
                    )}
                    style={{
                      fontFamily: "var(--font-be-vietnam-pro), sans-serif",
                    }}
                  >
                    Start Date
                  </p>
                </div>
                <p
                  className={cn(
                    "font-medium not-italic relative shrink-0 text-[#6e6e6e] w-full whitespace-pre-wrap",
                    !isLaptop
                      ? "leading-[1.2] text-[14px]"
                      : "leading-[1.2] text-[12px]",
                  )}
                  style={{
                    fontFamily: "var(--font-be-vietnam-pro), sans-serif",
                  }}
                >
                  {startDate}
                </p>
              </div>
            )}

            {shiftType && (
              <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-full">
                <div className="content-stretch flex gap-[6px] items-center relative shrink-0 w-full">
                  <Icon
                    name="clockshift"
                    width={isLaptop ? 20 : 24}
                    height={isLaptop ? 20 : 24}
                    className="text-[#001a32]"
                  />
                  <p
                    className={cn(
                      "font-bold leading-[1.2] not-italic relative shrink-0 text-[#001a32] tracking-[0.28px] uppercase",
                      !isLaptop ? "text-[14px]" : "text-[12px]",
                    )}
                    style={{
                      fontFamily: "var(--font-be-vietnam-pro), sans-serif",
                    }}
                  >
                    Shift Type
                  </p>
                </div>
                <div
                  className={cn(
                    "font-medium not-italic relative shrink-0 text-[#6e6e6e] w-full whitespace-pre-wrap",
                    !isLaptop
                      ? "leading-[1.2] text-[14px]"
                      : "leading-[normal] text-[12px]",
                  )}
                  style={{
                    fontFamily: "var(--font-be-vietnam-pro), sans-serif",
                  }}
                >
                  <p className="mb-0">{shiftType}</p>
                  {shiftSchedule && <p>{shiftSchedule}</p>}
                </div>
              </div>
            )}

            {locationName && (
              <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-full">
                <div className="content-stretch flex gap-[6px] items-center relative shrink-0 w-full">
                  <Icon
                    name="location"
                    width={isLaptop ? 20 : 24}
                    height={isLaptop ? 20 : 24}
                    className="text-[#001a32]"
                  />
                  <p
                    className={cn(
                      "font-bold leading-[1.2] not-italic relative shrink-0 text-[#001a32] tracking-[0.28px] uppercase",
                      !isLaptop ? "text-[14px]" : "text-[12px]",
                    )}
                    style={{
                      fontFamily: "var(--font-be-vietnam-pro), sans-serif",
                    }}
                  >
                    Location
                  </p>
                </div>
                <div
                  className={cn(
                    "font-medium not-italic relative shrink-0 text-[#6e6e6e] w-full whitespace-pre-wrap",
                    !isLaptop
                      ? "leading-[normal] text-[14px]"
                      : "leading-[normal] text-[12px]",
                  )}
                  style={{
                    fontFamily: "var(--font-be-vietnam-pro), sans-serif",
                  }}
                >
                  <p className="mb-0">{locationName}</p>
                  {locationAddress && <p>{locationAddress}</p>}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  },
);

AppliedJobExpandedCard.displayName = "AppliedJobExpandedCard";

/* ======================================
   BETTER MATCH DROPDOWN
   Based on Figma design: node-id 129-2000
====================================== */

export interface BetterMatchOptionData {
  id: BetterMatchOption;
  title: string;
  description: string;
}

const BETTER_MATCH_OPTIONS: BetterMatchOptionData[] = [
  {
    id: "not-right-specialty",
    title: "Not the right specialty",
    description: "This isn't the area I want to focus on right now.",
  },
  {
    id: "shift-doesnt-work",
    title: "Shift doesn't work for me",
    description: "The schedule doesn't match my availability or lifestyle.",
  },
  {
    id: "pay-too-low",
    title: "Pay is too low",
    description: "Doesn't meet my compensation expectations.",
  },
  {
    id: "location-not-ideal",
    title: "Location isn't ideal",
    description: "It's too far or not a region I'm open to.",
  },
  {
    id: "something-else",
    title: "Something else",
    description: "There's another reason this isn't quite right.",
  },
];

export interface BetterMatchDropdownProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "onChange"
> {
  selectedOption?: BetterMatchOption | null;
  onOptionSelect?: (option: BetterMatchOption) => void;
  className?: string;
}

export const BetterMatchDropdown = forwardRef<
  HTMLDivElement,
  BetterMatchDropdownProps
>(
  (
    { selectedOption = null, onOptionSelect, className = "", ...props },
    ref,
  ) => {
    const handleOptionClick = (option: BetterMatchOption) => {
      onOptionSelect?.(option);
    };

    return (
      <div
        ref={ref}
        className={cn(
          "bg-[#f4f4f4] flex flex-col items-start rounded-[15px] w-[402px]",
          className,
        )}
        role="listbox"
        {...props}
      >
        {BETTER_MATCH_OPTIONS.map((option) => {
          const isSelected = selectedOption === option.id;
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => handleOptionClick(option.id)}
              className={cn(
                "flex flex-col items-start px-[20px] py-[12px] rounded-[15px] w-full text-left",
                "hover:bg-[#e8e3ff]/50 transition-colors",
                isSelected
                  ? "bg-[#e8e3ff] border-2 border-[#8c72ff] border-solid"
                  : "bg-[#f4f4f4]",
              )}
              role="option"
              aria-selected={isSelected}
            >
              <div className="flex flex-col gap-[2px] items-start w-[362px]">
                <p
                  className="font-bold text-[#001a32] text-[15.33px] leading-[1.2] w-full"
                  style={{ fontFamily: "var(--font-lexend), sans-serif" }}
                >
                  {option.title}
                </p>
                <p
                  className="font-normal text-[#001a32] text-[14px] leading-[1.2] w-full"
                  style={{ fontFamily: "var(--font-lexend), sans-serif" }}
                >
                  {option.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    );
  },
);

BetterMatchDropdown.displayName = "BetterMatchDropdown";

/* ======================================
   JOB UPDATES TABS
   Based on Figma design: node-id 2020-18342
   Component Library: Job Updates Tabs
====================================== */

export interface JobUpdatesTabsProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "onChange"
> {
  activeTab: "applied" | "saved" | "matches";
  onTabChange: (tab: "applied" | "saved" | "matches") => void;
  appliedCount?: number;
  savedCount?: number;
  matchesCount?: number;
  className?: string;
}

export const JobUpdatesTabs = forwardRef<HTMLDivElement, JobUpdatesTabsProps>(
  (
    {
      activeTab,
      onTabChange,
      appliedCount = 0,
      savedCount = 0,
      matchesCount = 0,
      className = "",
      ...props
    },
    ref,
  ) => {
    return (
      <div
        ref={ref}
        className={cn(
          "content-stretch flex flex-col gap-[8px] items-center relative",
          className,
        )}
        {...props}
      >
        {/* Tabs Container */}
        <div className="content-stretch flex gap-[64px] items-center justify-center relative shrink-0 w-full">
          {/* Applied Tab */}
          <div
            className="content-stretch flex gap-[8px] items-center justify-center relative shrink-0 w-[132px] cursor-pointer"
            onClick={() => onTabChange("applied")}
          >
            {/* Applied Icon - Checkbox Checked */}
            <div className="relative shrink-0 size-[24px] flex items-center justify-center">
              <div className="absolute inset-[8.33%] flex items-center justify-center">
                <Icon
                  name="checkbox-checked"
                  width={20}
                  height={20}
                  className="text-[#363538]"
                />
              </div>
            </div>
            {/* Applied Label */}
            <div className="flex flex-col font-semibold justify-center leading-[0] not-italic relative shrink-0 text-[#001a32] text-[14px] text-center whitespace-nowrap">
              <p
                className="leading-[normal]"
                style={{
                  fontFamily: "var(--font-be-vietnam-pro), sans-serif",
                }}
              >
                Applied
              </p>
            </div>
            {/* Applied Badge */}
            <div className="bg-[#002532] content-stretch flex flex-col items-center justify-center p-[2px] relative rounded-[5px] shrink-0 size-[20px]">
              <div className="flex flex-col font-medium h-[12.641px] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-center text-white w-[13.905px]">
                <p
                  className="leading-[normal] whitespace-pre-wrap"
                  style={{
                    fontFamily: "var(--font-be-vietnam-pro), sans-serif",
                  }}
                >
                  {appliedCount}
                </p>
              </div>
            </div>
          </div>

          {/* Saved Tab */}
          <div
            className="content-stretch flex gap-[8px] items-center justify-center relative shrink-0 w-[132px] cursor-pointer"
            onClick={() => onTabChange("saved")}
          >
            {/* Saved Icon - Bookmark with p-[10px] padding */}
            <div className="flex items-center justify-center p-[10px] relative shrink-0 size-[24px]">
              <div className="h-[20px] relative shrink-0 w-[18px] flex items-center justify-center">
                <Icon
                  name="bookmark"
                  width={18}
                  height={20}
                  className="text-[#363538]"
                />
              </div>
            </div>
            {/* Saved Label - text-left alignment */}
            <div className="flex flex-col font-semibold justify-center leading-[0] not-italic relative shrink-0 text-[#001a32] text-[14px] text-left whitespace-nowrap">
              <p
                className="leading-[normal]"
                style={{
                  fontFamily: "var(--font-be-vietnam-pro), sans-serif",
                }}
              >
                Saved
              </p>
            </div>
            {/* Saved Badge */}
            <div className="bg-[#002532] content-stretch flex flex-col items-center justify-center p-[2px] relative rounded-[5px] shrink-0 size-[20px]">
              <div className="flex flex-col font-medium h-[12.641px] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-center text-white w-[13.905px]">
                <p
                  className="leading-[normal] whitespace-pre-wrap"
                  style={{
                    fontFamily: "var(--font-be-vietnam-pro), sans-serif",
                  }}
                >
                  {savedCount}
                </p>
              </div>
            </div>
          </div>

          {/* Matches Tab */}
          <div
            className="content-stretch flex gap-[8px] items-center justify-center relative shrink-0 w-[132px] cursor-pointer"
            onClick={() => onTabChange("matches")}
          >
            {/* Matches Icon - Rocket rotated 45deg */}
            <div className="flex items-center justify-center relative shrink-0 size-[24px]">
              <div className="flex items-center justify-center relative shrink-0 size-[24.701px]">
                <div className="flex items-center justify-center rotate-[45deg]">
                  <div className="h-[22.683px] relative w-[12.25px] flex items-center justify-center">
                    <Icon
                      name="rocket"
                      width={12.25}
                      height={22.683}
                      className="text-[#001a32]"
                    />
                  </div>
                </div>
              </div>
            </div>
            {/* Matches Label */}
            <div className="flex flex-col font-semibold justify-center leading-[0] not-italic relative shrink-0 text-[#001a32] text-[14px] text-center whitespace-nowrap">
              <p
                className="leading-[normal]"
                style={{
                  fontFamily: "var(--font-be-vietnam-pro), sans-serif",
                }}
              >
                Matches
              </p>
            </div>
            {/* Matches Badge - Purple */}
            <div className="bg-[#8c72ff] content-stretch flex flex-col items-center justify-center p-[2px] relative rounded-[5px] shrink-0 size-[20px]">
              <div className="flex flex-col font-medium h-[12.641px] justify-center leading-[0] not-italic relative shrink-0 text-[11px] text-center text-white w-[13.905px]">
                <p
                  className="leading-[normal] whitespace-pre-wrap"
                  style={{
                    fontFamily: "var(--font-be-vietnam-pro), sans-serif",
                  }}
                >
                  {matchesCount}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Bar Indicator */}
        <div className="h-[4px] relative shrink-0 w-full">
          {/* Base Bar Line - Centered to match tabs */}
          <div className="absolute h-0 top-[3px] left-1/2 -translate-x-1/2 w-[524px]">
            <div className="absolute inset-[-1.5px_0_0_0] border-t border-[#d9d9d9]" />
          </div>
          {/* Highlight Bar - Animated based on active tab */}
          <div
            className={cn(
              "absolute h-0 top-[2px] w-[136px] transition-all duration-300",
              activeTab === "applied" && "border-t-2 border-[#001a32]",
              activeTab === "saved" && "border-t-2 border-[#001a32]",
              activeTab === "matches" && "border-t-2 border-[#001a32]",
            )}
            style={{
              left:
                activeTab === "applied"
                  ? "calc(50% - 262px)"
                  : activeTab === "saved"
                    ? "calc(50% - 262px + 199px)"
                    : "calc(50% - 262px + 388px)",
            }}
          />
        </div>
      </div>
    );
  },
);

JobUpdatesTabs.displayName = "JobUpdatesTabs";
