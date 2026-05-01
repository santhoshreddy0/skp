"use client";

import { Plus } from "lucide-react";
import { cn } from "@lib/utils";

export interface AppliedRoleSuggestionsListProps {
  suggestions: string[];
  onPick: (title: string) => void;
  className?: string;
}

export function AppliedRoleSuggestionsList({
  suggestions,
  onPick,
  className,
}: AppliedRoleSuggestionsListProps) {
  if (suggestions.length === 0) return null;

  return (
    <div className={cn("onboarding-applied-role-suggestions", className)}>
      {suggestions.map((title) => (
        <button
          key={title}
          type="button"
          onClick={() => onPick(title)}
          className="onboarding-applied-role-suggestions__row"
        >
          <span className="onboarding-applied-role-suggestions__label">
            {title}
          </span>
          <span
            className="onboarding-applied-role-suggestions__add"
            aria-hidden
          >
            <Plus className="h-6 w-6" strokeWidth={2.25} />
          </span>
        </button>
      ))}
    </div>
  );
}
