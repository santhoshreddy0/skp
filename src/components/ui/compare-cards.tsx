"use client";

import { useState } from "react";
import { Icon } from "./Icon";
import { cn } from "@lib/utils";
import { SalaryTag, TimeToRoleTag } from "./card-tags";

// ============ MatchCard Component ============

export interface MatchCardProps {
  variant?:
    | "desktop-small"
    | "desktop-expanded"
    | "laptop-small"
    | "laptop-expanded";
  roleTitle: string;
  salary?: string;
  matchPercent?: string;
  timeToRole?: string;
  cardType?: "current-role" | "compare-role";
  /** Pathway-based color: vertical=green, lateral=blue, alternate=yellow, best match=purple, current=gray */
  color?: "green" | "yellow" | "blue" | "gray" | "bestMatch";
  onRemove?: () => void;
  onCompare?: () => void;
  className?: string;
  blurSensitiveData?: boolean;
  // Expanded props
  requirements?: { text: string; matched: boolean }[];
  education?: string[];
  certifications?: string[];
  keySkills?: string[];
}

/** Pathway-based colors: vertical=green, lateral=blue, alternate=yellow, best match=purple, current=gray */
const colorStyles: Record<
  "green" | "yellow" | "blue" | "gray" | "bestMatch",
  { bg: string; label: string }
> = {
  green: {
    bg: "bg-[#EBF1E9]",
    label: "text-[#375828] font-[family-name:var(--font-be-vietnam-pro)]",
  },
  yellow: {
    bg: "bg-[#FFF6DF]",
    label: "text-[#8a6b2a] font-[family-name:var(--font-be-vietnam-pro)]",
  },
  blue: {
    bg: "bg-[#DAEAFB]",
    label: "text-[#295C8A] font-[family-name:var(--font-be-vietnam-pro)]",
  },
  gray: {
    bg: "bg-[#f4f4f4]",
    label: "text-[#4a4a4a] font-[family-name:var(--font-be-vietnam-pro)]",
  },
  bestMatch: {
    bg: "bg-[#EDE9FF]",
    label: "text-[#4e3aa6] font-[family-name:var(--font-be-vietnam-pro)]",
  },
};

