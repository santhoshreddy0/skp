"use client";

import { useState, useRef, useEffect } from "react";
import { Icon } from "./Icon";
import { cn } from "@lib/utils";
import "./role-cards-expanded.css";
import { MatchCard } from "./compare-cards";
import {
  SalaryTag,
  MatchPercentTag,
  TimeToRoleTag,
  FasterTag,
  AvgTimeToRoleTag,
} from "./card-tags";

export interface RoleCardProps {
  variant?:
    | "desktop-small"
    | "desktop-expanded"
    | "laptop-small"
    | "laptop-expanded"
    | "desktop-small-NoFaster"
    | "laptop-small-NoFaster";
  roleTitle: string;
  salary?: string;
  matchPercent?: number;
  timeToRole?: string;
  certificate?: string;
  colorBar?: "green" | "blue" | "yellow";
  withFaster?: boolean;
  fasterText?: string;
  onCompare?: () => void;
  onSeeDetails?: () => void;
  onExplore?: () => void;
  /** When true, disable Explore button and show "No more roles to explore" hint (Z+1 empty). */
  exploreDisabled?: boolean;
  /** When true, show "No more roles to explore" near the Explore button. */
  exploreNoMoreHint?: boolean;
  /** Called when user hovers the Explore button (used to check Z+1 availability). */
  onExploreButtonHover?: () => void;
  onJobMatches?: () => void;
  /** When true, disable the Job Matches button on expanded cards. */
  jobMatchesDisabled?: boolean;
  className?: string;
  blurSensitiveData?: boolean; // Blur match % and years in unauth flow
  timeToRoleTagGray?: boolean; // Use gray styling for time to role tag (for unauth flow)
  // Compare roles props
  currentRole?: { title: string; salary: string };
  compareRoles?: Array<{
    title: string;
    salary: string;
    timeToRole: string;
    color: "green" | "yellow" | "blue";
    jobId?: string;
  }>;
  /** When user clicks "Compare role" on a sidebar compare card, open compare popup with that role selected */
  onCompareRole?: (role: {
    title: string;
    salary: string;
    timeToRole: string;
    color: "green" | "yellow" | "blue";
    jobId?: string;
  }) => void;
  // Expanded props
  providers?: number;
  description?: string;
  requirements?: { text: string; matched: boolean }[];
  education?: { text: string; matched: boolean }[];
  certifications?: { text: string; matched: boolean }[];
  keySkills?: { label: string; matched: boolean }[];
  avgTimeToRole?: string;
  careerProgression?: {
    roleTitle: string;
    isCurrent?: boolean;
    isCompleted?: boolean;
    timeToNext?: string;
  }[];
  onHeightCalculated?: (height: number) => void;
  /** When true, show skeleton pulse placeholders for detail sections in expanded cards */
  isLoading?: boolean;
}

const colorBarStyles = {
  green: "bg-[#9CBB8F]",
  blue: "bg-[#8CB5E1]",
  yellow: "bg-[#FFDD73]",
};

/** Format salary for "About the role" section: "160" | "145" -> "$160,000 per year", empty/0 -> "—" */
function formatSalaryAbout(salary: string | undefined): string {
  if (!salary || salary === "—" || salary.trim() === "") return "—";
  const cleaned = salary.replace(/,/g, "").replace(/K$/i, "").trim();
  const num = parseInt(cleaned, 10);
  if (Number.isNaN(num) || num <= 0) return "—";
  if (num >= 1000) {
    return `$${num.toLocaleString()} per year`;
  }
  return `$${(num * 1000).toLocaleString()} per year`;
}

// Default mock data for expanded card
const defaultRequirements = [
  { text: "Epic credentialed in ≥1 module", matched: true },
  { text: "2 years Clinical RN experience", matched: true },
  { text: "Epic credentialed in ≥1 module", matched: false },
  { text: "2 years Clinical RN experience", matched: false },
];

const defaultEducation = [
  { text: "Epic Credentialed Trainer (per module)", matched: true },
  { text: "BLS required", matched: true },
  { text: "Epic Credentialed Trainer (per module)", matched: false },
  { text: "BLS required", matched: false },
];

const defaultCertifications = [
  { text: "Epic Credentialed Trainer (per module)", matched: true },
  { text: "BLS required", matched: true },
  { text: "Epic Credentialed Trainer (per module)", matched: false },
  { text: "BLS required", matched: false },
];

const defaultKeySkills = [
  { label: "Epic Module Proficiency", matched: false },
  { label: "Adult Education & Curriculum Design", matched: false },
  { label: "Communication & Presentation", matched: false },
  { label: "Technical Troubleshooting", matched: false },
  { label: "Cross-functional Collaboration", matched: false },
];

const defaultDescription =
  "Leads training programs for nursing staff on epic modules, developing learning materials, delivering classroom and one-on-one sessions, and ensuring clinical staff uses EHR tools effectively.";

