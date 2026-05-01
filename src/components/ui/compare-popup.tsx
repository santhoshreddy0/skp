"use client";

import { useState, useEffect, useCallback } from "react";
import { MatchCard } from "./compare-cards";
import { Icon } from "./Icon";
import { cn } from "@lib/utils";

// ============ Types ============

export interface CompareRole {
  id?: string;
  roleTitle: string;
  salary?: string;
  timeToRole?: string;
  /** Pathway-based: vertical=green, lateral=blue, alternate=yellow, bestMatch=purple, current=gray */
  color?: "green" | "yellow" | "blue" | "gray" | "bestMatch";
  requirements?: { text: string; matched: boolean }[];
  education?: string[];
  certifications?: string[];
  keySkills?: string[];
}

export interface ComparePopupProps {
  isOpen: boolean;
  onClose: () => void;
  variant?: "desktop" | "laptop";
  currentRole: CompareRole;
  selectedRoles?: CompareRole[];
  availableRoles?: CompareRole[];
  onSelectRole?: (role: CompareRole) => void;
  onRemoveRole?: (index: number) => void;
  onMapJourney?: () => void;
  className?: string;
}

// ============ Navigation Dots Component ============

interface NavigationDotsProps {
  total: number;
  activeIndex: number;
  onDotClick: (index: number) => void;
  variant?: "desktop" | "laptop";
}

function NavigationDots({
  total,
  activeIndex,
  onDotClick,
  variant = "desktop",
}: NavigationDotsProps) {
  if (total <= 1) return null;

  return (
    <div className="flex items-center justify-center gap-[8px]">
      {Array.from({ length: total }).map((_, index) => (
        <button
          key={index}
          onClick={() => onDotClick(index)}
          className={cn(
            "h-[12px] rounded-[24px] bg-[#cbcbcb] transition-all duration-200 hover:bg-[#9a9a9a]",
            index === activeIndex ? "w-[36px]" : "w-[12px]",
          )}
          aria-label={`Go to page ${index + 1}`}
        />
      ))}
    </div>
  );
}

// ============ AddCompareCard Component ============

interface AddCompareCardProps {
  roles: CompareRole[];
  onSelectRole?: (role: CompareRole) => void;
  variant?: "desktop" | "laptop";
  isExpanded: boolean;
  onToggleExpand: () => void;
}

const DEFAULT_COMPARE_COLORS: Array<"green" | "yellow" | "blue"> = [
  "green",
  "yellow",
  "blue",
];

function AddCompareCard({
  roles,
  onSelectRole,
  variant = "desktop",
  isExpanded,
  onToggleExpand,
}: AddCompareCardProps) {
  const isLaptop = variant === "laptop";

  // Collapsed state - show "Add Compare Role" button
  if (!isExpanded || roles.length === 0) {
    return (
      <div
        className={cn(
          "bg-white border border-[#cbcbcb] rounded-[20px] flex flex-col items-center justify-center cursor-pointer hover:border-[#9a9a9a] transition-colors",
          isLaptop ? "w-[292px] h-[468px]" : "w-[332px] h-[574px]",
        )}
        onClick={() => roles.length > 0 && onToggleExpand()}
      >
        <button
          className={cn(
            "flex gap-[8px] items-center justify-center rounded-[42px] hover:bg-gray-50 transition-colors",
            isLaptop ? "px-[45px] py-[8px]" : "px-[55px] py-[10px]",
          )}
        >
          <Icon
            name="plus"
            size={isLaptop ? "sm" : "md"}
            className="text-[#4a4a4a]"
          />
          <span
            className={cn(
              "font-[family-name:var(--font-be-vietnam-pro)] font-bold text-[#4a4a4a] tracking-[-0.6px] leading-[1.2]",
              isLaptop ? "text-[13px]" : "text-[15px]",
            )}
          >
            Add Compare Role
          </span>
        </button>
      </div>
    );
  }

  // Expanded state - show available roles as small compare cards
  return (
    <div
      className={cn(
        "bg-white border border-[#cbcbcb] rounded-[20px] flex flex-col items-center justify-center overflow-hidden",
        isLaptop ? "w-[292px] h-[468px]" : "w-[332px] h-[574px]",
        "gap-[36px]",
      )}
    >
      {roles.slice(0, 3).map((role, index) => (
        <MatchCard
          key={role.id || index}
          variant={isLaptop ? "laptop-small" : "desktop-small"}
          roleTitle={role.roleTitle}
          salary={role.salary}
          timeToRole={role.timeToRole}
          cardType="compare-role"
          color={
            role.color && role.color !== "gray"
              ? role.color
              : DEFAULT_COMPARE_COLORS[index % DEFAULT_COMPARE_COLORS.length]
          }
          onCompare={() => onSelectRole?.(role)}
        />
      ))}
    </div>
  );
}

