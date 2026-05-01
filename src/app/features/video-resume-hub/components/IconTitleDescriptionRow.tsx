"use client";

import * as React from "react";
import { cn } from "@lib/utils";

export type IconTitleDescriptionRowProps = {
  icon: React.ReactNode;
  title: string;
  description: string;
  className?: string;
  iconTextGapClassName?: string;
  titleDescriptionGapClassName?: string;
  iconClassName?: string;
  descriptionClassName?: string;
};

export function IconTitleDescriptionRow({
  icon,
  title,
  description,
  className,
  iconTextGapClassName,
  titleDescriptionGapClassName,
  iconClassName,
  descriptionClassName,
}: IconTitleDescriptionRowProps) {
  return (
    <div
      className={cn(
        "flex w-full min-w-0",
        iconTextGapClassName ?? "items-start gap-4 sm:gap-5",
        className,
      )}
    >
      <span
        className={cn(
          "mt-0.5 flex size-5 shrink-0 items-center justify-center text-navy-900 sm:size-[22px]",
          iconClassName,
        )}
      >
        {icon}
      </span>
      <div
        className={cn(
          "flex min-w-0 flex-1 flex-col text-xs text-text-primary",
          titleDescriptionGapClassName ?? "gap-1",
        )}
      >
        <p className="font-[family-name:var(--font-lexend)] font-bold leading-[1.2] tracking-[-0.24px]">
          {title}
        </p>
        <p
          className={cn(
            "font-[family-name:var(--font-lexend)] font-normal leading-[1.2] tracking-[-0.48px]",
            descriptionClassName,
          )}
        >
          {description}
        </p>
      </div>
    </div>
  );
}
