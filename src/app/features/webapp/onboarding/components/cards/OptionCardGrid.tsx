"use client";

import type { CardOption } from "../../types";
import { OptionCard } from "./OptionCard";

export interface OptionCardGridProps {
  options: CardOption[];
  selectedIds: string[];
  onToggle: (id: string) => void;
}

export function OptionCardGrid({
  options,
  selectedIds,
  onToggle,
}: OptionCardGridProps) {
  const set = new Set(selectedIds);
  return (
    <div className="onboarding-option-grid" role="group">
      {options.map((opt) => (
        <OptionCard
          key={opt.id}
          option={opt}
          selected={set.has(opt.id)}
          onToggle={onToggle}
        />
      ))}
    </div>
  );
}
