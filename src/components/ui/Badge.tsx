"use client";
import { HTMLAttributes, forwardRef } from "react";
import { cn } from "@lib/utils";

interface BadgeProps extends HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "secondary" | "success" | "warning" | "error" | "info";
  size?: "sm" | "md" | "lg";
  rounded?: boolean;
}

const Badge = forwardRef<HTMLDivElement, BadgeProps>(
  (
    {
      className = "",
      variant = "default",
      size = "md",
      rounded = false,
      children,
      ...props
    },
    ref,
  ) => {
    const baseClasses = "inline-flex items-center font-medium";

    const variants = {
      default: "bg-neutral-100 text-neutral-800 border border-neutral-200",
      secondary: "bg-primary-navy text-white",
      success: "bg-success text-white",
      warning: "bg-warning text-primary-navy",
      error: "bg-error text-white",
      info: "bg-info text-white",
    };

    const sizes = {
      sm: "px-2 py-1 text-xs",
      md: "px-3 py-1.5 text-sm",
      lg: "px-4 py-2 text-base",
    };

    return (
      <div
        ref={ref}
        className={cn(
          baseClasses,
          variants[variant],
          sizes[size],
          rounded ? "rounded-full" : "rounded-md",
          className,
        )}
        {...props}
      >
        {children}
      </div>
    );
  },
);

Badge.displayName = "Badge";

export default Badge;
