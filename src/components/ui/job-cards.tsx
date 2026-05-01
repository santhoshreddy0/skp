"use client";

import { useState, useRef, useEffect } from "react";
import { Icon } from "./Icon";
import { ExpandArrowIcon } from "./NavIcons";
import { cn } from "@lib/utils";
import { ExpandedCardSidebar } from "./job-card/ExpandedCardSidebar";
import { ExpandedCardBottomBar } from "./job-card/ExpandedCardBottomBar";
import { CompensationSection } from "./job-card/CompensationSection";
import { QualificationsSection } from "./job-card/QualificationsSection";
import { MatchScoreHero } from "./job-card/MatchScoreHero";
import type { MatchBreakdown } from "./job-card/types";

export interface JobCardProps {
  variant?:
    | "desktop-small"
    | "desktop-expanded"
    | "laptop-small"
    | "laptop-expanded";
  jobTitle: string;
  company: string;
  employerLogoUrl?: string;
  applicants?: string;
  matchPercentage?: number;
  location?: string;
  shift?: string;
  shiftPermanence?: string;
  startDate?: string;
  salary?: string;
  postedTime?: string;
  isBestMatch?: boolean;
  bannerTone?: "purple" | "green" | "blue" | "yellow";
  bannerLabel?: string;
  onApply?: () => void;
  onSave?: () => void;
  className?: string;
  // Expanded props
  description?: string;
  requirements?: { text: string; matched: boolean }[];
  education?: { text: string; matched: boolean }[];
  certifications?: { text: string; matched: boolean }[];
  keySkills?: { label: string; matched: boolean }[];
  licenses?: { text: string; matched: boolean }[];
  matchLabels?: string[];
  employmentType?: string;
  weekends?: string;
  distance?: string;
  compensation?: string;
  preferenceMatch?: MatchBreakdown;
  skillsMatch?: MatchBreakdown;
  requirementsMet?: MatchBreakdown;
  matchDescription?: string;
  matchedPreferences?: string[];
}

const toneStyles: Record<
  NonNullable<JobCardProps["bannerTone"]>,
  { bannerBg: string; bannerText: string; bar: string }
> = {
  purple: {
    bannerBg: "bg-[#EDE9FF]",
    bannerText: "text-[#4e3aa6]",
    bar: "bg-[#8C72FF]",
  },
  green: {
    bannerBg: "bg-[#E9F4EA]",
    bannerText: "text-[#2A7A45]",
    bar: "bg-[#9CBB8F]",
  },
  blue: {
    bannerBg: "bg-[#EAF3FB]",
    bannerText: "text-[#295C8A]",
    bar: "bg-[#8CB5E1]",
  },
  yellow: {
    bannerBg: "bg-[#FFF6DF]",
    bannerText: "text-[#8A6B2A]",
    bar: "bg-[#FFDD73]",
  },
};