export function RoleCard({
  variant = "desktop-small",
  roleTitle,
  salary = "",
  matchPercent = 78,
  timeToRole,
  colorBar = "yellow",
  withFaster = false,
  fasterText = "2x faster to role",
  onCompare,
  onSeeDetails,
  onExplore,
  exploreDisabled = false,
  exploreNoMoreHint = false,
  onExploreButtonHover,
  onJobMatches,
  jobMatchesDisabled = false,
  className,
  blurSensitiveData = false,
  timeToRoleTagGray = false,
  // Compare roles props
  currentRole,
  compareRoles,
  onCompareRole,
  // Expanded props (providers = length of API response providers array)
  providers,
  description = defaultDescription,
  requirements = defaultRequirements,
  education = defaultEducation,
  certifications = defaultCertifications,
  keySkills = defaultKeySkills,
  avgTimeToRole,
  careerProgression = [],
  onHeightCalculated,
  isLoading = false,
}: RoleCardProps) {
  const barColor = colorBarStyles[colorBar];
  const [isTimeExpanded, setIsTimeExpanded] = useState(false);

  // Hooks for expanded variants (must be at top level)
  const desktopRoleScrollContainerRef = useRef<HTMLDivElement>(null);
  const [desktopRoleScrollPosition, setDesktopRoleScrollPosition] = useState(0);
  const [desktopRoleIsDragging, setDesktopRoleIsDragging] = useState(false);
  const [desktopRoleThumbHeight, setDesktopRoleThumbHeight] = useState(56);

  const laptopRoleScrollContainerRef = useRef<HTMLDivElement>(null);
  const laptopRoleScrollbarRef = useRef<HTMLDivElement>(null);
  const [laptopRoleScrollPosition, setLaptopRoleScrollPosition] = useState(0);
  const [laptopRoleIsDragging, setLaptopRoleIsDragging] = useState(false);
  const [laptopRoleThumbHeight, setLaptopRoleThumbHeight] = useState(56);
  const [laptopRoleScrollbarHeight, setLaptopRoleScrollbarHeight] = useState(0);

  // Desktop expanded scrollbar hooks (must be at top level)
  const desktopScrollbarRef = useRef<HTMLDivElement>(null);
  const [desktopScrollbarHeight, setDesktopScrollbarHeight] = useState(0);

  // Responsive height calculation for expanded cards
  // Initialize with calculated height if in browser, otherwise max height
  const calculateInitialHeights = () => {
    if (variant !== "desktop-expanded" && variant !== "laptop-expanded") {
      return { cardHeight: null, detailsHeight: null };
    }

    if (typeof window === "undefined") {
      // SSR: use max heights
      const maxCardHeight = variant === "desktop-expanded" ? 792 : 648;
      const maxDetailsHeight = variant === "desktop-expanded" ? 528 : 432;
      return { cardHeight: maxCardHeight, detailsHeight: maxDetailsHeight };
    }

    // Browser: calculate actual heights
    const vh = window.innerHeight;
    const vw = window.innerWidth;
    const cardTopSpacing = 36;
    const gap = 36;
    const promptBarBottom = 36;
    const isSmallHeight = vh < 1024;
    const promptBarHeight = isSmallHeight ? 144 : vw >= 1475 ? 172 : 144;
    const maxCardHeight = variant === "desktop-expanded" ? 792 : 648;
    const availableSpace =
      vh - cardTopSpacing - gap - promptBarHeight - promptBarBottom;
    const viewportThreshold = variant === "desktop-expanded" ? 1080 : 900;
    const calculatedCardHeight =
      vh < viewportThreshold
        ? Math.min(maxCardHeight, availableSpace)
        : maxCardHeight;

    // Calculate details height
    const headerHeight = variant === "desktop-expanded" ? 76 : 60;
    const ctaHeight = variant === "desktop-expanded" ? 44 : 36;
    const cardVerticalPadding = 72;
    const gapBetweenSections = variant === "desktop-expanded" ? 36 : 24;
    const totalGapBetweenSections = gapBetweenSections * 2;
    const availableDetailsHeight =
      calculatedCardHeight -
      headerHeight -
      ctaHeight -
      cardVerticalPadding -
      totalGapBetweenSections;
    const minDetailsHeight = variant === "desktop-expanded" ? 300 : 250;
    const maxDetailsHeight = variant === "desktop-expanded" ? 528 : 432;
    const constrainedDetailsHeight = Math.max(
      minDetailsHeight,
      Math.min(maxDetailsHeight, availableDetailsHeight),
    );

    return {
      cardHeight: calculatedCardHeight,
      detailsHeight: constrainedDetailsHeight,
    };
  };

  const initialHeights = calculateInitialHeights();
  const [actualCardHeight, setActualCardHeight] = useState<number | null>(
    initialHeights.cardHeight,
  );
  const [detailsSectionHeight, setDetailsSectionHeight] = useState<
    number | null
  >(initialHeights.detailsHeight);

  // Calculate responsive heights for expanded cards
  useEffect(() => {
    if (variant !== "desktop-expanded" && variant !== "laptop-expanded") return;

    const calculateHeights = () => {
      const vh = window.innerHeight;
      const vw = window.innerWidth;

      // Constants
      const cardTopSpacing = 36;
      const gap = 36;
      const promptBarBottom = 36;

      // Determine prompt bar height (keep current logic)
      const isSmallHeight = vh < 1024;
      const promptBarHeight = isSmallHeight ? 144 : vw >= 1475 ? 172 : 144;

      // Max card dimensions
      const maxCardHeight = variant === "desktop-expanded" ? 792 : 648;

      // Calculate available space for card
      const availableSpace =
        vh - cardTopSpacing - gap - promptBarHeight - promptBarBottom;

      // Calculate actual card height
      // If viewport < 1080px (desktop) or < 900px (laptop), shrink card
      const viewportThreshold = variant === "desktop-expanded" ? 1080 : 900;
      const calculatedCardHeight =
        vh < viewportThreshold
          ? Math.min(maxCardHeight, availableSpace)
          : maxCardHeight;

      // Estimate header and CTA heights
      const headerHeight = variant === "desktop-expanded" ? 76 : 60;
      const ctaHeight = variant === "desktop-expanded" ? 44 : 36;
      const cardVerticalPadding = 72; // 36px top + 36px bottom (p-[36px])
      const gapBetweenSections = variant === "desktop-expanded" ? 36 : 24;
      const totalGapBetweenSections = gapBetweenSections * 2;

      // Calculate available height for Details & Compare section
      const availableDetailsHeight =
        calculatedCardHeight -
        headerHeight -
        ctaHeight -
        cardVerticalPadding -
        totalGapBetweenSections;

      // Set constraints
      const minDetailsHeight = variant === "desktop-expanded" ? 300 : 250;
      const maxDetailsHeight = variant === "desktop-expanded" ? 528 : 432;

      const constrainedDetailsHeight = Math.max(
        minDetailsHeight,
        Math.min(maxDetailsHeight, availableDetailsHeight),
      );

      setActualCardHeight(calculatedCardHeight);
      setDetailsSectionHeight(constrainedDetailsHeight);

      // Notify parent component of calculated height
      if (onHeightCalculated) {
        onHeightCalculated(calculatedCardHeight);
      }
    };

    calculateHeights();
    window.addEventListener("resize", calculateHeights);
    return () => window.removeEventListener("resize", calculateHeights);
  }, [variant]);

  // Desktop Expanded useEffect
  useEffect(() => {
    if (variant !== "desktop-expanded") return;
    const container = desktopRoleScrollContainerRef.current;
    if (!container) return;

    const updateScrollPosition = () => {
      const { scrollTop, scrollHeight, clientHeight } = container;
      const maxScroll = scrollHeight - clientHeight;
      const scrollPercent = maxScroll > 0 ? scrollTop / maxScroll : 0;
      setDesktopRoleScrollPosition(scrollPercent);

      const visibleRatio = clientHeight / scrollHeight;
      const calculatedThumbHeight = Math.max(56, clientHeight * visibleRatio);
      setDesktopRoleThumbHeight(calculatedThumbHeight);
    };

    container.addEventListener("scroll", updateScrollPosition);
    updateScrollPosition();

    return () => container.removeEventListener("scroll", updateScrollPosition);
  }, [variant]);

  // Laptop Expanded useEffect
  useEffect(() => {
    if (variant !== "laptop-expanded") return;
    const container = laptopRoleScrollContainerRef.current;
    const scrollbar = laptopRoleScrollbarRef.current;
    if (!container || !scrollbar) return;

    const updateScrollPosition = () => {
      const { scrollTop, scrollHeight, clientHeight } = container;
      const maxScroll = scrollHeight - clientHeight;
      const scrollPercent = maxScroll > 0 ? scrollTop / maxScroll : 0;
      setLaptopRoleScrollPosition(scrollPercent);

      const visibleRatio = clientHeight / scrollHeight;
      const calculatedThumbHeight = Math.max(56, clientHeight * visibleRatio);
      setLaptopRoleThumbHeight(calculatedThumbHeight);
      setLaptopRoleScrollbarHeight(scrollbar.clientHeight);
    };

    container.addEventListener("scroll", updateScrollPosition);
    const resizeObserver = new ResizeObserver(updateScrollPosition);
    resizeObserver.observe(container);
    resizeObserver.observe(scrollbar);
    updateScrollPosition();

    return () => {
      container.removeEventListener("scroll", updateScrollPosition);
      resizeObserver.disconnect();
    };
  }, [variant]);

  // Desktop expanded scrollbar height effect
  useEffect(() => {
    if (variant !== "desktop-expanded") return;
    const scrollbar = desktopScrollbarRef.current;
    if (!scrollbar) return;
    const updateHeight = () =>
      setDesktopScrollbarHeight(scrollbar.clientHeight);
    const resizeObserver = new ResizeObserver(updateHeight);
    resizeObserver.observe(scrollbar);
    updateHeight();
    return () => resizeObserver.disconnect();
  }, [variant]);

  // Desktop Small
  if (variant === "desktop-small") {
    return (
      <div
        className={cn(
          "bg-white rounded-[10px] shadow-[2px_2px_7px_2px_rgba(191,191,191,0.25)]",
          "flex items-start w-[400px] h-[195px] overflow-hidden",
          className,
        )}
      >
        {/* Color Bar */}
        <div
          className={cn(
            "self-stretch w-[8px] rounded-l-[10px] shrink-0",
            barColor,
          )}
        />

        {/* Content */}
        <div className="w-[392px] h-full flex flex-col gap-[16px] items-start justify-center p-[16px]">
          {/* Role, Tags, Timeline */}
          <div className="flex flex-col gap-[8px] items-start w-full">
            {/* Certificate Tag - 2x faster to role */}
            {withFaster && <FasterTag value={fasterText} />}

            {/* Role Name */}
            <h3 className="font-[family-name:var(--font-lexend)] text-[20px] font-semibold text-[#001a32] w-full line-clamp-1 overflow-ellipsis">
              {roleTitle}
            </h3>

            {/* Tags Row */}
            <div className="flex gap-[8px] items-center w-full">
              {salary && salary !== "—" && salary !== "0" && (
                <SalaryTag value={salary} />
              )}
              <MatchPercentTag
                value={matchPercent}
                blurSensitiveData={blurSensitiveData}
              />
              <TimeToRoleTag
                value={timeToRole ?? "—"}
                blurSensitiveData={blurSensitiveData}
                variant={timeToRoleTagGray ? "gray" : "purple"}
              />
            </div>
          </div>

          {/* Divider */}
          <div
            className="w-full shrink-0"
            style={{ height: 2, backgroundColor: "#f4f4f4" }}
          />

          {/* CTA Buttons */}
          <div className="flex gap-[8px] items-start justify-end w-full">
            <button
              onClick={onCompare}
              className="w-[150px] h-[36px] rounded-[35px] bg-white border border-[#46e9d9] font-[family-name:var(--font-lexend)] text-[12px] font-medium text-[#001a32] hover:bg-[#46e9d9]/10 transition-colors"
            >
              Compare role
            </button>
            <button
              onClick={onSeeDetails}
              className="w-[150px] h-[36px] rounded-[35px] bg-[#46e9d9] font-[family-name:var(--font-lexend)] text-[12px] font-medium text-[#001a32] hover:bg-[#46e9d9]/90 transition-colors"
            >
              See details
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Desktop Small without Faster
  if (variant === "desktop-small-NoFaster") {
    return (
      <div
        className={cn(
          "bg-white rounded-[10px] shadow-[2px_2px_7px_2px_rgba(191,191,191,0.25)]",
          "relative flex items-start overflow-hidden",
          withFaster ? "w-[400px] h-[195px]" : "w-[400px] h-[161px]",
          className,
        )}
      >
        <div
          className={cn(
            "absolute left-0 top-0 h-full w-[8px] rounded-l-[10px]",
            barColor,
          )}
        />

        <div className="flex-1 flex flex-col gap-4 items-start justify-end min-h-0 py-4 pl-6 pr-4">
          <div className="flex flex-col gap-2 items-start w-full">
            {withFaster && <FasterTag value={fasterText} />}
            <div className="flex flex-col gap-2 items-start w-full">
              <h3 className="font-[family-name:var(--font-lexend)] text-[20px] font-semibold text-[#001a32] line-clamp-1 overflow-ellipsis">
                {roleTitle}
              </h3>
              <div className="flex flex-wrap gap-2">
                {salary && salary !== "—" && salary !== "0" && (
                  <SalaryTag value={salary} />
                )}
                <MatchPercentTag
                  value={matchPercent}
                  blurSensitiveData={blurSensitiveData}
                />
                <TimeToRoleTag
                  value={timeToRole ?? "—"}
                  blurSensitiveData={blurSensitiveData}
                  variant={timeToRoleTagGray ? "gray" : "purple"}
                />
              </div>
            </div>
          </div>

          <div className="w-[360px] h-[2px] bg-[#F4F4F4]" />

          <div className="flex gap-2 pl-13">
            <button
              onClick={onCompare}
              className="flex-1 w-37.5 h-9 rounded-full bg-white border border-[#46e9d9] text-[#001a32] text-xs font-medium hover:bg-[#46e9d9] transition-colors"
            >
              Compare role
            </button>
            <button
              onClick={onSeeDetails}
              className="flex-1 w-37.5 h-9 rounded-full bg-[#46e9d9] text-[#001a32] text-xs font-medium hover:bg-[#46e9d9]/90 transition-colors"
            >
              See details
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Laptop Small
  if (variant === "laptop-small") {
    return (
      <div
        className={cn(
          "bg-white rounded-[10px] shadow-[2px_2px_7px_2px_rgba(191,191,191,0.25)]",
          "relative flex items-start overflow-hidden",
          withFaster ? "w-[340px] h-[182px]" : "w-[340px] h-[148px]",
          className,
        )}
      >
        <div
          className={cn(
            "absolute left-0 top-0 h-full w-[8px] rounded-l-[10px]",
            barColor,
          )}
        />

        <div className="flex-1 flex flex-col gap-3 items-start justify-end min-h-0 p-4 pl-6">
          <div className="flex flex-col gap-2 items-start w-full">
            {withFaster && <FasterTag value={fasterText} />}
            <h3 className="font-[family-name:var(--font-lexend)] text-[16px] font-semibold text-[#001a32] line-clamp-1 overflow-ellipsis">
              {roleTitle}
            </h3>
            <div className="flex flex-wrap gap-2">
              {salary && salary !== "—" && salary !== "0" && (
                <SalaryTag value={salary} />
              )}
              <MatchPercentTag
                value={matchPercent}
                blurSensitiveData={blurSensitiveData}
              />
              <TimeToRoleTag
                value={timeToRole ?? "—"}
                blurSensitiveData={blurSensitiveData}
                variant={timeToRoleTagGray ? "gray" : "purple"}
              />
            </div>
          </div>

          <div className=" w-75 h-[2px] bg-[#F4F4F4]" />

          <div className="flex gap-2 pl-13">
            <button
              onClick={onCompare}
              className="flex-1 w-30 h-8 rounded-full bg-white border border-[#46e9d9] text-[#001a32] text-[11px] font-medium hover:bg-[#46e9d9] transition-colors"
            >
              Compare role
            </button>
            <button
              onClick={onSeeDetails}
              className="flex-1 w-30 h-8 rounded-full bg-[#46e9d9] text-[#001a32] text-[11px] font-medium hover:bg-[#46e9d9]/90 transition-colors"
            >
              See details
            </button>
          </div>
        </div>
      </div>
    );
  }

  // laptop Small without Faster
  if (variant === "laptop-small-NoFaster") {
    return (
      <div
        className={cn(
          "bg-white rounded-[10px] shadow-[2px_2px_7px_2px_rgba(191,191,191,0.25)]",
          "relative flex items-start overflow-hidden",
          withFaster ? "w-[340px] h-[182px]" : "w-[340px] h-[148px]",
          className,
        )}
      >
        <div
          className={cn(
            "absolute left-0 top-0 h-full w-[8px] rounded-l-[10px]",
            barColor,
          )}
        />

        <div className="flex-1 flex flex-col gap-3 items-start justify-end min-h-0 p-4 pl-6">
          <div className="flex flex-col gap-2 items-start w-full">
            {withFaster && <FasterTag value={fasterText} />}
            <h3 className="font-[family-name:var(--font-lexend)] text-[16px] font-semibold text-[#001a32] line-clamp-1 overflow-ellipsis">
              {roleTitle}
            </h3>
            <div className="flex flex-wrap gap-2">
              {salary && salary !== "—" && salary !== "0" && (
                <SalaryTag value={salary} />
              )}
              <MatchPercentTag
                value={matchPercent}
                blurSensitiveData={blurSensitiveData}
              />
              <TimeToRoleTag
                value={timeToRole ?? "—"}
                blurSensitiveData={blurSensitiveData}
                variant={timeToRoleTagGray ? "gray" : "purple"}
              />
            </div>
          </div>

          <div className="w-full h-[2px] bg-[#F4F4F4]" />

          <div className="flex gap-2 pl-13">
            <button
              onClick={onCompare}
              className="flex-1 h-8 w-30 rounded-full bg-white border border-[#46e9d9] text-[#001a32] text-[12px] font-medium hover:bg-[#46e9d9] transition-colors"
            >
              Compare role
            </button>
            <button
              onClick={onSeeDetails}
              className="flex-1 h-8 w-30 rounded-full bg-[#46e9d9] text-[#001a32] text-[12px] font-medium hover:bg-[#46e9d9]/90 transition-colors"
            >
              See details
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Desktop Expanded (1920px screens)
  if (variant === "desktop-expanded") {
    const handleScrollbarClick = (e: React.MouseEvent<HTMLDivElement>) => {
      const container = desktopRoleScrollContainerRef.current;
      if (!container) return;

      const scrollbar = e.currentTarget;
      const rect = scrollbar.getBoundingClientRect();
      const clickY = e.clientY - rect.top;
      const clickPercent = clickY / rect.height;

      const { scrollHeight, clientHeight } = container;
      const maxScroll = scrollHeight - clientHeight;
      container.scrollTop = clickPercent * maxScroll;
    };

    const handleThumbMouseDown = (e: React.MouseEvent) => {
      e.preventDefault();
      setDesktopRoleIsDragging(true);
      const container = desktopRoleScrollContainerRef.current;
      if (!container) return;

      const startY = e.clientY;
      const startScrollTop = container.scrollTop;
      const { scrollHeight, clientHeight } = container;
      const maxScroll = scrollHeight - clientHeight;
      const maxThumbTop = desktopScrollbarHeight - desktopRoleThumbHeight;

      const handleMouseMove = (moveEvent: MouseEvent) => {
        const deltaY = moveEvent.clientY - startY;
        const scrollbarRatio = maxScroll / maxThumbTop;
        const newScrollTop = startScrollTop + deltaY * scrollbarRatio;
        container.scrollTop = Math.max(0, Math.min(maxScroll, newScrollTop));
      };

      const handleMouseUp = () => {
        setDesktopRoleIsDragging(false);
        document.removeEventListener("mousemove", handleMouseMove);
        document.removeEventListener("mouseup", handleMouseUp);
      };

      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
    };

    const maxThumbTop = desktopScrollbarHeight - desktopRoleThumbHeight;
    const thumbTop = desktopRoleScrollPosition * maxThumbTop;

    return (
      <div
        className={cn(
          "bg-white rounded-[12px] shadow-[2px_2px_7px_2px_rgba(191,191,191,0.25)]",
          "relative flex items-center overflow-hidden",
          "box-border w-full max-w-[1164px] 2k:max-w-[1400px]",
          className,
        )}
        style={{
          height: actualCardHeight !== null ? `${actualCardHeight}px` : "792px",
          maxHeight: "792px",
        }}
      >
        <div
          className={cn(
            "self-stretch w-[12px] rounded-l-[12px] shrink-0",
            barColor,
          )}
        />

        <div className="expanded-role-card-content">
          {/* Role Header */}
          <div className="flex flex-col gap-[12px] items-start w-full shrink-0">
            <h2 className="font-[family-name:var(--font-lexend)] text-[24px] font-bold text-[#001a32] leading-[32px] w-full max-w-[562px] 2k:max-w-[700px]">
              {roleTitle}
            </h2>
            <div className="flex gap-[10px] h-[32px] items-center">
              {isLoading ? (
                <div className="h-4 w-48 bg-gray-200 rounded animate-pulse" />
              ) : (
                <>
                  <span className="font-[family-name:var(--font-lexend)] text-[14px] font-medium text-[#7d7d7d]">
                    Offered by +{providers} providers
                  </span>
                  <div className="flex -space-x-3">
                    {[1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className="w-8 h-8 rounded-full bg-gray-300 border-2 border-white"
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Details & Compare Cards */}
          <div
            className="flex gap-[48px] items-start w-full max-w-[1080px] 2k:max-w-[1280px] min-h-0 min-w-0"
            style={
              detailsSectionHeight !== null
                ? {
                    height: `${detailsSectionHeight}px`,
                    minHeight: "300px",
                    maxHeight: "528px",
                  }
                : { height: "528px", minHeight: "300px", maxHeight: "528px" }
            }
          >
            {/* Details & Descriptions Scroll */}
            <div
              ref={desktopRoleScrollContainerRef}
              className="w-full min-w-0 max-w-[672px] 2k:max-w-[800px] flex flex-col gap-[24px] items-start overflow-x-clip overflow-y-auto hide-scrollbar shrink-0 flex-1"
              style={
                detailsSectionHeight !== null
                  ? { height: `${detailsSectionHeight}px` }
                  : { height: "528px" }
              }
            >
              {/* Details Sections */}
              <div className="flex flex-col gap-[16px] items-start w-full">
                {/* Timeline Dropdown */}
                <button
                  onClick={() => {
                    if (blurSensitiveData) return;
                    setIsTimeExpanded(!isTimeExpanded);
                  }}
                  className={cn(
                    "bg-white border border-[#f4f4f4] px-[16px] py-[20px] w-full h-[64px] flex items-center justify-between transition-colors focus:outline-none focus-visible:outline-none focus:ring-0",
                    !blurSensitiveData && "hover:bg-gray-50",
                    isTimeExpanded
                      ? "rounded-t-[8px] rounded-b-none"
                      : "rounded-[8px]",
                  )}
                >
                  <div className="flex gap-[20px] items-center">
                    <span className="font-[family-name:var(--font-be-vietnam-pro)] text-[14px] text-[#001a32] leading-[1.4]">
                      Your estimated time to reach this role
                    </span>
                    <div className="flex gap-[12px] items-center">
                      <TimeToRoleTag
                        value={timeToRole ?? "—"}
                        blurSensitiveData={blurSensitiveData}
                        variant="purple"
                        className="h-[32px] px-[8px] gap-[6px] [&_span]:text-[14px]"
                      />
                      {avgTimeToRole && avgTimeToRole !== "—" && (
                        <AvgTimeToRoleTag value={avgTimeToRole} />
                      )}
                    </div>
                  </div>
                  {!blurSensitiveData && (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="15"
                      height="8"
                      viewBox="0 0 15 8"
                      fill="none"
                      className={cn(
                        "transition-transform duration-200",
                        isTimeExpanded && "rotate-180",
                      )}
                    >
                      <path
                        d="M2.02157 0.319519C1.55911 -0.106507 0.80931 -0.106506 0.346847 0.319521C-0.115616 0.745547 -0.115616 1.43627 0.346848 1.8623L6.66265 7.68048C6.88473 7.88507 7.18594 8 7.50001 8C7.81408 8 8.11529 7.88507 8.33737 7.68048L14.6532 1.8623C15.1156 1.43627 15.1156 0.745546 14.6532 0.319519C14.1907 -0.106507 13.4409 -0.106506 12.9784 0.319521L7.50001 5.36631L2.02157 0.319519Z"
                        fill="#001A32"
                      />
                    </svg>
                  )}
                </button>
                {isTimeExpanded &&
                  !blurSensitiveData &&
                  careerProgression.length > 0 && (
                    <div className="w-full px-5 py-4 bg-white border border-[#f4f4f4] border-t-0 rounded-b-lg">
                      <div className="relative flex flex-col">
                        {careerProgression.map((role, index) => {
                          const isLast = index === careerProgression.length - 1;
                          const isFirst = index === 0;
                          const isMiddle = !isFirst && !isLast;
                          const circleSize = isMiddle
                            ? "w-2.5 h-2.5"
                            : "w-4 h-4";
                          const innerCircleSize = "w-2.5 h-2.5";
                          const isPreviousToDestination =
                            index === careerProgression.length - 2;
                          const timeToNextDisplay =
                            isPreviousToDestination && timeToRole
                              ? timeToRole
                              : role.timeToNext;

                          return (
                            <div
                              key={index}
                              className="relative z-10 flex items-stretch gap-4 min-h-[4.5rem]"
                            >
                              <div className="flex flex-col items-center shrink-0 w-4 self-stretch">
                                <div
                                  className={cn(
                                    "relative z-10 flex items-center justify-center shrink-0 w-full min-h-[1rem]",
                                    isMiddle && "min-h-[0.625rem]",
                                  )}
                                >
                                  <div
                                    className={cn(
                                      "rounded-full border border-[#8c72ff] bg-white shadow-[1px_1px_5px_1px_rgba(140,114,255,0.20)] flex items-center justify-center",
                                      circleSize,
                                    )}
                                  >
                                    <div
                                      className={cn(
                                        "rounded-full bg-[#8c72ff] border border-[#8c72ff]",
                                        innerCircleSize,
                                      )}
                                    />
                                  </div>
                                </div>
                                {!isLast && (
                                  <div
                                    className="w-0.5 flex-1 min-h-0 -mt-0.5 bg-[#ede9ff] -translate-x-1/2 shrink-0 relative z-0"
                                    aria-hidden
                                  />
                                )}
                              </div>
                              <div className="flex flex-col justify-start flex-1 min-w-0 pt-0 pb-1">
                                <div
                                  className={cn(
                                    "flex items-center gap-4.5 flex-wrap min-h-[1rem]",
                                    isMiddle && "min-h-[0.625rem]",
                                  )}
                                >
                                  <span className="text-sm font-medium text-neutral-700">
                                    {role.roleTitle}{" "}
                                  </span>
                                  {role.isCurrent && (
                                    <span className="w-14 h-4 bg-[#ede9ff] rounded flex items-center justify-center shrink-0">
                                      <span className="text-[9px] font-medium text-[#8c72ff] leading-3">
                                        present
                                      </span>
                                    </span>
                                  )}
                                </div>
                                {timeToNextDisplay && !isLast && (
                                  <span className="text-[10px] font-medium text-[#8c72ff] leading-3 mt-1.5 pt-[15px] block">
                                    Time to next role:{" "}
                                    <span
                                      style={
                                        blurSensitiveData
                                          ? {
                                              filter: "blur(3px)",
                                              display: "inline-block",
                                            }
                                          : undefined
                                      }
                                    >
                                      {timeToNextDisplay}
                                    </span>
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                {/* About the role */}
                <p className="font-[family-name:var(--font-be-vietnam-pro)] text-[18px] font-bold text-[#001a32] leading-[1.2]">
                  About the role
                </p>
                <div className="flex gap-[36px] items-start">
                  <div className="flex flex-col gap-[8px] items-start">
                    <p className="font-[family-name:var(--font-be-vietnam-pro)] text-[14px] font-semibold text-[#001a32] leading-[1.2]">
                      Salary
                    </p>
                    <div className="flex gap-[4px] items-center font-[family-name:var(--font-be-vietnam-pro)] text-[14px] font-medium text-[#001a32] leading-[1.2]">
                      {isLoading ? (
                        <div className="h-4 w-32 bg-gray-200 rounded animate-pulse" />
                      ) : (
                        formatSalaryAbout(salary)
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col gap-[8px] items-start">
                    <p className="font-[family-name:var(--font-be-vietnam-pro)] text-[14px] font-semibold text-[#001a32] leading-[1.2]">
                      Match
                    </p>
                    <div className="flex gap-[4px] items-center font-[family-name:var(--font-be-vietnam-pro)] text-[14px] font-medium text-[#001a32] leading-[1.2]">
                      <Icon name="thumbs-up" size="xs" />
                      <span>
                        <span
                          style={
                            blurSensitiveData
                              ? { filter: "blur(3px)", display: "inline-block" }
                              : undefined
                          }
                        >
                          {matchPercent}%
                        </span>
                        {blurSensitiveData ? " " : ""}Match
                      </span>
                    </div>
                  </div>
                </div>
                {isLoading ? (
                  <div className="flex flex-col gap-2 w-full">
                    <div className="h-4 w-full bg-gray-200 rounded animate-pulse" />
                    <div className="h-4 w-3/4 bg-gray-200 rounded animate-pulse" />
                    <div className="h-4 w-5/6 bg-gray-200 rounded animate-pulse" />
                  </div>
                ) : description ? (
                  <p className="font-[family-name:var(--font-be-vietnam-pro)] text-[14px] text-[#001a32] leading-[1.4]">
                    {description}
                  </p>
                ) : null}
              </div>

              {/* Description Sections */}
              {isLoading ? (
                <div className="flex flex-col gap-[24px] items-start w-full">
                  {/* Skeleton: Requirements */}
                  <div className="flex flex-col gap-[12px] items-start w-full">
                    <div className="h-5 w-32 bg-gray-200 rounded animate-pulse" />
                    <div className="flex flex-col gap-2 w-full">
                      <div className="h-4 w-3/4 bg-gray-200 rounded animate-pulse" />
                      <div className="h-4 w-2/3 bg-gray-200 rounded animate-pulse" />
                      <div className="h-4 w-1/2 bg-gray-200 rounded animate-pulse" />
                    </div>
                  </div>
                  {/* Skeleton: Education */}
                  <div className="flex flex-col gap-[12px] items-start w-full">
                    <div className="h-5 w-28 bg-gray-200 rounded animate-pulse" />
                    <div className="flex flex-col gap-2 w-full">
                      <div className="h-4 w-2/3 bg-gray-200 rounded animate-pulse" />
                      <div className="h-4 w-1/2 bg-gray-200 rounded animate-pulse" />
                    </div>
                  </div>
                  {/* Skeleton: Certifications */}
                  <div className="flex flex-col gap-[12px] items-start w-full">
                    <div className="h-5 w-36 bg-gray-200 rounded animate-pulse" />
                    <div className="flex flex-col gap-2 w-full">
                      <div className="h-4 w-3/5 bg-gray-200 rounded animate-pulse" />
                      <div className="h-4 w-1/2 bg-gray-200 rounded animate-pulse" />
                    </div>
                  </div>
                  {/* Skeleton: Key Skills */}
                  <div className="flex flex-col gap-[12px] items-start w-full">
                    <div className="h-5 w-40 bg-gray-200 rounded animate-pulse" />
                    <div className="flex flex-wrap gap-2">
                      <div className="h-10 w-24 bg-gray-200 rounded animate-pulse" />
                      <div className="h-10 w-32 bg-gray-200 rounded animate-pulse" />
                      <div className="h-10 w-28 bg-gray-200 rounded animate-pulse" />
                      <div className="h-10 w-20 bg-gray-200 rounded animate-pulse" />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-[16px] items-start w-full">
                  {/* Requirements */}
                  {requirements.length > 0 && (
                    <div className="flex flex-col gap-[16px] items-start w-full">
                      <div className="flex gap-[12px] items-center text-[18px] leading-[1.2]">
                        <span className="font-[family-name:var(--font-be-vietnam-pro)] font-bold text-[#001a32]">
                          Requirements
                        </span>
                        {!blurSensitiveData && (
                          <span className="font-[family-name:var(--font-be-vietnam-pro)] font-medium text-[#8c72ff]">
                            ({requirements.filter((r) => r.matched).length}/
                            {requirements.length})
                          </span>
                        )}
                      </div>
                      <div className="flex flex-col font-[family-name:var(--font-be-vietnam-pro)] text-[14px] leading-[1.4]">
                        <ul
                          className={`list-disc ms-[20px] ${blurSensitiveData ? "text-[#cbcbcb]" : "text-[#001a32]"}`}
                        >
                          {requirements
                            .filter((r) => r.matched)
                            .map((req, i) => (
                              <li
                                key={i}
                                style={
                                  blurSensitiveData
                                    ? { filter: "blur(3px)" }
                                    : undefined
                                }
                              >
                                {req.text}
                              </li>
                            ))}
                        </ul>
                        <ul className="list-disc ms-[20px] text-[#cbcbcb]">
                          {requirements
                            .filter((r) => !r.matched)
                            .map((req, i) => (
                              <li
                                key={i}
                                style={
                                  blurSensitiveData
                                    ? { filter: "blur(3px)" }
                                    : undefined
                                }
                              >
                                {req.text}
                              </li>
                            ))}
                        </ul>
                      </div>
                    </div>
                  )}

                  {/* Education */}
                  {education.length > 0 && (
                    <div className="flex flex-col gap-[16px] items-start w-full">
                      <div className="flex gap-[12px] items-center text-[18px] leading-[1.2]">
                        <span className="font-[family-name:var(--font-be-vietnam-pro)] font-bold text-[#001a32]">
                          Education
                        </span>
                        {!blurSensitiveData && (
                          <span className="font-[family-name:var(--font-be-vietnam-pro)] font-medium text-[#8c72ff]">
                            ({education.filter((e) => e.matched).length}/
                            {education.length})
                          </span>
                        )}
                      </div>
                      <div className="flex flex-col font-[family-name:var(--font-be-vietnam-pro)] text-[14px] leading-[1.4]">
                        <ul
                          className={`list-disc ms-[20px] ${blurSensitiveData ? "text-[#cbcbcb]" : "text-[#001a32]"}`}
                        >
                          {education
                            .filter((e) => e.matched)
                            .map((edu, i) => (
                              <li
                                key={i}
                                style={
                                  blurSensitiveData
                                    ? { filter: "blur(3px)" }
                                    : undefined
                                }
                              >
                                {edu.text}
                              </li>
                            ))}
                        </ul>
                        <ul className="list-disc ms-[20px] text-[#cbcbcb]">
                          {education
                            .filter((e) => !e.matched)
                            .map((edu, i) => (
                              <li
                                key={i}
                                style={
                                  blurSensitiveData
                                    ? { filter: "blur(3px)" }
                                    : undefined
                                }
                              >
                                {edu.text}
                              </li>
                            ))}
                        </ul>
                      </div>
                    </div>
                  )}

                  {/* Certifications */}
                  {certifications && certifications.length > 0 && (
                    <div className="flex flex-col gap-[16px] items-start w-full">
                      <div className="flex gap-[12px] items-center text-[18px] leading-[1.2]">
                        <span className="font-[family-name:var(--font-be-vietnam-pro)] font-bold text-[#001a32]">
                          Certifications
                        </span>
                        {!blurSensitiveData && (
                          <span className="font-[family-name:var(--font-be-vietnam-pro)] font-medium text-[#8c72ff]">
                            ({certifications.filter((c) => c.matched).length}/
                            {certifications.length})
                          </span>
                        )}
                      </div>
                      <div className="flex flex-col font-[family-name:var(--font-be-vietnam-pro)] text-[14px] leading-[1.4]">
                        <ul
                          className={`list-disc ms-[20px] ${blurSensitiveData ? "text-[#cbcbcb]" : "text-[#001a32]"}`}
                        >
                          {certifications
                            .filter((c) => c.matched)
                            .map((cert, i) => (
                              <li
                                key={i}
                                style={
                                  blurSensitiveData
                                    ? { filter: "blur(3px)" }
                                    : undefined
                                }
                              >
                                {cert.text}
                              </li>
                            ))}
                        </ul>
                        <ul className="list-disc ms-[20px] text-[#cbcbcb]">
                          {certifications
                            .filter((c) => !c.matched)
                            .map((cert, i) => (
                              <li
                                key={i}
                                style={
                                  blurSensitiveData
                                    ? { filter: "blur(3px)" }
                                    : undefined
                                }
                              >
                                {cert.text}
                              </li>
                            ))}
                        </ul>
                      </div>
                    </div>
                  )}

                  {/* Key Skills Match */}
                  {keySkills.length > 0 && (
                    <div className="flex flex-col gap-[16px] items-start w-full">
                      <div className="flex flex-col gap-[4px] items-start leading-[1.2]">
                        <div className="flex gap-[12px] items-center text-[18px]">
                          <span className="font-[family-name:var(--font-be-vietnam-pro)] font-bold text-[#001a32]">
                            Key Skills Match
                          </span>
                          {!blurSensitiveData && (
                            <span className="font-[family-name:var(--font-be-vietnam-pro)] font-medium text-[#8c72ff]">
                              ({keySkills.filter((s) => s.matched).length}/
                              {keySkills.length})
                            </span>
                          )}
                        </div>
                        <p className="font-[family-name:var(--font-be-vietnam-pro)] text-[14px] text-[rgba(0,26,50,0.4)] leading-[1.2]">
                          See which key skills you already have and which you
                          can develop next.
                        </p>
                      </div>
                      <div className="flex flex-col gap-[12px] items-start">
                        {keySkills.map((skill, i) => (
                          <div
                            key={i}
                            className={cn(
                              "rounded-[4px] px-[12px] py-[10px] flex items-center justify-center gap-[12px]",
                              skill.matched ? "bg-[#ede9ff]" : "bg-[#f4f4f4]",
                            )}
                          >
                            <span
                              className={cn(
                                "font-[family-name:var(--font-be-vietnam-pro)] text-[14px] leading-[1.2] whitespace-nowrap",
                                skill.matched
                                  ? "font-semibold text-[#4e3aa6]"
                                  : "font-medium text-[#4a4a4a]",
                              )}
                              style={
                                blurSensitiveData
                                  ? { filter: "blur(3px)" }
                                  : undefined
                              }
                            >
                              {skill.label}
                            </span>
                            <div
                              className={cn(
                                "size-[20px] rounded-full flex items-center justify-center shrink-0",
                                skill.matched ? "bg-[#8c72ff]" : "bg-[#cbcbcb]",
                              )}
                              style={
                                blurSensitiveData
                                  ? { filter: "blur(3px)" }
                                  : undefined
                              }
                            >
                              <Icon
                                name="check"
                                size="xs"
                                className="text-white"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Styled Scrollbar Divider */}
            <div
              ref={desktopScrollbarRef}
              className="h-full w-[16px] relative cursor-pointer shrink-0"
              onClick={handleScrollbarClick}
            >
              {/* Scroll track line */}
              <div className="absolute bg-[#d9d9d9] h-full left-[8px] w-px" />
              {/* Scroll thumb */}
              <div
                className="absolute bg-[#cbcbcb] left-[6px] rounded-[2px] w-[4px] cursor-grab active:cursor-grabbing"
                style={{
                  height: `${desktopRoleThumbHeight}px`,
                  top: `${thumbTop}px`,
                  transition: desktopRoleIsDragging
                    ? "none"
                    : "top 0.1s ease-out",
                }}
                onMouseDown={handleThumbMouseDown}
              />
            </div>

            {/* Compare Roles */}
            <div className="flex flex-col gap-[20px] h-full items-start overflow-x-clip overflow-y-auto hide-scrollbar pb-[20px] w-[296px] 2k:w-[320px] shrink-0 min-w-[296px]">
              {/* Compare to Current Role */}
              <div className="flex flex-col gap-[16px] items-start w-full">
                <h3 className="font-[family-name:var(--font-be-vietnam-pro)] text-[18px] font-bold text-[#001a32] leading-[1.2]">
                  Compare with other roles
                </h3>
                {/* Grey Card - Current Role */}
                {currentRole && (
                  <MatchCard
                    variant="desktop-small"
                    roleTitle={currentRole.title}
                    salary={currentRole.salary}
                    cardType="current-role"
                    color="gray"
                    blurSensitiveData={blurSensitiveData}
                  />
                )}
              </div>

              {/* Divider */}
              <div className="w-full h-0 border-t border-gray-200" />

              {/* Compare to Other Roles */}
              <div className="flex flex-col gap-[16px] items-start w-full">
                {compareRoles?.map((role, index) => (
                  <MatchCard
                    key={role.jobId ?? index}
                    variant="desktop-small"
                    roleTitle={role.title}
                    salary={role.salary}
                    timeToRole={role.timeToRole}
                    cardType="compare-role"
                    color={role.color}
                    blurSensitiveData={blurSensitiveData}
                    onCompare={
                      onCompareRole ? () => onCompareRole(role) : undefined
                    }
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Role Card CTAs */}
          <div className="flex gap-[10px] h-[44px] items-center justify-end w-full shrink-0">
            <button
              onClick={onExplore}
              className="bg-white border border-[#46e9d9] flex gap-[10px] h-[44px] items-center justify-center px-[36px] py-[20px] rounded-[35px] w-[150px] hover:bg-[#46e9d9]/10 transition-colors"
            >
              <Icon name="sparkles" size="sm" className="text-[#46e9d9]" />
              <span className="font-[family-name:var(--font-lexend)] text-[14px] font-medium text-[#001a32]">
                Explore
              </span>
            </button>
            <button
              type="button"
              onClick={jobMatchesDisabled ? undefined : onJobMatches}
              disabled={jobMatchesDisabled}
              className={`bg-[#46e9d9] flex h-[44px] items-center justify-center px-[44px] py-[20px] rounded-[35px] w-[150px] transition-colors whitespace-nowrap ${
                jobMatchesDisabled
                  ? "opacity-50 cursor-not-allowed"
                  : "hover:bg-[#46e9d9]/90"
              }`}
            >
              <span className="font-[family-name:var(--font-lexend)] text-[14px] font-medium text-[#001a32]">
                Job Matches
              </span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Laptop Expanded
  if (variant === "laptop-expanded") {
    const handleLaptopRoleScrollbarClick = (
      e: React.MouseEvent<HTMLDivElement>,
    ) => {
      const container = laptopRoleScrollContainerRef.current;
      if (!container) return;

      const scrollbar = e.currentTarget;
      const rect = scrollbar.getBoundingClientRect();
      const clickY = e.clientY - rect.top;
      const clickPercent = clickY / rect.height;

      const { scrollHeight, clientHeight } = container;
      const maxScroll = scrollHeight - clientHeight;
      container.scrollTop = clickPercent * maxScroll;
    };

    const handleLaptopRoleThumbMouseDown = (e: React.MouseEvent) => {
      e.preventDefault();
      setLaptopRoleIsDragging(true);
      const container = laptopRoleScrollContainerRef.current;
      if (!container) return;

      const startY = e.clientY;
      const startScrollTop = container.scrollTop;
      const { scrollHeight, clientHeight } = container;
      const maxScroll = scrollHeight - clientHeight;
      const maxThumbTop = laptopRoleScrollbarHeight - laptopRoleThumbHeight;

      const handleMouseMove = (moveEvent: MouseEvent) => {
        const deltaY = moveEvent.clientY - startY;
        const scrollbarRatio = maxScroll / maxThumbTop;
        const newScrollTop = startScrollTop + deltaY * scrollbarRatio;
        container.scrollTop = Math.max(0, Math.min(maxScroll, newScrollTop));
      };

      const handleMouseUp = () => {
        setLaptopRoleIsDragging(false);
        document.removeEventListener("mousemove", handleMouseMove);
        document.removeEventListener("mouseup", handleMouseUp);
      };

      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
    };

    const laptopRoleMaxThumbTop =
      laptopRoleScrollbarHeight - laptopRoleThumbHeight;
    const laptopRoleThumbTop = laptopRoleScrollPosition * laptopRoleMaxThumbTop;

    return (
      <div
        className={cn(
          "bg-white rounded-[12px] shadow-[1.6px_1.6px_5.6px_1.6px_rgba(191,191,191,0.25)]",
          "relative flex items-center overflow-hidden",
          "box-border w-full max-w-[996px] 2k:max-w-[1200px]",
          className,
        )}
        style={{
          height: actualCardHeight !== null ? `${actualCardHeight}px` : "648px",
          maxHeight: "648px",
        }}
      >
        <div
          className={cn(
            "self-stretch w-[12px] rounded-l-[16px] shrink-0",
            barColor,
          )}
        />

        <div className="expanded-role-card-content">
          {/* Role Header */}
          <div className="flex flex-col gap-[8px] items-start w-full shrink-0">
            <h2 className="font-[family-name:var(--font-lexend)] text-[20px] font-bold text-[#001a32] leading-[28px] w-full max-w-[468px] 2k:max-w-[600px]">
              {roleTitle}
            </h2>
            <div className="flex gap-[8px] h-[24px] items-center">
              {isLoading ? (
                <div className="h-3 w-40 bg-gray-200 rounded animate-pulse" />
              ) : (
                <>
                  <span className="font-[family-name:var(--font-lexend)] text-[12px] font-medium text-[#7d7d7d]">
                    Offered by +{providers ?? 0} providers
                  </span>
                  <div className="flex -space-x-3">
                    {[1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className="w-6 h-6 rounded-full bg-gray-300 border-2 border-white"
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Details & Compare Cards */}
          <div
            className="flex gap-[48px] items-start w-full min-h-0 min-w-0"
            style={
              detailsSectionHeight !== null
                ? {
                    height: `${detailsSectionHeight}px`,
                    minHeight: "250px",
                    maxHeight: "432px",
                  }
                : { height: "432px", minHeight: "250px", maxHeight: "432px" }
            }
          >
            {/* Details & Descriptions Scroll */}
            <div
              ref={laptopRoleScrollContainerRef}
              className="w-full min-w-0 max-w-[556px] 2k:max-w-[700px] flex-1 flex flex-col gap-[18px] items-start overflow-x-clip overflow-y-auto hide-scrollbar shrink-0"
              style={
                detailsSectionHeight !== null
                  ? { height: `${detailsSectionHeight}px` }
                  : { height: "432px" }
              }
            >
              {/* Details Sections */}
              <div className="flex flex-col gap-[12px] items-start w-full">
                {/* Timeline Dropdown */}
                <button
                  onClick={() => {
                    if (blurSensitiveData) return;
                    setIsTimeExpanded(!isTimeExpanded);
                  }}
                  className={cn(
                    "bg-white border border-[#f4f4f4] px-[10px] py-[15px] w-full max-w-[550px] 2k:max-w-[680px] h-[50px] flex items-center justify-between transition-colors focus:outline-none focus-visible:outline-none focus:ring-0",
                    !blurSensitiveData && "hover:bg-gray-50",
                    isTimeExpanded
                      ? "rounded-t-[8px] rounded-b-none"
                      : "rounded-[8px]",
                  )}
                >
                  <div className="flex gap-[15px] items-center">
                    <span className="font-[family-name:var(--font-be-vietnam-pro)] text-[12px] text-[#001a32] leading-[1.4]">
                      Your estimated time to reach this role
                    </span>
                    <div className="flex gap-[10px] items-center">
                      <TimeToRoleTag
                        value={timeToRole ?? "—"}
                        blurSensitiveData={blurSensitiveData}
                        variant="purple"
                      />
                      {avgTimeToRole && avgTimeToRole !== "—" && (
                        <AvgTimeToRoleTag value={avgTimeToRole} />
                      )}
                    </div>
                  </div>
                  {!blurSensitiveData && (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="15"
                      height="8"
                      viewBox="0 0 15 8"
                      fill="none"
                      className={cn(
                        "transition-transform duration-200",
                        isTimeExpanded && "rotate-180",
                      )}
                    >
                      <path
                        d="M2.02157 0.319519C1.55911 -0.106507 0.80931 -0.106506 0.346847 0.319521C-0.115616 0.745547 -0.115616 1.43627 0.346848 1.8623L6.66265 7.68048C6.88473 7.88507 7.18594 8 7.50001 8C7.81408 8 8.11529 7.88507 8.33737 7.68048L14.6532 1.8623C15.1156 1.43627 15.1156 0.745546 14.6532 0.319519C14.1907 -0.106507 13.4409 -0.106506 12.9784 0.319521L7.50001 5.36631L2.02157 0.319519Z"
                        fill="#001A32"
                      />
                    </svg>
                  )}
                </button>
                {isTimeExpanded &&
                  !blurSensitiveData &&
                  careerProgression.length > 0 && (
                    <div className="w-full px-5 py-4 bg-white border border-[#f4f4f4] border-t-0 rounded-b-lg">
                      <div className="relative flex flex-col">
                        {careerProgression.map((role, index) => {
                          const isLast = index === careerProgression.length - 1;
                          const isFirst = index === 0;
                          const isMiddle = !isFirst && !isLast;
                          const circleSize = isMiddle
                            ? "w-2.5 h-2.5"
                            : "w-4 h-4";
                          const innerCircleSize = "w-2.5 h-2.5";
                          const isPreviousToDestination =
                            index === careerProgression.length - 2;
                          const timeToNextDisplay =
                            isPreviousToDestination && timeToRole
                              ? timeToRole
                              : role.timeToNext;

                          return (
                            <div
                              key={index}
                              className="relative z-10 flex items-stretch gap-4 min-h-[4.5rem]"
                            >
                              <div className="flex flex-col items-center shrink-0 w-4 self-stretch">
                                <div
                                  className={cn(
                                    "relative z-10 flex items-center justify-center shrink-0 w-full min-h-[1rem]",
                                    isMiddle && "min-h-[0.625rem]",
                                  )}
                                >
                                  <div
                                    className={cn(
                                      "rounded-full border border-[#8c72ff] bg-white shadow-[1px_1px_5px_1px_rgba(140,114,255,0.20)] flex items-center justify-center",
                                      circleSize,
                                    )}
                                  >
                                    <div
                                      className={cn(
                                        "rounded-full bg-[#8c72ff] border border-[#8c72ff]",
                                        innerCircleSize,
                                      )}
                                    />
                                  </div>
                                </div>
                                {!isLast && (
                                  <div
                                    className="w-0.5 flex-1 min-h-0 -mt-0.5 bg-[#ede9ff] -translate-x-1/2 shrink-0 relative z-0"
                                    aria-hidden
                                  />
                                )}
                              </div>
                              <div className="flex flex-col justify-start flex-1 min-w-0 pt-0 pb-1">
                                <div
                                  className={cn(
                                    "flex items-center gap-4.5 flex-wrap min-h-[1rem]",
                                    isMiddle && "min-h-[0.625rem]",
                                  )}
                                >
                                  <span className="text-sm font-medium text-neutral-700">
                                    {role.roleTitle}
                                  </span>
                                  {role.isCurrent && (
                                    <span className="w-14 h-4 bg-[#ede9ff] rounded flex items-center justify-center shrink-0">
                                      <span className="text-[9px] font-medium text-[#8c72ff] leading-3">
                                        present
                                      </span>
                                    </span>
                                  )}
                                </div>
                                {timeToNextDisplay && !isLast && (
                                  <span className="text-[10px] font-medium text-[#8c72ff] leading-3 mt-1.5 pt-[15px] block">
                                    Time to next role:{" "}
                                    <span
                                      style={
                                        blurSensitiveData
                                          ? {
                                              filter: "blur(3px)",
                                              display: "inline-block",
                                            }
                                          : undefined
                                      }
                                    >
                                      {timeToNextDisplay}
                                    </span>
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                {/* About the role */}
                <p className="font-[family-name:var(--font-be-vietnam-pro)] text-[14px] font-bold text-[#001a32] leading-[1.2]">
                  About the role
                </p>
                <div className="flex gap-[28.8px] items-start">
                  <div className="flex flex-col gap-[4px] items-start">
                    <p className="font-[family-name:var(--font-be-vietnam-pro)] text-[12px] font-semibold text-[#001a32] tracking-[-0.48px] leading-[1.2]">
                      Salary
                    </p>
                    <div className="flex gap-[4px] items-center font-[family-name:var(--font-be-vietnam-pro)] text-[12px] font-medium text-[#001a32] leading-[1.2]">
                      {isLoading ? (
                        <div className="h-3 w-28 bg-gray-200 rounded animate-pulse" />
                      ) : (
                        formatSalaryAbout(salary)
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col gap-[4px] items-start">
                    <p className="font-[family-name:var(--font-be-vietnam-pro)] text-[12px] font-semibold text-[#001a32] tracking-[-0.48px] leading-[1.2]">
                      Match
                    </p>
                    <div className="flex gap-[4px] items-center font-[family-name:var(--font-be-vietnam-pro)] text-[12px] font-medium text-[#001a32] leading-[1.2]">
                      <Icon name="thumbs-up" size="xs" />
                      <span>
                        <span
                          style={
                            blurSensitiveData
                              ? { filter: "blur(3px)", display: "inline-block" }
                              : undefined
                          }
                        >
                          {matchPercent}%
                        </span>
                        {blurSensitiveData ? " " : ""}Match
                      </span>
                    </div>
                  </div>
                </div>
                {isLoading ? (
                  <div className="flex flex-col gap-2 w-full">
                    <div className="h-3 w-full bg-gray-200 rounded animate-pulse" />
                    <div className="h-3 w-3/4 bg-gray-200 rounded animate-pulse" />
                    <div className="h-3 w-5/6 bg-gray-200 rounded animate-pulse" />
                  </div>
                ) : description ? (
                  <p className="font-[family-name:var(--font-be-vietnam-pro)] text-[12px] text-[#001a32] leading-[1.4]">
                    {description}
                  </p>
                ) : null}
              </div>

              {/* Description Sections */}
              {isLoading ? (
                <div className="flex flex-col gap-[18px] items-start w-full">
                  {/* Skeleton: Requirements */}
                  <div className="flex flex-col gap-[10px] items-start w-full">
                    <div className="h-4 w-28 bg-gray-200 rounded animate-pulse" />
                    <div className="flex flex-col gap-2 w-full">
                      <div className="h-3 w-3/4 bg-gray-200 rounded animate-pulse" />
                      <div className="h-3 w-2/3 bg-gray-200 rounded animate-pulse" />
                      <div className="h-3 w-1/2 bg-gray-200 rounded animate-pulse" />
                    </div>
                  </div>
                  {/* Skeleton: Education */}
                  <div className="flex flex-col gap-[10px] items-start w-full">
                    <div className="h-4 w-24 bg-gray-200 rounded animate-pulse" />
                    <div className="flex flex-col gap-2 w-full">
                      <div className="h-3 w-2/3 bg-gray-200 rounded animate-pulse" />
                      <div className="h-3 w-1/2 bg-gray-200 rounded animate-pulse" />
                    </div>
                  </div>
                  {/* Skeleton: Certifications */}
                  <div className="flex flex-col gap-[10px] items-start w-full">
                    <div className="h-4 w-32 bg-gray-200 rounded animate-pulse" />
                    <div className="flex flex-col gap-2 w-full">
                      <div className="h-3 w-3/5 bg-gray-200 rounded animate-pulse" />
                      <div className="h-3 w-1/2 bg-gray-200 rounded animate-pulse" />
                    </div>
                  </div>
                  {/* Skeleton: Key Skills */}
                  <div className="flex flex-col gap-[10px] items-start w-full">
                    <div className="h-4 w-36 bg-gray-200 rounded animate-pulse" />
                    <div className="flex flex-wrap gap-2">
                      <div className="h-8 w-20 bg-gray-200 rounded animate-pulse" />
                      <div className="h-8 w-28 bg-gray-200 rounded animate-pulse" />
                      <div className="h-8 w-24 bg-gray-200 rounded animate-pulse" />
                      <div className="h-8 w-16 bg-gray-200 rounded animate-pulse" />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-[12px] items-start w-full">
                  {/* Requirements */}
                  {requirements.length > 0 && (
                    <div className="flex flex-col gap-[12px] items-start w-full">
                      <div className="flex gap-[9.6px] items-center text-[14px] leading-[1.2]">
                        <span className="font-[family-name:var(--font-be-vietnam-pro)] font-bold text-[#001a32]">
                          Requirements
                        </span>
                        {!blurSensitiveData && (
                          <span className="font-[family-name:var(--font-be-vietnam-pro)] font-medium text-[#8c72ff]">
                            ({requirements.filter((r) => r.matched).length}/
                            {requirements.length})
                          </span>
                        )}
                      </div>
                      <div className="flex flex-col font-[family-name:var(--font-be-vietnam-pro)] text-[12px] leading-[1.4]">
                        <ul
                          className={`list-disc ms-[18px] ${blurSensitiveData ? "text-[#cbcbcb]" : "text-[#001a32]"}`}
                        >
                          {requirements
                            .filter((r) => r.matched)
                            .map((req, i) => (
                              <li
                                key={i}
                                style={
                                  blurSensitiveData
                                    ? { filter: "blur(3px)" }
                                    : undefined
                                }
                              >
                                {req.text}
                              </li>
                            ))}
                        </ul>
                        <ul className="list-disc ms-[18px] text-[#cbcbcb]">
                          {requirements
                            .filter((r) => !r.matched)
                            .map((req, i) => (
                              <li
                                key={i}
                                style={
                                  blurSensitiveData
                                    ? { filter: "blur(3px)" }
                                    : undefined
                                }
                              >
                                {req.text}
                              </li>
                            ))}
                        </ul>
                      </div>
                    </div>
                  )}

                  {/* Education */}
                  {education.length > 0 && (
                    <div className="flex flex-col gap-[12px] items-start w-full">
                      <div className="flex gap-[9.6px] items-center text-[14px] leading-[1.2]">
                        <span className="font-[family-name:var(--font-be-vietnam-pro)] font-bold text-[#001a32]">
                          Education
                        </span>
                        {!blurSensitiveData && (
                          <span className="font-[family-name:var(--font-be-vietnam-pro)] font-medium text-[#8c72ff]">
                            ({education.filter((e) => e.matched).length}/
                            {education.length})
                          </span>
                        )}
                      </div>
                      <div className="flex flex-col font-[family-name:var(--font-be-vietnam-pro)] text-[12px] leading-[1.4]">
                        <ul
                          className={`list-disc ms-[18px] ${blurSensitiveData ? "text-[#cbcbcb]" : "text-[#001a32]"}`}
                        >
                          {education
                            .filter((e) => e.matched)
                            .map((edu, i) => (
                              <li
                                key={i}
                                style={
                                  blurSensitiveData
                                    ? { filter: "blur(3px)" }
                                    : undefined
                                }
                              >
                                {edu.text}
                              </li>
                            ))}
                        </ul>
                        <ul className="list-disc ms-[18px] text-[#cbcbcb]">
                          {education
                            .filter((e) => !e.matched)
                            .map((edu, i) => (
                              <li
                                key={i}
                                style={
                                  blurSensitiveData
                                    ? { filter: "blur(3px)" }
                                    : undefined
                                }
                              >
                                {edu.text}
                              </li>
                            ))}
                        </ul>
                      </div>
                    </div>
                  )}

                  {/* Certifications */}
                  {certifications && certifications.length > 0 && (
                    <div className="flex flex-col gap-[12px] items-start w-full">
                      <div className="flex gap-[9.6px] items-center text-[14px] leading-[1.2]">
                        <span className="font-[family-name:var(--font-be-vietnam-pro)] font-bold text-[#001a32]">
                          Certifications
                        </span>
                        {!blurSensitiveData && (
                          <span className="font-[family-name:var(--font-be-vietnam-pro)] font-medium text-[#8c72ff]">
                            ({certifications.filter((c) => c.matched).length}/
                            {certifications.length})
                          </span>
                        )}
                      </div>
                      <div className="flex flex-col font-[family-name:var(--font-be-vietnam-pro)] text-[12px] leading-[1.4]">
                        <ul
                          className={`list-disc ms-[16.8px] ${blurSensitiveData ? "text-[#cbcbcb]" : "text-[#001a32]"}`}
                        >
                          {certifications
                            .filter((c) => c.matched)
                            .map((cert, i) => (
                              <li
                                key={i}
                                style={
                                  blurSensitiveData
                                    ? { filter: "blur(3px)" }
                                    : undefined
                                }
                              >
                                {cert.text}
                              </li>
                            ))}
                        </ul>
                        <ul className="list-disc ms-[16.8px] text-[#cbcbcb]">
                          {certifications
                            .filter((c) => !c.matched)
                            .map((cert, i) => (
                              <li
                                key={i}
                                style={
                                  blurSensitiveData
                                    ? { filter: "blur(3px)" }
                                    : undefined
                                }
                              >
                                {cert.text}
                              </li>
                            ))}
                        </ul>
                      </div>
                    </div>
                  )}

                  {/* Key Skills Match */}
                  {keySkills.length > 0 && (
                    <div className="flex flex-col gap-[12px] items-start w-full">
                      <div className="flex flex-col gap-[3.2px] items-start leading-[1.2]">
                        <div className="flex gap-[9.6px] items-center text-[14px]">
                          <span className="font-[family-name:var(--font-be-vietnam-pro)] font-bold text-[#001a32]">
                            Key Skills Match
                          </span>
                          {!blurSensitiveData && (
                            <span className="font-[family-name:var(--font-be-vietnam-pro)] font-medium text-[#8c72ff]">
                              ({keySkills.filter((s) => s.matched).length}/
                              {keySkills.length})
                            </span>
                          )}
                        </div>
                        <p className="font-[family-name:var(--font-be-vietnam-pro)] text-[12px] text-[rgba(0,26,50,0.4)] leading-[1.2]">
                          See which key skills you already have and which you
                          can develop next.
                        </p>
                      </div>
                      <div className="flex flex-col gap-[10px] items-start">
                        {keySkills.map((skill, i) => (
                          <div
                            key={i}
                            className={cn(
                              "rounded-[4px] px-[10px] py-[8px] flex items-center justify-center gap-[10px]",
                              skill.matched ? "bg-[#ede9ff]" : "bg-[#f4f4f4]",
                            )}
                          >
                            <span
                              className={cn(
                                "font-[family-name:var(--font-be-vietnam-pro)] text-[12px] leading-[1.2] whitespace-nowrap",
                                skill.matched
                                  ? "font-semibold text-[#4e3aa6]"
                                  : "font-medium text-[#4a4a4a]",
                              )}
                              style={
                                blurSensitiveData
                                  ? { filter: "blur(3px)" }
                                  : undefined
                              }
                            >
                              {skill.label}
                            </span>
                            <div
                              className={cn(
                                "size-[16px] rounded-[72px] flex items-center justify-center shrink-0",
                                skill.matched ? "bg-[#8c72ff]" : "bg-[#cbcbcb]",
                              )}
                              style={
                                blurSensitiveData
                                  ? { filter: "blur(3px)" }
                                  : undefined
                              }
                            >
                              <Icon
                                name="check"
                                size="xs"
                                className="text-white"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Styled Scrollbar Divider */}
            <div
              ref={laptopRoleScrollbarRef}
              className="h-full w-[16px] relative cursor-pointer shrink-0"
              onClick={handleLaptopRoleScrollbarClick}
            >
              {/* Scroll track line */}
              <div className="absolute bg-[#d9d9d9] h-full left-[8px] w-px" />
              {/* Scroll thumb */}
              <div
                className="absolute bg-[#cbcbcb] left-[6px] rounded-[2px] w-[4px] cursor-grab active:cursor-grabbing"
                style={{
                  height: `${laptopRoleThumbHeight}px`,
                  top: `${laptopRoleThumbTop}px`,
                  transition: laptopRoleIsDragging
                    ? "none"
                    : "top 0.1s ease-out",
                }}
                onMouseDown={handleLaptopRoleThumbMouseDown}
              />
            </div>

            {/* Compare Roles */}
            <div className="flex flex-col gap-[16px] h-full items-start overflow-x-clip overflow-y-auto hide-scrollbar pb-[16px] w-[244px]">
              {/* Compare to Current Role */}
              <div className="flex flex-col gap-[12px] items-start w-[244px]">
                <h3 className="font-[family-name:var(--font-be-vietnam-pro)] text-[14px] font-bold text-[#001a32] leading-[1.2]">
                  Compare with other roles
                </h3>
                {/* Grey Card - Current Role */}
                {currentRole && (
                  <MatchCard
                    variant="laptop-small"
                    roleTitle={currentRole.title}
                    salary={currentRole.salary}
                    cardType="current-role"
                    color="gray"
                    blurSensitiveData={blurSensitiveData}
                  />
                )}
              </div>

              {/* Divider */}
              <div className="w-full h-0 border-t border-gray-200" />

              {/* Compare to Other Roles */}
              <div className="flex flex-col gap-[12px] items-start w-full">
                {compareRoles?.map((role, index) => (
                  <MatchCard
                    key={role.jobId ?? index}
                    variant="laptop-small"
                    roleTitle={role.title}
                    salary={role.salary}
                    timeToRole={role.timeToRole}
                    cardType="compare-role"
                    color={role.color}
                    blurSensitiveData={blurSensitiveData}
                    onCompare={
                      onCompareRole ? () => onCompareRole(role) : undefined
                    }
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Role Card CTAs */}
          <div className="flex flex-col gap-[6px] items-end w-full shrink-0">
            {exploreNoMoreHint && (
              <span className="font-[family-name:var(--font-lexend)] text-[11px] text-[#64748b]">
                No more roles to explore
              </span>
            )}
            <div className="flex gap-[8px] h-[36px] items-center justify-end w-full">
              <button
                onMouseEnter={onExploreButtonHover}
                onClick={exploreDisabled ? undefined : onExplore}
                disabled={exploreDisabled}
                className={cn(
                  "bg-white border border-[#46e9d9] flex gap-[8px] h-[36px] items-center justify-center px-[30px] py-[16px] rounded-[35px] w-[120px] transition-colors",
                  exploreDisabled
                    ? "opacity-50 cursor-not-allowed border-[#94a3b8]"
                    : "hover:bg-[#46e9d9]/10",
                )}
              >
                <Icon name="sparkles" size="sm" className="text-[#46e9d9]" />
                <span className="font-[family-name:var(--font-lexend)] text-[12px] font-medium text-[#001a32]">
                  Explore
                </span>
              </button>
              <button
                type="button"
                onClick={jobMatchesDisabled ? undefined : onJobMatches}
                disabled={jobMatchesDisabled}
                className={`bg-[#46e9d9] flex h-[36px] items-center justify-center px-[36px] py-[16px] rounded-[35px] w-[120px] transition-colors whitespace-nowrap ${
                  jobMatchesDisabled
                    ? "opacity-50 cursor-not-allowed"
                    : "hover:bg-[#46e9d9]/90"
                }`}
              >
                <span className="font-[family-name:var(--font-lexend)] text-[12px] font-medium text-[#001a32]">
                  Job Matches
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
