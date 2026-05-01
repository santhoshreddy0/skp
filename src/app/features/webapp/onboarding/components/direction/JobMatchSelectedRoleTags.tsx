"use client";

import { X } from "lucide-react";

export interface JobMatchSelectedRoleTagsProps {
  labels: string[];
  onRemove: (label: string) => void;
}

export function JobMatchSelectedRoleTags({
  labels,
  onRemove,
}: JobMatchSelectedRoleTagsProps) {
  if (labels.length === 0) return null;

  return (
    <div className="onboarding-job-match-role-tags-row">
      {labels.map((label) => (
        <div key={label} className="onboarding-job-match-role-tag">
          <span className="onboarding-job-match-role-tag__label">{label}</span>
          <button
            type="button"
            className="onboarding-job-match-role-tag__dismiss"
            onClick={() => onRemove(label)}
            aria-label={`Remove ${label}`}
          >
            <X className="size-3.5" strokeWidth={2.5} />
          </button>
        </div>
      ))}
    </div>
  );
}