export function JobCard({
  variant = "desktop-small",
  jobTitle,
  company,
  employerLogoUrl,
  applicants = "35 Applicants",
  matchPercentage = 80,
  location = "New York, NY",
  shift = "Day Shift (3 X 12)",
  startDate = "July 15th, 2025",
  salary = "$160k/yr",
  postedTime = "Posted 1 hour ago",
  isBestMatch = false,
  bannerTone = "purple",
  bannerLabel,
  onApply,
  onSave,
  className,
  description,
  requirements = [],
  education = [],
  certifications = [],
  licenses = [],
  matchLabels = [],
  employmentType,
  weekends,
  distance,
  preferenceMatch,
  skillsMatch,
  requirementsMet,
  matchDescription,
  compensation,
  matchedPreferences,
}: JobCardProps) {
  const tone = toneStyles[bannerTone];

  const desktopScrollContainerRef = useRef<HTMLDivElement>(null);
  const desktopScrollbarRef = useRef<HTMLDivElement>(null);
  const [desktopScrollPosition, setDesktopScrollPosition] = useState(0);
  const [desktopIsDragging, setDesktopIsDragging] = useState(false);
  const [desktopThumbHeight, setDesktopThumbHeight] = useState(56);
  const [desktopScrollbarHeight, setDesktopScrollbarHeight] = useState(0);

  const laptopScrollContainerRef = useRef<HTMLDivElement>(null);
  const laptopScrollbarRef = useRef<HTMLDivElement>(null);
  const [laptopScrollPosition, setLaptopScrollPosition] = useState(0);
  const [laptopIsDragging, setLaptopIsDragging] = useState(false);
  const [laptopThumbHeight, setLaptopThumbHeight] = useState(56);
  const [laptopScrollbarHeight, setLaptopScrollbarHeight] = useState(0);

  useEffect(() => {
    if (variant !== "desktop-expanded") return;
    const container = desktopScrollContainerRef.current;
    const scrollbar = desktopScrollbarRef.current;
    if (!container || !scrollbar) return;

    const updateScrollPosition = () => {
      const { scrollTop, scrollHeight, clientHeight } = container;
      const maxScroll = scrollHeight - clientHeight;
      const scrollPercent = maxScroll > 0 ? scrollTop / maxScroll : 0;
      setDesktopScrollPosition(scrollPercent);

      const visibleRatio = clientHeight / scrollHeight;
      const calculatedThumbHeight = Math.max(56, clientHeight * visibleRatio);
      setDesktopThumbHeight(calculatedThumbHeight);
      setDesktopScrollbarHeight(scrollbar.clientHeight);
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

  // Laptop Expanded useEffect
  useEffect(() => {
    if (variant !== "laptop-expanded") return;
    const container = laptopScrollContainerRef.current;
    const scrollbar = laptopScrollbarRef.current;
    if (!container || !scrollbar) return;

    const updateScrollPosition = () => {
      const { scrollTop, scrollHeight, clientHeight } = container;
      const maxScroll = scrollHeight - clientHeight;
      const scrollPercent = maxScroll > 0 ? scrollTop / maxScroll : 0;
      setLaptopScrollPosition(scrollPercent);

      const visibleRatio = clientHeight / scrollHeight;
      const calculatedThumbHeight = Math.max(56, clientHeight * visibleRatio);
      setLaptopThumbHeight(calculatedThumbHeight);
      setLaptopScrollbarHeight(scrollbar.clientHeight);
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

  // Desktop Small
  if (variant === "desktop-small") {
    return (
      <div
        className={cn(
          "bg-white rounded-[10px] shadow-[2px_2px_7px_2px_rgba(191,191,191,0.25)]",
          "relative flex overflow-hidden w-full min-w-[380px] h-[268px]",
          className,
        )}
      >
        {/* Left color bar */}
        <div
          className={cn(
            "h-[268px] w-[8px] rounded-l-[10px] shrink-0",
            tone.bar,
          )}
        />

        {/* Card content */}
        <div className="flex-1 flex flex-col h-full justify-between">
          {/* Top banner - 36px height */}
          <div
            className={cn(
              "flex items-center justify-between h-[36px] pl-[24px] pr-[12px] py-[4px] rounded-tr-[10px]",
              tone.bannerBg,
            )}
          >
            <span
              className={cn(
                "font-[family-name:var(--font-lexend)] text-[12px] font-bold tracking-[-0.48px] leading-[1.2]",
                tone.bannerText,
              )}
            >
              {bannerLabel || (isBestMatch ? "Best Match" : "Match")}
            </span>
            <div className="w-[24px] h-[24px] flex items-center justify-center">
              <ExpandArrowIcon
                className={cn("w-[24px] h-[24px]", tone.bannerText)}
              />
            </div>
          </div>

          {/* Job Title & Tags section - 116px height */}
          <div className="flex flex-col gap-[20px] h-[116px] px-[16px]">
            {/* Job Title & Share Section */}
            <div className="flex gap-[8px] items-start flex-1">
              {/* Job Title Section */}
              <div className="flex gap-[16px] items-start flex-1">
                {/* Company Logo */}
                {employerLogoUrl ? (
                  <img
                    src={employerLogoUrl}
                    alt={`${company} logo`}
                    className="w-[36px] h-[36px] rounded-[28px] shadow-[2px_2px_7px_2px_rgba(191,191,191,0.25)] shrink-0 object-cover"
                  />
                ) : (
                  <div className="w-[36px] h-[36px] rounded-[28px] bg-gray-200 shadow-[2px_2px_7px_2px_rgba(191,191,191,0.25)] shrink-0" />
                )}
                {/* Job Title */}
                <div className="flex flex-col gap-[3px] flex-1 min-w-0">
                  <h3 className="font-[family-name:var(--font-be-vietnam-pro)] text-[16px] font-bold text-[#001a32] leading-tight max-h-[20px] max-w-[256px] overflow-hidden text-ellipsis whitespace-nowrap">
                    {jobTitle}
                  </h3>
                  <div className="flex items-center gap-[4px] h-[12px]">
                    <span className="font-[family-name:var(--font-be-vietnam-pro)] text-[10px] font-medium text-[#4a4a4a] leading-tight whitespace-nowrap">
                      {company}
                    </span>
                    <span className="w-[2px] h-[2px] rounded-full bg-[#4a4a4a]" />
                    <span className="font-[family-name:var(--font-be-vietnam-pro)] text-[10px] font-medium text-[#4a4a4a] leading-tight whitespace-nowrap">
                      {applicants}
                    </span>
                  </div>
                </div>
              </div>
              {/* Share icon */}
              <div className="w-[24px] h-[24px] flex items-center justify-center shrink-0">
                <Icon name="share" size="sm" className="text-[#001a32]" />
              </div>
            </div>

            {/* Job Tags */}
            <div className="flex flex-wrap gap-[8px] items-center">
              {/* Match % Tag */}
              <div className="inline-flex items-center justify-center gap-[4px] px-[6px] py-[3px] rounded-[4px] border-[0.5px] border-[#cbcbcb] bg-white">
                <Icon
                  name="like"
                  size="xs"
                  className="text-[#4a4a4a] shrink-0"
                />
                <span className="font-[family-name:var(--font-lexend)] text-[12px] font-normal text-[#4a4a4a] tracking-[-0.48px] leading-none whitespace-nowrap">
                  {matchPercentage}% Match
                </span>
              </div>
              {/* Location Tag */}
              <div className="inline-flex items-center justify-center gap-[4px] px-[6px] py-[3px] rounded-[4px] border-[0.5px] border-[#cbcbcb] bg-white">
                <Icon
                  name="location"
                  size="xs"
                  className="text-[#4a4a4a] shrink-0"
                />
                <span className="font-[family-name:var(--font-lexend)] text-[12px] font-normal text-[#4a4a4a] tracking-[-0.48px] leading-none whitespace-nowrap">
                  {location}
                </span>
              </div>
              {/* Shift Tag */}
              <div className="inline-flex items-center justify-center gap-[4px] px-[6px] py-[3px] rounded-[4px] border-[0.5px] border-[#cbcbcb] bg-white">
                <Icon
                  name="clockshift"
                  size="xs"
                  className="text-[#4a4a4a] shrink-0"
                />
                <span className="font-[family-name:var(--font-lexend)] text-[12px] font-normal text-[#4a4a4a] tracking-[-0.48px] leading-none whitespace-nowrap">
                  {shift}
                </span>
              </div>
              {/* Start Date Tag */}
              <div className="inline-flex items-center justify-center gap-[4px] px-[6px] py-[3px] rounded-[4px] border-[0.5px] border-[#cbcbcb] bg-white">
                <Icon
                  name="calendar"
                  size="xs"
                  className="text-[#4a4a4a] shrink-0"
                />
                <span className="font-[family-name:var(--font-lexend)] text-[12px] font-normal text-[#4a4a4a] tracking-[-0.48px] leading-none whitespace-nowrap">
                  {startDate}
                </span>
              </div>
            </div>
          </div>

          {/* Divider and Bottom Section */}
          <div className="flex flex-col gap-[16px] px-[16px] pb-[16px]">
            {/* Divider */}
            <div className="w-full h-px bg-[#F4F4F4]" />

            {/* Salary & Save Section */}
            <div className="flex items-center justify-between w-full">
              {/* Pay & Posting */}
              <div className="flex flex-col gap-[5px]">
                <div className="font-[family-name:var(--font-be-vietnam-pro)] text-[14px] font-bold text-[#001a32] leading-tight whitespace-nowrap h-[18px]">
                  {salary}
                </div>
                <div className="font-[family-name:var(--font-be-vietnam-pro)] text-[10px] font-medium text-[#4a4a4a] leading-tight h-[13px]">
                  {postedTime}
                </div>
              </div>
              {/* Save Button */}
              <button
                onClick={onSave}
                className="w-[100px] h-[36px] rounded-[35px] inline-flex justify-center items-center bg-white border border-[#46e9d9] font-[family-name:var(--font-lexend)] text-[12px] font-medium text-[#001a32] hover:bg-[#46e9d9] transition-colors"
              >
                Save
              </button>
            </div>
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
          "relative flex overflow-hidden w-full min-w-[380px] h-[244px]",
          className,
        )}
      >
        {/* Left color bar */}
        <div
          className={cn(
            "h-[244px] w-[8px] rounded-l-[10px] shrink-0",
            tone.bar,
          )}
        />

        {/* Card content */}
        <div className="flex-1 flex flex-col h-full justify-between">
          {/* Top banner - 36px height with Talena AI icon */}
          <div
            className={cn(
              "flex items-center justify-between h-[36px] pl-[24px] pr-[12px] py-[4px] rounded-tr-[10px]",
              tone.bannerBg,
            )}
          >
            <span
              className={cn(
                "font-[family-name:var(--font-lexend)] text-[12px] font-bold tracking-[-0.48px] leading-[1.2]",
                tone.bannerText,
              )}
            >
              {bannerLabel || (isBestMatch ? "Best Match" : "Match")}
            </span>
            <div className="w-[20px] h-[20px] flex items-center justify-center">
              <ExpandArrowIcon
                className={cn("w-[20px] h-[20px]", tone.bannerText)}
              />
            </div>
          </div>

          {/* Job Title & Tags section - 112px height */}
          <div className="flex flex-col gap-[16px] h-[112px] px-[16px]">
            {/* Job Title & Share Section */}
            <div className="flex gap-[8px] items-start flex-1">
              {/* Job Title Section */}
              <div className="flex gap-[16px] items-start flex-1">
                {/* Company Logo */}
                {employerLogoUrl ? (
                  <img
                    src={employerLogoUrl}
                    alt={`${company} logo`}
                    className="w-[36px] h-[36px] rounded-[28px] shadow-[2px_2px_7px_2px_rgba(191,191,191,0.25)] shrink-0 object-cover"
                  />
                ) : (
                  <div className="w-[36px] h-[36px] rounded-[28px] bg-gray-200 shadow-[2px_2px_7px_2px_rgba(191,191,191,0.25)] shrink-0" />
                )}
                {/* Job Title */}
                <div className="flex flex-col justify-between flex-1 min-w-0 self-stretch">
                  <h3 className="font-[family-name:var(--font-be-vietnam-pro)] text-[16px] font-bold text-[#001a32] leading-tight max-h-[20px] max-w-[256px] overflow-hidden text-ellipsis whitespace-nowrap">
                    {jobTitle}
                  </h3>
                  <div className="flex items-center gap-[4px]">
                    <span className="font-[family-name:var(--font-be-vietnam-pro)] text-[10px] font-medium text-[#4a4a4a] leading-tight whitespace-nowrap">
                      {company}
                    </span>
                    <span className="w-[2px] h-[2px] rounded-full bg-[#4a4a4a]" />
                    <span className="font-[family-name:var(--font-be-vietnam-pro)] text-[10px] font-medium text-[#4a4a4a] leading-tight whitespace-nowrap">
                      {applicants}
                    </span>
                  </div>
                </div>
              </div>
              {/* Share icon - 20x20px for laptop */}
              <div className="w-[20px] h-[20px] flex items-center justify-center shrink-0">
                <Icon
                  name="share"
                  size="sm"
                  className="text-[#001a32] !w-[20px] !h-[20px]"
                />
              </div>
            </div>

            {/* Job Tags */}
            <div className="flex flex-wrap gap-[8px] items-start">
              {/* Match % Tag */}
              <div className="inline-flex items-center gap-[4px] px-[6px] py-[4px] rounded-[4px] border-[0.5px] border-[#cbcbcb] bg-white">
                <Icon
                  name="like"
                  size="xs"
                  className="text-[#4a4a4a] shrink-0"
                />
                <span className="font-[family-name:var(--font-lexend)] text-[12px] font-normal text-[#4a4a4a] tracking-[-0.48px] leading-[1.2] whitespace-nowrap">
                  {matchPercentage}% Match
                </span>
              </div>
              {/* Location Tag */}
              <div className="inline-flex items-center gap-[4px] px-[6px] py-[4px] rounded-[4px] border-[0.5px] border-[#cbcbcb] bg-white">
                <Icon
                  name="location"
                  size="xs"
                  className="text-[#4a4a4a] shrink-0"
                />
                <span className="font-[family-name:var(--font-lexend)] text-[12px] font-normal text-[#4a4a4a] tracking-[-0.48px] leading-[1.2] whitespace-nowrap">
                  {location}
                </span>
              </div>
              {/* Shift Tag */}
              <div className="inline-flex items-center gap-[4px] px-[6px] py-[4px] rounded-[4px] border-[0.5px] border-[#cbcbcb] bg-white">
                <Icon
                  name="clockshift"
                  size="xs"
                  className="text-[#4a4a4a] shrink-0"
                />
                <span className="font-[family-name:var(--font-lexend)] text-[12px] font-normal text-[#4a4a4a] tracking-[-0.48px] leading-[1.2] whitespace-nowrap">
                  {shift}
                </span>
              </div>
              {/* Start Date Tag */}
              <div className="inline-flex items-center gap-[4px] px-[6px] py-[4px] rounded-[4px] border-[0.5px] border-[#cbcbcb] bg-white">
                <Icon
                  name="calendar"
                  size="xs"
                  className="text-[#4a4a4a] shrink-0"
                />
                <span className="font-[family-name:var(--font-lexend)] text-[12px] font-normal text-[#4a4a4a] tracking-[-0.48px] leading-[1.2] whitespace-nowrap">
                  {startDate}
                </span>
              </div>
            </div>
          </div>

          {/* Divider and Bottom Section - gap 12px for laptop */}
          <div className="flex flex-col gap-[12px] px-[16px] pb-[16px]">
            {/* Divider */}
            <div className="w-full h-px bg-[#F4F4F4]" />

            {/* Salary & Save Section */}
            <div className="flex items-center justify-between w-full">
              {/* Pay & Posting */}
              <div className="flex flex-col gap-[5px]">
                <div className="font-[family-name:var(--font-be-vietnam-pro)] text-[14px] font-bold text-[#001a32] leading-tight whitespace-nowrap">
                  {salary}
                </div>
                <div className="font-[family-name:var(--font-be-vietnam-pro)] text-[10px] font-medium text-[#4a4a4a] leading-tight">
                  {postedTime}
                </div>
              </div>
              {/* Save Button */}
              <button
                onClick={onSave}
                className="w-[100px] h-[36px] rounded-[35px] inline-flex justify-center items-center bg-white border border-[#46e9d9] font-[family-name:var(--font-lexend)] text-[12px] font-medium text-[#001a32] hover:bg-[#46e9d9] transition-colors"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Desktop Expanded
  if (variant === "desktop-expanded") {
    const handleScrollbarClick = (e: React.MouseEvent<HTMLDivElement>) => {
      const container = desktopScrollContainerRef.current;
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
      setDesktopIsDragging(true);
      const container = desktopScrollContainerRef.current;
      if (!container) return;

      const startY = e.clientY;
      const startScrollTop = container.scrollTop;
      const { scrollHeight, clientHeight } = container;
      const maxScroll = scrollHeight - clientHeight;
      const maxThumbTop = desktopScrollbarHeight - desktopThumbHeight;

      const handleMouseMove = (moveEvent: MouseEvent) => {
        const deltaY = moveEvent.clientY - startY;
        const scrollbarRatio = maxScroll / maxThumbTop;
        const newScrollTop = startScrollTop + deltaY * scrollbarRatio;
        container.scrollTop = Math.max(0, Math.min(maxScroll, newScrollTop));
      };

      const handleMouseUp = () => {
        setDesktopIsDragging(false);
        document.removeEventListener("mousemove", handleMouseMove);
        document.removeEventListener("mouseup", handleMouseUp);
      };

      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
    };

    const maxThumbTop = desktopScrollbarHeight - desktopThumbHeight;
    const thumbTop = desktopScrollPosition * maxThumbTop;

    return (
      <div
        className={cn(
          "bg-white rounded-[15px] shadow-[1px_1px_8px_rgba(191,191,191,0.4)]",
          "relative flex items-center overflow-hidden w-[1084px] h-[848px] flex-col",
          className,
        )}
      >
        <div
          className={cn(
            "absolute left-0 top-0 h-full w-[12px] rounded-l-[16px]",
            tone.bar,
          )}
        />

        <div
          className={cn(
            "flex items-center gap-2.5 px-[56px] py-4 flex-shrink-0 w-full",
            tone.bannerBg,
          )}
        >
          <Icon name="sparkles" size="sm" className={tone.bannerText} />
          <p
            className={cn("text-xs font-bold tracking-tight", tone.bannerText)}
          >
            {matchLabels?.join(" / ") || "Salary / Location / Shift Match"}
          </p>
        </div>

        <div className="flex-1 flex flex-col p-[36px] overflow-hidden">
          {/* Title section - spans full width */}
          <div className="flex gap-[24px] items-start mb-[36px] flex-shrink-0">
            {employerLogoUrl ? (
              <img
                src={employerLogoUrl}
                alt={`${company} logo`}
                className="w-12 h-12 rounded-full shadow-[2.7px_2.7px_9.6px_2.7px_rgba(191,191,191,0.25)] flex-shrink-0 object-cover"
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-neutral-200 shadow-[2.7px_2.7px_9.6px_2.7px_rgba(191,191,191,0.25)] flex-shrink-0" />
            )}
            <div className="flex-1 min-w-0">
              <h2 className="text-2xl font-bold text-[#001a32] mb-1 max-w-[686px] leading-tight h-[30px]">
                {jobTitle}
              </h2>
              <div className="flex items-center gap-1 text-[12px] text-[#6e6e6e] font-medium leading-tight h-[15px]">
                <span>{company}</span>
                <span>•</span>
                <span>{applicants}</span>
              </div>
            </div>
            <button className="w-[42.667px] h-[42.667px] flex items-center justify-center flex-shrink-0">
              <Icon name="share" size="lg" className="text-[#001a32]" />
            </button>
          </div>

          {/* Content and aside side by side */}
          <div className="flex-1 flex gap-[36px] overflow-hidden">
            <div
              ref={desktopScrollContainerRef}
              className="w-[708px] flex-shrink-0 overflow-y-auto pr-2 hide-scrollbar"
            >
              <div className="space-y-6">
                <MatchScoreHero
                  matchPercentage={matchPercentage}
                  preferenceMatch={preferenceMatch}
                  skillsMatch={skillsMatch}
                  requirementsMet={requirementsMet}
                  matchDescription={matchDescription}
                  size="lg"
                />
                {description && (
                  <section>
                    <h3 className="text-lg font-bold text-[#001a32] mb-4">
                      About the role
                    </h3>
                    <p className="text-[14px] text-[#001a32] font-normal leading-tight">
                      {description}
                    </p>
                  </section>
                )}
                {(compensation ?? salary) && (
                  <CompensationSection
                    compensation={compensation ?? salary ?? ""}
                    size="lg"
                  />
                )}
                <QualificationsSection
                  requirements={requirements}
                  education={education}
                  certifications={certifications}
                  licenses={licenses}
                  size="lg"
                />
              </div>
            </div>

            <div
              ref={desktopScrollbarRef}
              className="h-full relative flex-shrink-0 cursor-pointer px-1.5"
              onClick={handleScrollbarClick}
            >
              {/* Scroll track line */}
              <div className="absolute left-1/2 top-0 h-full w-px bg-[#cbcbcb] -translate-x-1/2" />
              {/* Scroll thumb */}
              <div
                className="absolute bg-[#cbcbcb] left-1/2 -translate-x-1/2 rounded w-1 cursor-grab active:cursor-grabbing"
                style={{
                  height: `${desktopThumbHeight}px`,
                  top: `${thumbTop}px`,
                  transition: desktopIsDragging ? "none" : "top 0.1s ease-out",
                }}
                onMouseDown={handleThumbMouseDown}
              />
            </div>

            <ExpandedCardSidebar
              compensation={compensation ?? salary}
              employmentType={employmentType}
              shift={shift}
              weekends={weekends}
              startDate={startDate}
              location={location}
              distance={distance}
              widthClass="w-[200px]"
              gapClass="gap-[48px]"
              matchedSidebarKeys={matchedPreferences}
            />
          </div>
        </div>

        <div className="pl-12 h-0 w-250 outline outline-1 outline-offset-[-0.50px] outline-stone-300" />

        <ExpandedCardBottomBar
          postedTime={postedTime}
          onSave={onSave}
          onApply={onApply}
          paddingClass="pl-12 pr-9 pt-6 pb-9"
          size="lg"
        />
      </div>
    );
  }

  // Laptop Expanded
  if (variant === "laptop-expanded") {
    const handleLaptopScrollbarClick = (
      e: React.MouseEvent<HTMLDivElement>,
    ) => {
      const container = laptopScrollContainerRef.current;
      if (!container) return;

      const scrollbar = e.currentTarget;
      const rect = scrollbar.getBoundingClientRect();
      const clickY = e.clientY - rect.top;
      const clickPercent = clickY / rect.height;

      const { scrollHeight, clientHeight } = container;
      const maxScroll = scrollHeight - clientHeight;
      container.scrollTop = clickPercent * maxScroll;
    };

    const handleLaptopThumbMouseDown = (e: React.MouseEvent) => {
      e.preventDefault();
      setLaptopIsDragging(true);
      const container = laptopScrollContainerRef.current;
      if (!container) return;

      const startY = e.clientY;
      const startScrollTop = container.scrollTop;
      const { scrollHeight, clientHeight } = container;
      const maxScroll = scrollHeight - clientHeight;
      const maxThumbTop = laptopScrollbarHeight - laptopThumbHeight;

      const handleMouseMove = (moveEvent: MouseEvent) => {
        const deltaY = moveEvent.clientY - startY;
        const scrollbarRatio = maxScroll / maxThumbTop;
        const newScrollTop = startScrollTop + deltaY * scrollbarRatio;
        container.scrollTop = Math.max(0, Math.min(maxScroll, newScrollTop));
      };

      const handleMouseUp = () => {
        setLaptopIsDragging(false);
        document.removeEventListener("mousemove", handleMouseMove);
        document.removeEventListener("mouseup", handleMouseUp);
      };

      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
    };

    const laptopMaxThumbTop = laptopScrollbarHeight - laptopThumbHeight;
    const laptopThumbTop = laptopScrollPosition * laptopMaxThumbTop;

    return (
      <div
        className={cn(
          "bg-white rounded-[15px] shadow-[1px_1px_8px_rgba(191,191,191,0.4)]",
          "relative flex overflow-hidden w-[872px] h-[712px] flex-col",
          className,
        )}
      >
        <div
          className={cn(
            "absolute left-0 top-0 h-full w-[12px] rounded-l-[16px]",
            tone.bar,
          )}
        />

        {/* Top banner - h-42px */}
        <div
          className={cn(
            "flex items-center gap-2 pl-12 pr-9 py-3 h-[42px] flex-shrink-0 w-full rounded-tr-[15px]",
            tone.bannerBg,
          )}
        >
          <Icon name="sparkles" size="sm" className={tone.bannerText} />
          <p className={cn("text-xs font-bold", tone.bannerText)}>
            {matchLabels?.join(" / ") || "Salary / Location Match"}
          </p>
        </div>

        <div className="flex-1 flex flex-col p-9 pl-12 overflow-hidden">
          {/* Title section - spans full width */}
          <div className="flex gap-6 items-start mb-6 flex-shrink-0 w-full">
            {employerLogoUrl ? (
              <img
                src={employerLogoUrl}
                alt={`${company} logo`}
                className="w-9 h-9 rounded-full flex-shrink-0 object-cover"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-neutral-200 flex-shrink-0" />
            )}
            <div className="flex-1 min-w-0">
              <h2 className="text-xl font-bold text-[#001a32] mb-1 truncate">
                {jobTitle}
              </h2>
              <div className="flex items-center gap-1 text-[12px] text-[#6e6e6e] font-medium leading-tight">
                <span>{company}</span>
                <span>•</span>
                <span>{applicants}</span>
              </div>
            </div>
            {/* Share button */}
            <button className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors flex-shrink-0">
              <Icon name="share" className="w-5 h-5 text-[#001a32]" />
            </button>
          </div>

          {/* Content and aside side by side - gap-24px */}
          <div className="flex-1 flex gap-6 overflow-hidden w-full">
            <div
              ref={laptopScrollContainerRef}
              className="flex-1 overflow-y-auto pr-2 hide-scrollbar"
            >
              {/* Left side sections - gap-24px */}
              <div className="flex flex-col gap-6 w-full">
                <MatchScoreHero
                  matchPercentage={matchPercentage}
                  preferenceMatch={preferenceMatch}
                  skillsMatch={skillsMatch}
                  requirementsMet={requirementsMet}
                  matchDescription={matchDescription}
                  size="sm"
                />
                {description && (
                  <section className="w-full">
                    <h3 className="text-sm font-bold text-[#001a32] mb-4">
                      About the role
                    </h3>
                    <p className="text-[12px] text-[#001a32] font-normal leading-tight">
                      {description}
                    </p>
                  </section>
                )}
                {(compensation ?? salary) && (
                  <CompensationSection
                    compensation={compensation ?? salary ?? ""}
                    size="sm"
                  />
                )}
                <QualificationsSection
                  requirements={requirements}
                  education={education}
                  certifications={certifications}
                  licenses={licenses}
                  size="sm"
                />
              </div>
            </div>

            {/* Scrollbar - px-6px */}
            <div
              ref={laptopScrollbarRef}
              className="h-full px-1.5 relative flex-shrink-0 cursor-pointer flex justify-center"
              onClick={handleLaptopScrollbarClick}
            >
              {/* Track line */}
              <div className="absolute h-full w-px bg-[#cbcbcb] left-1/2 -translate-x-1/2" />
              {/* Thumb */}
              <div
                className="absolute bg-[#cbcbcb] rounded-sm w-1 cursor-grab active:cursor-grabbing left-1/2 -translate-x-1/2"
                style={{
                  height: `${laptopThumbHeight}px`,
                  top: `${laptopThumbTop}px`,
                  transition: laptopIsDragging ? "none" : "top 0.1s ease-out",
                }}
                onMouseDown={handleLaptopThumbMouseDown}
              />
            </div>

            <ExpandedCardSidebar
              compensation={compensation ?? salary}
              employmentType={employmentType}
              shift={shift}
              weekends={weekends}
              startDate={startDate}
              location={location}
              distance={distance}
              widthClass="w-[180px]"
              gapClass="gap-12"
              matchedSidebarKeys={matchedPreferences}
            />
          </div>
        </div>

        <div className="ml-12 mr-9 h-px bg-stone-300" />

        <ExpandedCardBottomBar
          postedTime={postedTime}
          onSave={onSave}
          onApply={onApply}
          paddingClass="pl-12 pr-9 py-6"
          size="sm"
        />
      </div>
    );
  }

  return null;
}