export function MatchCard({
  variant = "desktop-small",
  roleTitle,
  salary = "160k/yr",
  matchPercent = "78%",
  timeToRole = "2 years",
  cardType = "compare-role",
  color = "green",
  onRemove,
  onCompare,
  className,
  blurSensitiveData = false,
  // Expanded props
  requirements = [],
  education = [],
  certifications = [],
  keySkills = [],
}: MatchCardProps) {
  const [expandedSections, setExpandedSections] = useState<string[]>([]);
  const [isHovered, setIsHovered] = useState(false);
  const colors = colorStyles[color];

  const toggleSection = (section: string) => {
    setExpandedSections((prev) =>
      prev.includes(section)
        ? prev.filter((s) => s !== section)
        : [...prev, section],
    );
  };

  // Desktop Small
  if (variant === "desktop-small") {
    return (
      <div
        className={cn(
          "flex flex-col gap-1 items-center p-1 rounded-[10px] relative",
          colors.bg,
          "w-[296px] h-[134px]",
          className,
        )}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="flex h-[18px] items-center justify-center pl-2 pr-0 py-0 w-full">
          <span
            className={cn(
              "flex-1 flex flex-col justify-center self-stretch text-[10px] font-bold font-[family-name:var(--font-lexend)] leading-[1.2] tracking-[-0.48px]",
              colors.label,
            )}
          >
            {cardType === "current-role" ? "Current Role" : "Compare Role"}
          </span>
        </div>
        <div className="bg-white flex-1 flex flex-col items-start justify-center p-3 rounded-[8px] w-full relative">
          <div className="flex flex-col gap-3 items-start justify-center w-full">
            <h3 className="text-[15px] leading-[120%] font-semibold font-[family-name:var(--font-lexend)] text-[#001a32] w-full overflow-ellipsis overflow-hidden line-clamp-1">
              {roleTitle}
            </h3>
            <div className="flex gap-2 items-center">
              <SalaryTag value={salary} />
              {cardType === "compare-role" && timeToRole && (
                <TimeToRoleTag
                  value={timeToRole}
                  blurSensitiveData={blurSensitiveData}
                  variant="gray"
                />
              )}
            </div>
          </div>
        </div>
        {isHovered && (
          <>
            <div className="absolute inset-0 bg-black/20 rounded-[10px] z-10" />
            <button
              className="absolute inset-0 flex items-center justify-center rounded-[10px] z-20"
              onClick={(e) => {
                e.stopPropagation();
                onCompare?.();
              }}
            >
              <span className="w-40 h-9 px-7 py-4 bg-white rounded-[35px] shadow-[2px_2px_7px_2px_rgba(191,191,191,0.25)] inline-flex items-center justify-center gap-2 text-center text-slate-900 text-xs font-medium font-[family-name:var(--font-lexend)]">
                Compare role
              </span>
            </button>
          </>
        )}
      </div>
    );
  }

  // Laptop Small
  if (variant === "laptop-small") {
    return (
      <div
        className={cn(
          "flex flex-col gap-1 items-center p-1 rounded-[10px] relative",
          colors.bg,
          "w-[244px] h-[112px]",
          className,
        )}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="flex h-[18px] items-center justify-center pl-2 pr-0 py-0 w-full">
          <span
            className={cn(
              "flex-1 flex flex-col justify-center self-stretch text-[12px] font-bold font-[family-name:var(--font-lexend)] leading-[1.2] tracking-[-0.48px]",
              colors.label,
            )}
          >
            {cardType === "current-role" ? "Current Role" : "Compare Role"}
          </span>
        </div>
        <div className="bg-white flex-1 flex flex-col items-start justify-center p-3 rounded-[8px] w-full relative">
          <div className="flex flex-col gap-2 items-start justify-center w-full">
            <h3 className="text-[14px] leading-[120%] font-semibold font-[family-name:var(--font-lexend)] text-[#001a32] w-full overflow-ellipsis overflow-hidden line-clamp-1">
              {roleTitle}
            </h3>
            <div className="flex gap-2 items-center">
              <SalaryTag value={salary} />
              {cardType === "compare-role" && timeToRole && (
                <TimeToRoleTag
                  value={timeToRole}
                  blurSensitiveData={blurSensitiveData}
                  variant="gray"
                />
              )}
            </div>
          </div>
        </div>
        {isHovered && (
          <>
            <div className="absolute inset-0 bg-black/20 rounded-[10px] z-10" />
            <button
              className="absolute inset-0 flex items-center justify-center rounded-[10px] z-20"
              onClick={(e) => {
                e.stopPropagation();
                onCompare?.();
              }}
            >
              <span className="w-40 h-9 px-7 py-4 bg-white rounded-[35px] shadow-[2px_2px_7px_2px_rgba(191,191,191,0.25)] inline-flex items-center justify-center gap-2 text-center text-slate-900 text-xs font-medium font-[family-name:var(--font-lexend)]">
                Compare role
              </span>
            </button>
          </>
        )}
      </div>
    );
  }

  // Desktop Expanded
  if (variant === "desktop-expanded") {
    return (
      <div className="relative" style={{ overflow: "visible" }}>
        <div
          className={cn(
            "rounded-[20px] px-[8px] pb-[8px] pt-[16px] gap-2 overflow-visible relative",
            colors.bg,
            "w-[332px] h-[574px]",
            className,
          )}
        >
          {onRemove && (
            <div className="absolute -top-4 left-[216px] w-[100px] h-8 bg-white rounded-[30px] shadow-[1.585px_1.585px_5.546153545379639px_1.585px_rgba(191,191,191,0.25)] inline-flex justify-center items-center gap-2 z-50 pointer-events-auto">
              <button
                onClick={onRemove}
                className="text-xs py-1 rounded-full text-[#001a32] hover:bg-white/50 w-full h-full flex items-center justify-center gap-2 font-medium font-[family-name:var(--font-lexend)]"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 14 14"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-3.5 h-3.5"
                >
                  <path
                    d="M4.2 6.475C3.91005 6.475 3.675 6.71005 3.675 7C3.675 7.28995 3.91005 7.525 4.2 7.525H9.8C10.0899 7.525 10.325 7.28995 10.325 7C10.325 6.71005 10.0899 6.475 9.8 6.475H4.2Z"
                    fill="#001A32"
                  />
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M14 7C14 10.866 10.866 14 7 14C3.13401 14 0 10.866 0 7C0 3.13401 3.13401 0 7 0C10.866 0 14 3.13401 14 7ZM12.95 7C12.95 10.2861 10.2861 12.95 7 12.95C3.71391 12.95 1.05 10.2861 1.05 7C1.05 3.71391 3.71391 1.05 7 1.05C10.2861 1.05 12.95 3.71391 12.95 7Z"
                    fill="#001A32"
                  />
                </svg>
                Remove
              </button>
            </div>
          )}
          <div className="flex items-end justify-center pl-[16px] pr-[4px] w-full">
            <span className={cn("text-xs font-bold flex-1", colors.label)}>
              {cardType === "current-role" ? "Current Role" : "Compare Role"}
            </span>
          </div>

          <div className="absolute left-2 right-2 bottom-2 top-[40px] bg-white rounded-[16px] overflow-y-auto overflow-x-hidden p-6 flex flex-col gap-[24px] [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            <div className="flex flex-col gap-[12px]">
              <div className="flex flex-col h-[44px] justify-center w-[268px]">
                <h3 className="text-[18px] leading-[1.2] font-bold font-[family-name:var(--font-be-vietnam-pro)] text-[#001a32] tracking-[-0.72px]">
                  {roleTitle}
                </h3>
              </div>

              <div className="flex flex-wrap gap-2">
                <SalaryTag value={salary} />
                {timeToRole && (
                  <TimeToRoleTag
                    value={timeToRole}
                    blurSensitiveData={blurSensitiveData}
                    variant="gray"
                  />
                )}
              </div>
            </div>

            <div className="flex flex-col gap-4">
              {/* Requirements Section - Always show */}
              <div className="flex flex-col gap-[10px]">
                <button
                  onClick={() => toggleSection("requirements")}
                  className="flex items-center gap-[12px] text-left w-full"
                >
                  <div className="flex items-center gap-[8px]">
                    <Icon
                      name="chevron-down"
                      size="sm"
                      className={cn(
                        "transition-transform shrink-0",
                        expandedSections.includes("requirements") &&
                          "rotate-180",
                      )}
                    />
                    <span className="text-[12px] font-bold font-[family-name:var(--font-be-vietnam-pro)] text-[#001a32] whitespace-nowrap leading-4 tracking-[-0.48px]">
                      Requirements
                    </span>
                  </div>
                  <span className="text-[12px] text-[#8c72ff] shrink-0 leading-[1.2] tracking-[-0.48px]">
                    ({requirements.filter((r) => r.matched).length}/
                    {requirements.length})
                  </span>
                </button>
                {expandedSections.includes("requirements") &&
                  requirements.length > 0 && (
                    <div className="flex flex-col items-start pl-[8px] pr-0 py-0 w-full">
                      <ul className="list-disc overflow-ellipsis overflow-hidden relative shrink-0 text-[#4a4a4a] w-full">
                        {requirements
                          .filter((req) => req.matched)
                          .map((req, i) => (
                            <li
                              key={i}
                              className={cn(
                                "text-xs font-medium font-[family-name:var(--font-be-vietnam-pro)] leading-[1.6]",
                                i === 0 ? "mb-0 ms-[18px]" : "ms-[18px]",
                              )}
                            >
                              {req.text}
                            </li>
                          ))}
                      </ul>
                      <ul className="list-disc overflow-ellipsis overflow-hidden relative shrink-0 text-[#cbcbcb] w-full">
                        {requirements
                          .filter((req) => !req.matched)
                          .map((req, i) => (
                            <li
                              key={i}
                              className={cn(
                                "text-xs font-medium font-[family-name:var(--font-be-vietnam-pro)] leading-[1.6]",
                                i === 0 ? "mb-0 ms-[18px]" : "ms-[18px]",
                              )}
                            >
                              {req.text}
                            </li>
                          ))}
                      </ul>
                    </div>
                  )}
              </div>

              <div className="h-0 relative shrink-0 w-full">
                <div className="absolute inset-[-1px_0_0_0]">
                  <div className="w-full h-[2px] bg-[#F4F4F4]"></div>
                </div>
              </div>

              {/* Education & Certifications Section - Always show */}
              <div className="flex flex-col gap-[12px]">
                <button
                  onClick={() => toggleSection("education")}
                  className="flex items-center gap-[12px] text-left w-full"
                >
                  <div className="flex items-center gap-[8px]">
                    <Icon
                      name="chevron-down"
                      size="sm"
                      className={cn(
                        "transition-transform shrink-0",
                        expandedSections.includes("education") && "rotate-180",
                      )}
                    />
                    <span className="text-[12px] font-bold font-[family-name:var(--font-be-vietnam-pro)] text-[#001a32] whitespace-nowrap leading-4 tracking-[-0.48px]">
                      Education & Certifications
                    </span>
                  </div>
                  <span className="text-[12px] text-[#8c72ff] shrink-0 leading-[1.2] tracking-[-0.48px]">
                    ({Math.min(5, education.length + certifications.length)}/
                    {education.length + certifications.length})
                  </span>
                </button>
                {expandedSections.includes("education") &&
                  (education.length > 0 || certifications.length > 0) && (
                    <div className="flex flex-col items-start pl-[8px] pr-0 py-0 w-full">
                      <ul className="list-disc overflow-ellipsis overflow-hidden relative shrink-0 text-[#4a4a4a] w-full">
                        {education.map((edu, i) => (
                          <li
                            key={`edu-${i}`}
                            className={cn(
                              "text-xs font-medium font-[family-name:var(--font-be-vietnam-pro)] leading-[1.6]",
                              i === 0 ? "mb-0 ms-[18px]" : "ms-[18px]",
                            )}
                          >
                            {edu}
                          </li>
                        ))}
                        {certifications.map((cert, i) => (
                          <li
                            key={`cert-${i}`}
                            className={cn(
                              "text-xs font-medium font-[family-name:var(--font-be-vietnam-pro)] leading-[1.6]",
                              education.length === 0 && i === 0
                                ? "mb-0 ms-[18px]"
                                : "ms-[18px]",
                            )}
                          >
                            {cert}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
              </div>

              <div className="h-0 relative shrink-0 w-full">
                <div className="absolute inset-[-1px_0_0_0]">
                  <div className="w-full h-[2px] bg-[#F4F4F4]"></div>
                </div>
              </div>

              {/* Key Skills Section - Always show */}
              <div className="flex flex-col gap-[10px]">
                <button
                  onClick={() => toggleSection("skills")}
                  className="flex items-center gap-[12px] text-left w-full"
                >
                  <div className="flex items-center gap-[8px]">
                    <Icon
                      name="chevron-down"
                      size="sm"
                      className={cn(
                        "transition-transform shrink-0",
                        expandedSections.includes("skills") && "rotate-180",
                      )}
                    />
                    <span className="text-[12px] font-bold font-[family-name:var(--font-be-vietnam-pro)] text-[#001a32] whitespace-nowrap leading-4 tracking-[-0.48px]">
                      My Skills
                    </span>
                  </div>
                  <span className="text-[12px] text-[#8c72ff] shrink-0 leading-[1.2] tracking-[-0.48px]">
                    ({Math.min(3, keySkills.length)}/{keySkills.length})
                  </span>
                </button>
                {expandedSections.includes("skills") &&
                  keySkills.length > 0 && (
                    <div className="flex flex-col gap-[10px] items-start pl-[16px] pr-0 py-0 w-full">
                      {keySkills.map((skill, i) => (
                        <div key={i} className="flex items-start gap-[8px]">
                          <div className="w-3 h-3 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 bg-[#8c72ff]">
                            <Icon
                              name="check"
                              size="xs"
                              className="text-white"
                            />
                          </div>
                          <span className="text-[12px] font-medium text-[#4e3aa6] leading-[1.2]">
                            {skill}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Laptop Expanded
  return (
    <div className="relative" style={{ overflow: "visible" }}>
      <div
        className={cn(
          "gap-2 rounded-[20px] px-[8px] pb-[8px] pt-[16px] overflow-visible relative",
          colors.bg,
          "w-[292px] h-[468px]",
          className,
        )}
      >
        {onRemove && (
          <div className="absolute -top-4 left-[176px] w-[100px] h-8 bg-white rounded-[30px] shadow-[1.585px_1.585px_5.546153545379639px_1.585px_rgba(191,191,191,0.25)] inline-flex justify-center items-center gap-2 z-50 pointer-events-auto">
            <button
              onClick={onRemove}
              className="text-xs py-1 rounded-full text-[#001a32] hover:bg-white/50 w-full h-full flex items-center justify-center gap-2 font-medium font-[family-name:var(--font-lexend)]"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 14 14"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-3.5 h-3.5"
              >
                <path
                  d="M4.2 6.475C3.91005 6.475 3.675 6.71005 3.675 7C3.675 7.28995 3.91005 7.525 4.2 7.525H9.8C10.0899 7.525 10.325 7.28995 10.325 7C10.325 6.71005 10.0899 6.475 9.8 6.475H4.2Z"
                  fill="#001A32"
                />
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M14 7C14 10.866 10.866 14 7 14C3.13401 14 0 10.866 0 7C0 3.13401 3.13401 0 7 0C10.866 0 14 3.13401 14 7ZM12.95 7C12.95 10.2861 10.2861 12.95 7 12.95C3.71391 12.95 1.05 10.2861 1.05 7C1.05 3.71391 3.71391 1.05 7 1.05C10.2861 1.05 12.95 3.71391 12.95 7Z"
                  fill="#001A32"
                />
              </svg>
              Remove
            </button>
          </div>
        )}

        <div className="flex items-end justify-center pl-[16px] pr-[4px] w-full">
          <span className={cn("text-xs font-bold flex-1", colors.label)}>
            {cardType === "current-role" ? "Current Role" : "Compare Role"}
          </span>
        </div>

        <div className="absolute left-2 right-2 bottom-2 top-[40px] bg-white rounded-[16px] overflow-y-auto overflow-x-hidden p-6 flex flex-col gap-[24px] [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          <div className="flex flex-col gap-[12px]">
            <div className="flex flex-col h-[44px] justify-center w-[244px]">
              <h3 className="text-base font-bold font-[family-name:var(--font-be-vietnam-pro)] text-[#001a32] leading-5 tracking-[-0.64px]">
                {roleTitle}
              </h3>
            </div>

            <div className="flex flex-wrap gap-2">
              <SalaryTag value={salary} />
              {timeToRole && (
                <TimeToRoleTag
                  value={timeToRole}
                  blurSensitiveData={blurSensitiveData}
                  variant="gray"
                />
              )}
            </div>
          </div>
          <div className="flex flex-col gap-4">
            {/* Requirements Section - Always show */}
            <div className="flex flex-col gap-[10px]">
              <button
                onClick={() => toggleSection("requirements")}
                className="flex items-center gap-[12px] text-left w-full"
              >
                <div className="flex items-center gap-[8px]">
                  <Icon
                    name="chevron-down"
                    size="sm"
                    className={cn(
                      "transition-transform shrink-0",
                      expandedSections.includes("requirements") && "rotate-180",
                    )}
                  />
                  <span className="text-[12px] font-bold font-[family-name:var(--font-be-vietnam-pro)] text-[#001a32] whitespace-nowrap leading-4 tracking-[-0.48px]">
                    Requirements
                  </span>
                </div>
                <span className="text-[12px] text-[#8c72ff] shrink-0 leading-[1.2] tracking-[-0.48px]">
                  ({requirements.filter((r) => r.matched).length}/
                  {requirements.length})
                </span>
              </button>
              {expandedSections.includes("requirements") &&
                requirements.length > 0 && (
                  <div className="flex flex-col items-start pl-[8px] pr-0 py-0 w-full">
                    <ul className="list-disc overflow-ellipsis overflow-hidden relative shrink-0 text-[#4a4a4a] w-full">
                      {requirements
                        .filter((req) => req.matched)
                        .map((req, i) => (
                          <li
                            key={i}
                            className={cn(
                              "text-xs font-medium font-[family-name:var(--font-be-vietnam-pro)] leading-[1.6]",
                              i === 0 ? "mb-0 ms-[18px]" : "ms-[18px]",
                            )}
                          >
                            {req.text}
                          </li>
                        ))}
                    </ul>
                    <ul className="list-disc overflow-ellipsis overflow-hidden relative shrink-0 text-[#cbcbcb] w-full">
                      {requirements
                        .filter((req) => !req.matched)
                        .map((req, i) => (
                          <li
                            key={i}
                            className={cn(
                              "text-xs font-medium font-[family-name:var(--font-be-vietnam-pro)] leading-[1.6]",
                              i === 0 ? "mb-0 ms-[18px]" : "ms-[18px]",
                            )}
                          >
                            {req.text}
                          </li>
                        ))}
                    </ul>
                  </div>
                )}
            </div>

            <div className="h-0 relative shrink-0 w-full">
              <div className="absolute inset-[-1px_0_0_0]">
                <div className="w-full h-[2px] bg-[#F4F4F4]"></div>
              </div>
            </div>

            {/* Education & Certifications Section - Always show */}
            <div className="flex flex-col gap-[12px]">
              <button
                onClick={() => toggleSection("education")}
                className="flex items-center gap-[12px] text-left w-full"
              >
                <div className="flex items-center gap-[8px]">
                  <Icon
                    name="chevron-down"
                    size="sm"
                    className={cn(
                      "transition-transform shrink-0",
                      expandedSections.includes("education") && "rotate-180",
                    )}
                  />
                  <span className="text-[12px] font-bold font-[family-name:var(--font-be-vietnam-pro)] text-[#001a32] whitespace-nowrap leading-4 tracking-[-0.48px]">
                    Education & Certifications
                  </span>
                </div>
                <span className="text-[12px] text-[#8c72ff] shrink-0 leading-[1.2] tracking-[-0.48px]">
                  ({Math.min(5, education.length + certifications.length)}/
                  {education.length + certifications.length})
                </span>
              </button>
              {expandedSections.includes("education") &&
                (education.length > 0 || certifications.length > 0) && (
                  <div className="flex flex-col items-start pl-[8px] pr-0 py-0 w-full">
                    <ul className="list-disc overflow-ellipsis overflow-hidden relative shrink-0 text-[#4a4a4a] w-full">
                      {education.map((edu, i) => (
                        <li
                          key={`edu-${i}`}
                          className={cn(
                            "text-xs font-medium font-[family-name:var(--font-be-vietnam-pro)] leading-[1.6]",
                            i === 0 ? "mb-0 ms-[18px]" : "ms-[18px]",
                          )}
                        >
                          {edu}
                        </li>
                      ))}
                      {certifications.map((cert, i) => (
                        <li
                          key={`cert-${i}`}
                          className={cn(
                            "text-xs font-medium font-[family-name:var(--font-be-vietnam-pro)] leading-[1.6]",
                            education.length === 0 && i === 0
                              ? "mb-0 ms-[18px]"
                              : "ms-[18px]",
                          )}
                        >
                          {cert}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
            </div>

            <div className="h-0 relative shrink-0 w-full">
              <div className="absolute inset-[-1px_0_0_0]">
                <div className="w-full h-[2px] bg-[#F4F4F4]"></div>
              </div>
            </div>

            {/* Key Skills Section - Always show */}
            <div className="flex flex-col gap-[10px]">
              <button
                onClick={() => toggleSection("skills")}
                className="flex items-center gap-[12px] text-left w-full"
              >
                <div className="flex items-center gap-[8px]">
                  <Icon
                    name="chevron-down"
                    size="sm"
                    className={cn(
                      "transition-transform shrink-0",
                      expandedSections.includes("skills") && "rotate-180",
                    )}
                  />
                  <span className="text-[12px] font-bold font-[family-name:var(--font-be-vietnam-pro)] text-[#001a32] whitespace-nowrap leading-4 tracking-[-0.48px]">
                    My Skills
                  </span>
                </div>
                <span className="text-[12px] text-[#8c72ff] shrink-0 leading-[1.2] tracking-[-0.48px]">
                  ({Math.min(3, keySkills.length)}/{keySkills.length})
                </span>
              </button>
              {expandedSections.includes("skills") && keySkills.length > 0 && (
                <div className="flex flex-col gap-[10px] items-start pl-[16px] pr-0 py-0 w-full">
                  {keySkills.map((skill, i) => (
                    <div key={i} className="flex items-start gap-[8px]">
                      <div className="w-3 h-3 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 bg-[#8c72ff]">
                        <Icon name="check" size="xs" className="text-white" />
                      </div>
                      <span className="text-[12px] font-medium text-[#4e3aa6] leading-[1.2]">
                        {skill}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
