import { SIDEBAR_LABELS } from "./constants";
import { EmploymentIcon } from "@components/ui/icons/EmploymentIcon";
import { ExpandedCardSidebarItem } from "./ExpandedCardSidebarItem";
import type { ExpandedCardSidebarProps } from "./types";

export function ExpandedCardSidebar({
  compensation,
  employmentType,
  shift,
  weekends,
  startDate,
  location,
  distance,
  widthClass = "w-[200px]",
  gapClass = "gap-[48px]",
  matchedSidebarKeys = [],
}: ExpandedCardSidebarProps) {
  const isMatch = (label: string) => matchedSidebarKeys.includes(label);

  return (
    <aside className={`${widthClass} shrink-0`}>
      <div className={`flex flex-col ${gapClass}`}>
        {compensation && (
          <ExpandedCardSidebarItem
            icon="dollar"
            label={SIDEBAR_LABELS.COMPENSATION}
            value={compensation}
            isMatched={isMatch(SIDEBAR_LABELS.COMPENSATION)}
          />
        )}
        {employmentType && (
          <ExpandedCardSidebarItem
            customIcon={<EmploymentIcon />}
            label={SIDEBAR_LABELS.EMPLOYMENT}
            value={employmentType}
            isMatched={isMatch(SIDEBAR_LABELS.EMPLOYMENT)}
          />
        )}
        {shift && (
          <ExpandedCardSidebarItem
            icon="clockshift"
            label={SIDEBAR_LABELS.SHIFT}
            value={shift}
            isMatched={isMatch(SIDEBAR_LABELS.SHIFT)}
          />
        )}
        {weekends !== undefined && (
          <ExpandedCardSidebarItem
            icon="calendar"
            label={SIDEBAR_LABELS.WEEKENDS}
            value={weekends}
            isMatched={isMatch(SIDEBAR_LABELS.WEEKENDS)}
          />
        )}
        {startDate && (
          <ExpandedCardSidebarItem
            icon="calendar"
            label={SIDEBAR_LABELS.START_DATE}
            value={startDate}
            isMatched={isMatch(SIDEBAR_LABELS.START_DATE)}
          />
        )}
        {location && (
          <ExpandedCardSidebarItem
            icon="location"
            label={SIDEBAR_LABELS.LOCATION}
            value={location}
            subValue={distance}
            isMatched={isMatch(SIDEBAR_LABELS.LOCATION)}
          />
        )}
      </div>
    </aside>
  );
}