// ============ ComparePopup Component ============

export function ComparePopup({
  isOpen,
  onClose,
  variant = "desktop",
  currentRole,
  selectedRoles = [],
  availableRoles = [],
  onSelectRole,
  onRemoveRole,
  onMapJourney,
  className,
}: ComparePopupProps) {
  // Carousel index - determines which pair of roles is shown
  const [carouselIndex, setCarouselIndex] = useState(0);
  // Whether the "Add Compare Role" card is expanded to show small cards
  const [isAddCardExpanded, setIsAddCardExpanded] = useState(false);

  const cardVariant =
    variant === "desktop" ? "desktop-expanded" : "laptop-expanded";
  const isLaptop = variant === "laptop";

  // Total pages: pairs of roles, with AddCard always at the end of last page's right position
  // N=0: 1 page (just AddCard)
  // N=1: 1 page [role0, AddCard]
  // N=2: 2 pages [role0, role1], [role1, AddCard]
  // N=3: 2 pages [role0, role1], [role2, AddCard]
  // N=4: 3 pages [role0, role1], [role2, role3], [role3, AddCard]
  // N=5: 3 pages [role0, role1], [role2, role3], [role4, AddCard]
  const totalPages =
    selectedRoles.length > 0 ? Math.ceil((selectedRoles.length + 1) / 2) : 1;

  const isLastPage = carouselIndex === totalPages - 1;

  // Middle position: show role at index carouselIndex * 2
  // If that index is out of bounds, show the last role
  const middleSlotIndex = Math.min(
    carouselIndex * 2,
    Math.max(0, selectedRoles.length - 1),
  );
  const middleRole =
    selectedRoles.length > 0 ? selectedRoles[middleSlotIndex] : null;

  // Right position: if last page show AddCard, otherwise show role at carouselIndex * 2 + 1
  const rightSlotIndex = carouselIndex * 2 + 1;
  const rightRole =
    !isLastPage && rightSlotIndex < selectedRoles.length
      ? selectedRoles[rightSlotIndex]
      : null;
  const showAddCardInRight = isLastPage || selectedRoles.length === 0;

  // Filter out already selected roles from available roles
  const remainingAvailableRoles = availableRoles.filter(
    (role) =>
      !selectedRoles.some(
        (selected) =>
          selected.id === role.id || selected.roleTitle === role.roleTitle,
      ),
  );

  // Navigate to the last page when a new role is added
  useEffect(() => {
    if (selectedRoles.length > 0) {
      // Calculate the last page index
      const lastPageIndex = Math.ceil((selectedRoles.length + 1) / 2) - 1;
      setCarouselIndex(lastPageIndex);
      // Collapse the add card
      setIsAddCardExpanded(false);
    }
  }, [selectedRoles.length]);

  // Handle ESC key to close
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    },
    [onClose],
  );

  useEffect(() => {
    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, handleKeyDown]);

  if (!isOpen) return null;

  // Calculate popup position
  const topSpacing = 36;

  // Handle removing a role from the carousel
  const handleRemoveRole = (roleIndex: number) => {
    if (onRemoveRole && roleIndex < selectedRoles.length) {
      onRemoveRole(roleIndex);
      // Recalculate total pages after removal
      const newLength = selectedRoles.length - 1;
      const newTotalPages = newLength > 0 ? Math.ceil((newLength + 1) / 2) : 1;
      // Adjust carousel index if needed
      if (carouselIndex >= newTotalPages) {
        setCarouselIndex(Math.max(0, newTotalPages - 1));
      }
    }
  };

  // Handle selecting a role from the add card
  const handleSelectRole = (role: CompareRole) => {
    onSelectRole?.(role);
    // After selection, collapse the add card (will auto-navigate via useEffect)
    setIsAddCardExpanded(false);
  };

  // Fallback when role has no pathway color (e.g. legacy data)
  const getFallbackColor = (index: number): "green" | "yellow" | "blue" => {
    // Ensure the returned value is never undefined
    const color = DEFAULT_COMPARE_COLORS[index % DEFAULT_COMPARE_COLORS.length];
    // Fallback to "green" if somehow color is undefined (shouldn't happen)
    if (color === "green" || color === "yellow" || color === "blue") {
      return color;
    }
    return "green";
  };

  return (
    <div className="fixed inset-0 z-[1100]" role="dialog" aria-modal="true">
      {/* Backdrop - covers full screen, prompt bar is above it via z-index */}
      <div
        className="absolute inset-0 bg-black/40"
        onClick={onClose}
        aria-hidden
      />

      {/* Popup Content */}
      <div
        className="pointer-events-none absolute inset-x-0 flex justify-center z-10"
        style={{
          top: topSpacing,
        }}
      >
        <div
          className={cn(
            "pointer-events-auto bg-white rounded-[24px] overflow-hidden relative animate-in fade-in zoom-in-95 duration-200",
            isLaptop ? "w-[996px] h-[648px]" : "w-[1164px] h-[792px]",
            className,
          )}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div
            className={cn(
              "absolute -translate-y-1/2",
              isLaptop ? "left-10 top-[43px]" : "left-12 top-[51px]",
            )}
          >
            <h1
              className={cn(
                "font-[family-name:var(--font-be-vietnam-pro)] font-semibold text-black leading-normal whitespace-nowrap",
                isLaptop ? "text-[20px]" : "text-[24px]",
              )}
            >
              Compare to discover which role to tackle next.
            </h1>
          </div>

          {/* Cards Container */}
          <div
            className={cn(
              "absolute flex items-start",
              isLaptop
                ? "left-10 top-[86px] gap-[24px]"
                : "left-12 top-[102px] gap-[36px]",
            )}
          >
            {/* Current Role Card (Gray) - Always fixed in left position */}
            <MatchCard
              variant={cardVariant}
              roleTitle={currentRole.roleTitle}
              salary={currentRole.salary}
              cardType="current-role"
              color="gray"
              requirements={currentRole.requirements}
              education={currentRole.education}
              certifications={currentRole.certifications}
              keySkills={currentRole.keySkills}
            />

            {/* Middle Column: Role from carousel */}
            {middleRole ? (
              <MatchCard
                variant={cardVariant}
                roleTitle={middleRole.roleTitle}
                salary={middleRole.salary}
                timeToRole={middleRole.timeToRole}
                cardType="compare-role"
                color={
                  middleRole.color && middleRole.color !== "gray"
                    ? middleRole.color
                    : getFallbackColor(middleSlotIndex)
                }
                onRemove={() => handleRemoveRole(middleSlotIndex)}
                requirements={middleRole.requirements}
                education={middleRole.education}
                certifications={middleRole.certifications}
                keySkills={middleRole.keySkills}
              />
            ) : null}

            {/* Right Column: Role or Add Compare Card */}
            {showAddCardInRight ? (
              <AddCompareCard
                roles={remainingAvailableRoles}
                onSelectRole={handleSelectRole}
                variant={variant}
                isExpanded={isAddCardExpanded}
                onToggleExpand={() => setIsAddCardExpanded(true)}
              />
            ) : rightRole ? (
              <MatchCard
                variant={cardVariant}
                roleTitle={rightRole.roleTitle}
                salary={rightRole.salary}
                timeToRole={rightRole.timeToRole}
                cardType="compare-role"
                color={
                  rightRole.color && rightRole.color !== "gray"
                    ? rightRole.color
                    : getFallbackColor(rightSlotIndex)
                }
                onRemove={() => handleRemoveRole(rightSlotIndex)}
                requirements={rightRole.requirements}
                education={rightRole.education}
                certifications={rightRole.certifications}
                keySkills={rightRole.keySkills}
              />
            ) : null}
          </div>

          {/* Navigation Dots - Centered horizontally and vertically below the three cards */}
          {totalPages > 1 && (
            <div
              className={cn(
                "absolute left-0 right-0 flex items-center justify-center",
                // Laptop: cards end at 554px (86+468), popup is 648px, center of remaining 94px = ~47px from bottom
                // Desktop: cards end at 676px (102+574), popup is 792px, center of remaining 116px = ~58px from bottom
                isLaptop ? "bottom-[41px]" : "bottom-[52px]",
              )}
            >
              <NavigationDots
                total={totalPages}
                activeIndex={carouselIndex}
                onDotClick={(index) => {
                  setCarouselIndex(index);
                  setIsAddCardExpanded(false);
                }}
                variant={variant}
              />
            </div>
          )}

          {/* Map my journey CTA Button */}
          <button
            onClick={onMapJourney}
            className={cn(
              "absolute bg-[#46e9d9] rounded-[35px] flex items-center justify-center hover:bg-[#3dd4c5] transition-colors",
              isLaptop
                ? "right-10 bottom-[24px] px-[28px] py-[12px]"
                : "right-12 bottom-[32px] px-[36px] py-[16px]",
            )}
          >
            <span
              className={cn(
                "font-[family-name:var(--font-lexend)] font-medium text-[#001a32] whitespace-nowrap",
                isLaptop ? "text-[12px]" : "text-[14px]",
              )}
            >
              Map my journey
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default ComparePopup;
