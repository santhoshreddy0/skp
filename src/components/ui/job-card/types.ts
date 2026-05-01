import type { Icon } from "@components/ui/Icon";
import type { ReactNode } from "react";

type IconName = React.ComponentProps<typeof Icon>["name"];

export interface ExpandedCardSidebarItemProps {
  icon?: IconName;
  customIcon?: ReactNode;
  label: string;
  value?: string;
  subValue?: string;
  /** When true, renders the value (and subValue) text in the purple→teal gradient to indicate a preference match */
  isMatched?: boolean;
}

export interface ExpandedCardSidebarProps {
  compensation?: string;
  employmentType?: string;
  shift?: string;
  weekends?: string;
  startDate?: string;
  location?: string;
  distance?: string;
  widthClass?: string;
  gapClass?: string;
  matchedSidebarKeys?: string[];
}

export interface ExpandedCardBottomBarProps {
  postedTime?: string;
  onSave?: () => void;
  onApply?: () => void;
  paddingClass?: string;
  size?: "lg" | "sm";
}

export interface QualificationsSectionProps {
  requirements: { text: string; matched: boolean }[];
  education: { text: string; matched: boolean }[];
  certifications: { text: string; matched: boolean }[];
  licenses?: { text: string; matched: boolean }[];
  size?: "lg" | "sm";
}

export interface MatchBreakdown {
  matched: number;
  total: number;
}

export interface MatchScoreHeroProps {
  matchPercentage: number;
  preferenceMatch?: MatchBreakdown;
  skillsMatch?: MatchBreakdown;
  requirementsMet?: MatchBreakdown;
  matchDescription?: string;
  size?: "lg" | "sm";
}

export interface CompensationSectionProps {
  compensation: string;
  size?: "lg" | "sm";
}
