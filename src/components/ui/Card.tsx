"use client";
import { HTMLAttributes, forwardRef, useState } from "react";
import { cn } from "@lib/utils";
import { Icon } from "./Icon";
import { ExpandArrowIcon } from "./NavIcons";
import { useRouter } from "next/navigation";

type RoleColor = "green" | "blue" | "orange";
type Density = "normal" | "compact";
type BannerTone = "purple" | "green" | "blue" | "yellow";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?:
    | "default"
    | "elevated"
    | "outlined"
    | "filled"
    | "jobMatch"
    | "jobMatchExpanded"
    | "role"
    | "roleExpanded"
    | "compare";
  padding?: "none" | "sm" | "md" | "lg" | "xl";
  hover?: boolean;
  interactive?: boolean;
  density?: Density;

  /* Auth state */
  isSignedUp?: boolean;
  onSignupRequired?: () => void;

  /* Job Match */
  jobTitle?: string;
  company?: string;
  applicants?: string;
  matchPercentage?: number;
  location?: string;
  shift?: string;
  startDate?: string;
  isApplied?: boolean;
  salary?: string;
  postedTime?: string;
  isBestMatch?: boolean;
  onApply?: () => void;
  onSave?: () => void;
  bannerLabel?: string;
  bannerTone?: BannerTone;

  /* Job Match Expanded */
  description?: string;
  requirements?: string[];
  matchLabels?: string[];

  // on job matches
  onJobMatches?: () => void;

  /* Role (compact) */
  roleTitle?: string;
  salaryAmount?: string;
  matchPercent?: number;
  certificate?: string;
  completedYears?: number;
  totalYears?: number;
  roleColor?: RoleColor;
  onCompare?: () => void;
  onSeeDetails?: () => void;
  onExplore?: () => void;
  onClose?: () => void;
  withFaster?: boolean;

  /* Role Expanded */
  certifications?: string[];
  education?: string[];
  avgTimeToNextRole?: string;
  keySkillsMatch?: { label: string; matched: boolean }[];
  providers?: number;

  /* Compare */
  compareRole?: string;
  compareSalary?: string;
  compareMatch?: string;
  compareYears?: string;
  compareColor?: string;
  compareRequirements?: { text: string; matched: boolean }[];
  compareEducation?: string[];
  compareCertifications?: string[];
  compareSkills?: string[];
  onRemove?: () => void;
}

/* Banner + bar tones */
const toneStyles: Record<
  NonNullable<CardProps["bannerTone"]>,
  { bannerBg: string; bannerText: string; bannerBorder: string; bar: string }
> = {
  purple: {
    bannerBg: "bg-[#EDE9FF]",
    bannerText: "text-[#8C72FF]",
    bannerBorder: "border-[#D7CBFF]",
    bar: "bg-[#8C72FF]",
  },
  green: {
    bannerBg: "bg-[#E9F4EA]",
    bannerText: "text-[#2A7A45]",
    bannerBorder: "border-[#BFD9C6]",
    bar: "bg-[#9CBB8F]",
  },
  blue: {
    bannerBg: "bg-[#EAF3FB]",
    bannerText: "text-[#295C8A]",
    bannerBorder: "border-[#C7DDF0]",
    bar: "bg-[#8CB5E1]",
  },
  yellow: {
    bannerBg: "bg-[#FFF6DF]",
    bannerText: "text-[#8A6B2A]",
    bannerBorder: "border-[#F1DFAC]",
    bar: "bg-[#FFDD73]",
  },
};

const Card = forwardRef<HTMLDivElement, CardProps>(
  (
    {
      className = "",
      variant = "default",
      padding = "md",
      hover = false,
      interactive = false,
      density = "normal",

      /* auth */
      isSignedUp = false,
      onSignupRequired,

      /* shared */
      roleColor = "green",
      onClose,
      children,

      /* job match */
      jobTitle,
      company,
      applicants,
      matchPercentage,
      location,
      shift,
      startDate,
      salary,
      postedTime,
      isBestMatch,
      onApply,
      onSave,
      isApplied,
      bannerLabel,
      bannerTone = "purple",

      /* job match expanded */
      description,
      requirements,
      matchLabels,

      // on job matches
      onJobMatches,

      /* role compact */
      roleTitle,
      salaryAmount,
      matchPercent,
      certificate,
      completedYears,
      totalYears,
      onCompare,
      onSeeDetails,
      onExplore,
      withFaster,

      /* role expanded extras */
      certifications,
      education,
      avgTimeToNextRole,
      keySkillsMatch,
      providers,

      /* compare */
      compareRole,
      compareSalary,
      compareMatch,
      compareYears,
      compareColor = "#EBF1E9",
      compareRequirements,
      compareEducation,
      compareSkills,
      compareCertifications,
      onRemove,

      ...props
    },
    ref,
  ) => {
    const router = useRouter();
    const [expandedSections, setExpandedSections] = useState<string[]>([]);
    const baseClasses = "rounded-lg transition-all duration-200";

    const variants = {
      default: "bg-background-primary border border-neutral-200",
      elevated: "bg-background-primary shadow-md border border-neutral-100",
      outlined: "bg-transparent border-2 border-neutral-300",
      filled: "bg-neutral-100 border border-neutral-200",
      jobMatch: "bg-white border border-neutral-200",
      jobMatchExpanded:
        "bg-white border border-neutral-200 rounded-[15px] shadow-[1px_1px_8px_2px_rgba(191,191,191,0.4)]",
      role: "bg-white border border-neutral-200 shadow-sm",
      roleExpanded:
        "bg-white border border-neutral-200 rounded-[15px] shadow-[1px_1px_8px_2px_rgba(191,191,191,0.4)]",
      compare: "bg-white rounded-2xl",
    } as const;

    const paddings = {
      none: "p-0",
      sm: "p-4",
      md: "p-6",
      lg: "p-8",
      xl: "p-10",
    } as const;

    const rolePalette: Record<
      RoleColor,
      { bar: string; badge: string; text: string }
    > = {
      green: {
        bar: "bg-[#9CBB8F]",
        badge: "bg-[#9CBB8F]",
        text: "text-[#9CBB8F]",
      },
      blue: {
        bar: "bg-[#8CB5E1]",
        badge: "bg-[#8CB5E1]",
        text: "text-[#8CB5E1]",
      },
      orange: {
        bar: "bg-[#FFDD73]",
        badge: "bg-[#FFDD73]",
        text: "text-[#FFDD73]",
      },
    };

    /* ======================================
       JOB MATCH (SMALL)
    ====================================== */
    if (variant === "jobMatch") {
      const tone = isApplied
        ? {
            bannerBg: "bg-[#F5F5F5]",
            bannerText: "text-[#6B6B6B]",
            bannerBorder: "border-[#E0E0E0]",
            bar: "bg-[#A3A3A3]",
          }
        : toneStyles[bannerTone];

      return (
        <div
          ref={ref}
          className={cn(
            baseClasses,
            variants.jobMatch,
            "relative w-[379px] h-[271px] overflow-hidden",
            className,
          )}
          {...props}
        >
          <div
            className={cn(
              "absolute left-0 top-0 w-2 h-full z-10 rounded-l-lg",
              tone.bar,
            )}
          />

          <div className="absolute top-2 right-2 z-10">
            <ExpandArrowIcon className={cn("w-4 h-4", tone.bannerText)} />
          </div>

          <div
            className={cn(
              "absolute left-0 top-0 right-0 rounded-t-lg ps-8 pe-6 py-2 flex items-center gap-1 z-0",
              tone.bannerBg,
            )}
          >
            <Icon
              name={isApplied ? "check" : "star"}
              size="xs"
              className={tone.bannerText}
            />
            <span className={cn("text-xs font-bold", tone.bannerText)}>
              {bannerLabel || (isBestMatch ? "Best Match" : "Match")}
            </span>
          </div>

          <div className="h-full pt-10 ps-8 pe-6 pb-4 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-start justify-between">
                <div className="flex gap-2">
                  <div className="w-9 h-9 rounded-full bg-gray-200 flex-shrink-0" />
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-[#001a32] line-clamp-1">
                      {jobTitle}
                    </h3>
                    <div className="flex items-center gap-1 text-xs text-[#878787]">
                      <span className="truncate">{company}</span>
                      <span>•</span>
                      <span className="flex-shrink-0">{applicants}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <div className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-[#e0e0e0] bg-white text-xs text-[#4a4a4a]">
                  <Icon name="heart" size="xs" />
                  <span>{matchPercentage}% Match</span>
                </div>
                <div className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-[#e0e0e0] bg-white text-xs text-[#4a4a4a]">
                  <Icon name="map-pin" size="xs" />
                  <span className="truncate max-w-[180px]">{location}</span>
                </div>
                <div className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-[#e0e0e0] bg-white text-xs text-[#4a4a4a]">
                  <Icon name="clock" size="xs" />
                  <span>{shift}</span>
                </div>
                <div className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-[#e0e0e0] bg-white text-xs text-[#4a4a4a]">
                  <Icon name="calendar" size="xs" />
                  <span>{startDate}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-bold text-[#001a32]">{salary}</div>
                <div className="text-xs text-[#878787]">{postedTime}</div>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (onSave) onSave();
                }}
                className="px-6 py-2 rounded-full bg-white border border-[#46e9d9] text-[#001a32] text-xs font-medium hover:bg-[#46e9d9] transition-colors"
              >
                {isApplied ? "See progress" : "Save"}
              </button>
            </div>
          </div>
        </div>
      );
    }

    /* ======================================
       JOB MATCH EXPANDED
    ====================================== */
    if (variant === "jobMatchExpanded") {
      const tone = toneStyles[bannerTone];

      return (
        <div
          ref={ref}
          className={cn(
            baseClasses,
            variants.jobMatchExpanded,
            "relative w-[1084px] h-[85vh] max-h-[800px] overflow-hidden flex flex-col",
            className,
          )}
          {...props}
        >
          <div className={cn("absolute left-0 top-0 w-2 h-full", tone.bar)} />

          {/* Fixed header */}
          <div
            className={cn(
              "ps-8 pe-6 py-3 flex items-center gap-2 flex-shrink-0",
              tone.bannerBg,
            )}
          >
            <Icon name="zap" size="sm" className={tone.bannerText} />
            <p className={cn("text-xs font-bold", tone.bannerText)}>
              {matchLabels?.join(" / ") ||
                "Salary / Location Match / Day Shift Match"}
            </p>
            <div className="ml-auto flex items-center gap-3">
              <ExpandArrowIcon className={cn("w-4 h-4", tone.bannerText)} />
              <Icon name="share" size="sm" className="text-neutral-400" />
            </div>
          </div>

          {/* Scrollable content area */}
          <div className="flex-1 overflow-y-auto px-[44px] pt-6 pb-4">
            <div className="flex items-start justify-between mb-6">
              <div className="flex gap-4 items-start">
                <div className="w-9 h-9 rounded-full bg-neutral-200 shadow" />
                <div>
                  <h2 className="text-2xl font-bold text-[#001a32] max-w-[858px]">
                    {jobTitle}
                  </h2>
                  <div className="flex items-center gap-1 text-xs text-[#878787]">
                    <span>{company}</span>
                    <span>•</span>
                    <span>{applicants}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-8">
              <div className="flex-1 space-y-8">
                {description && (
                  <section>
                    <h3 className="text-lg font-bold text-[#001a32] mb-2">
                      About the role
                    </h3>
                    <p className="text-sm text-[#001a32] leading-relaxed">
                      {description}
                    </p>
                  </section>
                )}
                {requirements && requirements.length > 0 && (
                  <section>
                    <h3 className="text-lg font-bold text-[#001a32] mb-2">
                      Requirements
                    </h3>
                    <ul className="list-disc ms-5 text-sm text-[#001a32] space-y-2">
                      {requirements.map((req, i) => (
                        <li key={i}>{req}</li>
                      ))}
                    </ul>
                  </section>
                )}
                {(keySkillsMatch?.length ?? 0) > 0 && (
                  <section>
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="text-lg font-bold text-[#001a32]">
                        Key Skills
                      </h3>
                      <span className="text-xs text-[#8c72ff]">
                        ({keySkillsMatch?.filter((s) => s.matched).length}/
                        {keySkillsMatch?.length})
                      </span>
                    </div>
                    <div className="space-y-2">
                      {(keySkillsMatch ?? []).map((skill, i) => (
                        <div
                          key={i}
                          className={cn(
                            "rounded px-3 py-2 flex items-center justify-between",
                            skill.matched ? "bg-[#ede9ff]" : "bg-[#f4f4f4]",
                          )}
                        >
                          <span className="text-sm font-semibold text-[#001a32]">
                            {skill.label}
                          </span>
                          <div
                            className={cn(
                              "w-4 h-4 rounded-full flex items-center justify-center",
                              skill.matched ? "bg-[#8c72ff]" : "bg-[#dddddd]",
                            )}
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
                  </section>
                )}
              </div>

              <aside className="w-[225px] space-y-8 flex-shrink-0">
                <div>
                  <p className="text-xs font-bold text-[#001a32] uppercase mb-1">
                    Match
                  </p>
                  <p className="text-sm text-[#6e6e6e]">
                    {matchPercentage}% Match
                  </p>
                </div>
                <div>
                  <p className="text-xs font-bold text-[#001a32] uppercase mb-1">
                    Start Date
                  </p>
                  <p className="text-sm text-[#6e6e6e]">{startDate}</p>
                </div>
                <div>
                  <p className="text-xs font-bold text-[#001a32] uppercase mb-1">
                    Shift Type
                  </p>
                  <p className="text-sm text-[#6e6e6e]">
                    {shift}
                    <br />
                    Permanent
                  </p>
                </div>
                <div>
                  <p className="text-xs font-bold text-[#001a32] uppercase mb-1">
                    Location
                  </p>
                  <p className="text-sm text-[#6e6e6e]">{location}</p>
                </div>
              </aside>
            </div>
          </div>

          {/* Fixed footer with buttons */}
          <div className="border-t border-neutral-200 px-[44px] py-4 flex items-end justify-between flex-shrink-0">
            <div>
              <div className="text-[18px] font-bold text-[#001a32]">
                {salary}
              </div>
              <p className="text-xs text-[#878787]">{postedTime}</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (onSave) onSave();
                }}
                className="px-8 py-3 rounded-full bg-white border border-[#46e9d9] text-[#001a32] text-sm font-medium hover:bg-[#46e9d9] transition-colors"
              >
                Save
              </button>
              <button
                onClick={onApply}
                className="px-8 py-3 rounded-full bg-[#46e9d9] text-[#001a32] text-sm font-medium hover:bg-[#46e9d9]/90 transition-colors"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      );
    }

    /* ======================================
       ROLE (COMPACT)
    ====================================== */
    if (variant === "role") {
      const colors = rolePalette[roleColor];

      return (
        <div
          ref={ref}
          className={cn(
            baseClasses,
            variants.role,
            "relative ps-6 pe-4 py-4 w-[422px] flex flex-col overflow-hidden",
            withFaster ? "h-[212px]" : "h-[185px]",
            className,
          )}
          {...props}
        >
          <div
            className={cn(
              "absolute left-0 top-0 w-2 h-full rounded-l-lg",
              colors.bar,
            )}
          />

          <div className="flex-1">
            {withFaster && (
              <div className="inline-flex items-center gap-1 bg-[#ede9ff] text-[#8c72ff] text-[11px] font-semibold px-2 py-1 rounded mb-2">
                <Icon name="zap" size="xs" />
                2x faster to role
              </div>
            )}
            <h3 className="text-[18px] font-semibold text-[#001a32] leading-tight truncate mb-3">
              {roleTitle}
            </h3>
            <div className="flex flex-wrap gap-2">
              <div className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#f4f4f4] text-xs text-[#4a4a4a]">
                <Icon name="dollar-sign" size="xs" />
                <span>{salaryAmount}K</span>
              </div>
              <div className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#f4f4f4] text-xs text-[#4a4a4a]">
                <Icon name="heart" size="xs" />
                <span>{matchPercent}% Match</span>
              </div>
              <div className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#f4f4f4] text-xs text-[#4a4a4a]">
                <Icon name="target" size="xs" />
                <span>{completedYears || totalYears} years</span>
              </div>
            </div>
          </div>

          {/* Horizontal divider */}
          <div className="w-full h-[1px] bg-neutral-200 my-3" />

          <div className="flex gap-3">
            <button
              onClick={onCompare ? () => onCompare() : undefined}
              className="flex-1 px-4 py-2 rounded-full bg-white border border-[#46e9d9] text-[#001a32] text-xs font-medium hover:bg-[#46e9d9] transition-colors"
            >
              Compare to my role
            </button>
            <button
              onClick={onSeeDetails ? () => onSeeDetails() : undefined}
              className="flex-1 px-4 py-2 rounded-full bg-[#46e9d9] text-[#001a32] text-xs font-medium hover:bg-[#46e9d9]/90 transition-colors"
            >
              See role details
            </button>
          </div>
        </div>
      );
    }

    /* ======================================
       ROLE EXPANDED
    ====================================== */
    if (variant === "roleExpanded") {
      const colors = rolePalette[roleColor];

      return (
        <div
          ref={ref}
          className={cn(
            baseClasses,
            variants.roleExpanded,
            "relative w-[1084px] ps-10 pe-8 py-8 overflow-hidden",
            className,
          )}
          {...props}
        >
          <div
            className={cn("absolute left-0 top-0 h-full w-[15px]", colors.bar)}
          />

          <h2 className="text-xl font-bold text-[#001a32] mb-2">{roleTitle}</h2>

          <div className="flex items-center gap-2 text-[12px] text-[#7d7d7d] mb-4">
            <span>Offered by</span>
            <span>+{providers || 10}</span>
            <span>providers</span>
            <div className="flex -space-x-2">
              <div className="w-6 h-6 rounded-full bg-gray-300 border-2 border-white" />
              <div className="w-6 h-6 rounded-full bg-gray-400 border-2 border-white" />
            </div>
          </div>

          <div className="mb-6">
            <button className="inline-flex items-center gap-2 text-sm px-3 py-2 rounded-full bg-[#f4f4f4]">
              <span>Your estimated time to reach this role</span>
              <span className="px-2 py-1 rounded bg-white text-[#001a32] text-xs font-medium">
                {avgTimeToNextRole || `${totalYears} Years`}
              </span>
              <Icon name="chevron-down" size="sm" />
            </button>
          </div>

          <div className="grid grid-cols-[1fr_320px] gap-8">
            <div className="space-y-6 max-h-[500px] overflow-y-auto pr-2">
              {description && (
                <section>
                  <h3 className="text-sm font-bold text-[#001a32] mb-2">
                    About the role
                  </h3>
                  <p className="text-sm text-[#001a32] leading-relaxed">
                    {description}
                  </p>
                </section>
              )}

              {requirements && requirements.length > 0 && (
                <section>
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="text-sm font-bold text-[#001a32]">
                      Requirements
                    </h3>
                    <span className="text-xs text-[#8c72ff]">(2/4)</span>
                  </div>
                  <ul className="text-sm text-[#001a32] ms-5 list-disc space-y-1">
                    {requirements.map((req, i) => (
                      <li key={i} className={i > 1 ? "text-[#cbcbcb]" : ""}>
                        {req}
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {education && education.length > 0 && (
                <section>
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="text-sm font-bold text-[#001a32]">
                      Education
                    </h3>
                    <span className="text-xs text-[#8c72ff]">(2/4)</span>
                  </div>
                  <ul className="text-sm text-[#001a32] ms-5 list-disc space-y-1">
                    {education.map((edu, i) => (
                      <li key={i} className={i > 1 ? "text-[#cbcbcb]" : ""}>
                        {edu}
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {(keySkillsMatch?.length ?? 0) > 0 && (
                <section>
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="text-sm font-bold text-[#001a32]">
                      Key Skills
                    </h3>
                    <span className="text-xs text-[#8c72ff]">
                      ({keySkillsMatch?.filter((s) => s.matched).length}/
                      {keySkillsMatch?.length})
                    </span>
                  </div>
                  <div className="space-y-2">
                    {(keySkillsMatch ?? []).map((skill, i) => (
                      <div
                        key={i}
                        className={cn(
                          "rounded px-3 py-2 flex items-center justify-between",
                          skill.matched ? "bg-[#ede9ff]" : "bg-[#f4f4f4]",
                        )}
                      >
                        <span className="text-sm font-semibold text-[#001a32]">
                          {skill.label}
                        </span>
                        <div
                          className={cn(
                            "w-4 h-4 rounded-full flex items-center justify-center",
                            skill.matched ? "bg-[#8c72ff]" : "bg-[#dddddd]",
                          )}
                        >
                          <Icon name="check" size="xs" className="text-white" />
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>

            <aside className="space-y-4">
              <div>
                <h3 className="text-sm font-bold text-[#001a32] mb-3">
                  Compare with other roles
                </h3>
                <div className="space-y-3">
                  {/* Current Role Card */}
                  <div className="rounded-lg p-2 bg-[#ececec] relative group cursor-pointer">
                    <p className="text-[10px] text-[#6e6e6e] mb-1 px-1">
                      Current Role
                    </p>
                    <div className="bg-white rounded border border-neutral-200 p-3 relative overflow-hidden ps-4">
                      <div className="absolute left-0 top-0 h-full w-2 bg-[#A3A3A3]" />
                      <p className="text-sm font-semibold text-[#001a32]">
                        Travel Nurse
                      </p>
                      <div className="flex gap-2 mt-2">
                        <div className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#f4f4f4] text-[11px] text-[#4a4a4a]">
                          <Icon name="dollar-sign" size="xs" />
                          100K
                        </div>
                        <div className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#f4f4f4] text-[11px] text-[#4a4a4a]">
                          <Icon name="clock" size="xs" />2 Years in Role
                        </div>
                      </div>
                    </div>

                    {/* Hover overlay - moved outside to cover entire card */}
                    <div className="absolute inset-0 bg-black/40 rounded opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          // CHECK AUTH STATE HERE
                          if (!isSignedUp) {
                            onSignupRequired?.();
                          }
                          // Compare tool coming soon for current role
                        }}
                        className="px-4 py-2 bg-white rounded-full text-xs font-semibold text-[#001a32] hover:bg-gray-50 transition-colors"
                      >
                        Compare Role
                      </button>
                    </div>
                  </div>

                  {/* Horizontal divider */}
                  <div className="w-full h-[1px] bg-neutral-200" />

                  {/* Compare Role Cards */}
                  {[
                    {
                      role: "Epic Credentialed Trainer",
                      salary: "100K",
                      match: "78%",
                      cert: "ECT",
                      color: "#EBF1E9",
                      labelColor: "#9CBB8F",
                    },
                    {
                      role: "Pediatric Oncology RN",
                      salary: "115K",
                      match: "77%",
                      cert: "ONS",
                      color: "#FFF6DF",
                      labelColor: "#FFDD73",
                    },
                    {
                      role: "Pediatric Charge Nurse",
                      salary: "140K",
                      match: "70%",
                      cert: "CNML",
                      color: "#DAEAFB",
                      labelColor: "#8CB5E1",
                    },
                  ].map((item, i) => (
                    <div
                      key={i}
                      className="rounded-lg p-2 relative group cursor-pointer"
                      style={{ backgroundColor: item.color }}
                    >
                      <p
                        className="text-[10px] font-bold mb-1 px-1"
                        style={{ color: item.labelColor }}
                      >
                        Compare Role
                      </p>
                      <div className="bg-white rounded border border-neutral-200 p-3 relative">
                        <p className="text-sm font-semibold text-[#001a32] mb-2">
                          {item.role}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          <div className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#f4f4f4] text-[11px] text-[#4a4a4a]">
                            <Icon name="dollar-sign" size="xs" />
                            {item.salary}
                          </div>
                          <div className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#f4f4f4] text-[11px] text-[#4a4a4a]">
                            <Icon name="heart" size="xs" />
                            {item.match} Match
                          </div>
                          <div className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#f4f4f4] text-[11px] text-[#4a4a4a]">
                            <Icon name="award" size="xs" />
                            {item.cert}
                          </div>
                        </div>
                      </div>

                      {/* Hover overlay - now covers entire card */}
                      <div className="absolute inset-0 bg-black/40 rounded opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            // CHECK AUTH STATE HERE
                            if (!isSignedUp) {
                              onSignupRequired?.();
                            }
                            // Compare tool coming soon
                          }}
                          className="px-4 py-2 bg-white rounded-full text-xs font-semibold text-[#001a32] hover:bg-gray-50 transition-colors"
                        >
                          Compare this role
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              {children}
            </aside>
          </div>

          <div className="mt-6 flex items-center justify-end gap-3">
            <button
              onClick={onExplore}
              className="px-8 py-3 rounded-full bg-white border border-[#46e9d9] text-[#001a32] text-sm font-medium hover:bg-[#46e9d9] transition-colors"
            >
              Explore
            </button>
            <button
              onClick={() => {
                if (!isSignedUp) {
                  onSignupRequired?.();
                } else if (onJobMatches) {
                  onJobMatches();
                } else {
                  router.push("/matches");
                }
              }}
              className="px-8 py-3 rounded-full bg-[#46e9d9] text-[#001a32] text-sm font-medium hover:bg-[#46e9d9]/90 transition-colors"
            >
              Job Matches
            </button>
          </div>
        </div>
      );
    }

    /* ======================================
       COMPARE
    ====================================== */
    if (variant === "compare") {
      const labelColor =
        compareColor === "#EBF1E9"
          ? "#9CBB8F"
          : compareColor === "#FFF6DF"
            ? "#FFDD73"
            : compareColor === "#DAEAFB"
              ? "#8CB5E1"
              : "#9CBB8F";

      const toggleSection = (section: string) => {
        setExpandedSections((prev) =>
          prev.includes(section)
            ? prev.filter((s) => s !== section)
            : [...prev, section],
        );
      };

      return (
        <div
          ref={ref}
          className={cn(
            baseClasses,
            "rounded-2xl w-[324px] h-[590px] overflow-hidden",
            className,
          )}
          style={{
            backgroundColor: compareColor || "#EBF1E9",
            borderWidth: "0.5px",
            borderColor: "#e5e5e5",
          }}
          {...props}
        >
          <div className="relative h-full p-0">
            <div
              className="flex items-center px-2 pt-1 pb-1"
              style={{ height: 34 }}
            >
              <span
                className="text-[11px] font-bold"
                style={{ color: labelColor }}
              >
                Compare Role
              </span>
              {onRemove && (
                <div className="ml-auto">
                  <button
                    onClick={onRemove}
                    className="text-xs px-3 py-1 rounded-full text-[#001a32] hover:bg-white/50"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>

            <div className="absolute left-[4px] right-[4px] bottom-[4px] top-[40px] bg-white rounded-xl border border-neutral-200 overflow-y-auto px-3 pt-3 pb-4">
              {compareRole && (
                <h3 className="text-[18px] leading-6 font-bold text-[#001a32] mb-3">
                  {compareRole}
                </h3>
              )}

              {(compareSalary || compareMatch || compareYears) && (
                <div className="flex flex-wrap gap-2 mb-3">
                  {compareSalary && (
                    <div className="inline-flex items-center gap-1 h-7 px-2 rounded-md border border-neutral-300 bg-white text-[12px] text-[#4a4a4a]">
                      <Icon name="dollar-sign" size="xs" />
                      {compareSalary}
                    </div>
                  )}
                  {compareMatch && (
                    <div className="inline-flex items-center gap-1 h-7 px-2 rounded-md border border-neutral-300 bg-white text-[12px] text-[#4a4a4a]">
                      <Icon name="heart" size="xs" />
                      {compareMatch}
                    </div>
                  )}
                  {compareYears && (
                    <div className="inline-flex items-center gap-1 h-7 px-2 rounded-md border border-neutral-300 bg-white text-[12px] text-[#4a4a4a]">
                      <Icon name="target" size="xs" />
                      {compareYears}
                    </div>
                  )}
                </div>
              )}

              <div
                className="my-3 border-neutral-200/60"
                style={{ borderTopWidth: "0.5px" }}
              />

              {/* Requirements Section */}
              {compareRequirements && compareRequirements.length > 0 && (
                <div className="mb-3">
                  <button
                    onClick={() => toggleSection("requirements")}
                    className="w-full flex items-center justify-between text-left mb-2"
                  >
                    <span className="text-sm font-bold text-[#001a32]">
                      Requirements
                    </span>
                    <Icon
                      name="chevron-down"
                      size="sm"
                      className={cn(
                        "transition-transform",
                        expandedSections.includes("requirements") &&
                          "rotate-180",
                      )}
                    />
                  </button>
                  {expandedSections.includes("requirements") && (
                    <ul className="list-disc ms-5 space-y-1">
                      {compareRequirements.map((req, i) => (
                        <li
                          key={i}
                          className={cn(
                            "text-xs",
                            req.matched ? "text-[#001a32]" : "text-[#cbcbcb]",
                          )}
                        >
                          {req.text}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {/* Education & Certifications Combined Section */}
              {((compareEducation && compareEducation.length > 0) ||
                (compareCertifications &&
                  compareCertifications.length > 0)) && (
                <div className="mb-3">
                  <button
                    onClick={() => toggleSection("education")}
                    className="w-full flex items-center justify-between text-left mb-2"
                  >
                    <span className="text-sm font-bold text-[#001a32]">
                      Education & Certifications
                    </span>
                    <Icon
                      name="chevron-down"
                      size="sm"
                      className={cn(
                        "transition-transform",
                        expandedSections.includes("education") && "rotate-180",
                      )}
                    />
                  </button>
                  {expandedSections.includes("education") && (
                    <ul className="list-disc ms-5 space-y-1">
                      {compareEducation?.map((edu, i) => (
                        <li key={`edu-${i}`} className="text-xs text-[#001a32]">
                          {edu}
                        </li>
                      ))}
                      {compareCertifications?.map((cert, i) => (
                        <li
                          key={`cert-${i}`}
                          className="text-xs text-[#001a32]"
                        >
                          {cert}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {/* Key Skills Section */}
              {compareSkills && compareSkills.length > 0 && (
                <div className="mb-3">
                  <button
                    onClick={() => toggleSection("skills")}
                    className="w-full flex items-center justify-between text-left mb-2"
                  >
                    <span className="text-sm font-bold text-[#001a32]">
                      Key Skills
                    </span>
                    <Icon
                      name="chevron-down"
                      size="sm"
                      className={cn(
                        "transition-transform",
                        expandedSections.includes("skills") && "rotate-180",
                      )}
                    />
                  </button>
                  {expandedSections.includes("skills") && (
                    <div className="space-y-2">
                      {compareSkills.map((skill, i) => (
                        <div key={i} className="flex items-start gap-2">
                          <div className="w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 bg-[#8c72ff]">
                            <Icon
                              name="check"
                              size="xs"
                              className="text-white"
                            />
                          </div>
                          <span className="text-xs text-[#001a32]">
                            {skill}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {children}
            </div>
          </div>
        </div>
      );
    }

    /* ======================================
       DEFAULT VARIANTS
    ====================================== */
    return (
      <div
        ref={ref}
        className={cn(
          baseClasses,
          variants[variant],
          paddings[padding],
          hover && "hover:shadow-lg",
          interactive && "cursor-pointer hover:shadow-md",
          className,
        )}
        {...props}
      >
        {children}
      </div>
    );
  },
);

Card.displayName = "Card";

/* Subcomponents */
const CardHeader = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className = "", ...props }, ref) => (
    <div
      ref={ref}
      className={cn("flex flex-col space-y-1.5 pb-4", className)}
      {...props}
    />
  ),
);
CardHeader.displayName = "CardHeader";

const CardTitle = forwardRef<
  HTMLHeadingElement,
  HTMLAttributes<HTMLHeadingElement>
>(({ className = "", ...props }, ref) => (
  <h3
    ref={ref}
    className={cn(
      "text-lg font-semibold leading-none tracking-tight",
      className,
    )}
    {...props}
  />
));
CardTitle.displayName = "CardTitle";

const CardDescription = forwardRef<
  HTMLParagraphElement,
  HTMLAttributes<HTMLParagraphElement>
>(({ className = "", ...props }, ref) => (
  <p
    ref={ref}
    className={cn("text-sm text-text-tertiary", className)}
    {...props}
  />
));
CardDescription.displayName = "CardDescription";

const CardContent = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className = "", ...props }, ref) => (
    <div ref={ref} className={cn("p-6 pt-0", className)} {...props} />
  ),
);
CardContent.displayName = "CardContent";

export { Card, CardHeader, CardTitle, CardDescription, CardContent };
