"use client";
import { HTMLAttributes, forwardRef } from "react";
import { cn } from "@lib/utils";
import { Icon } from "./Icon";
import Image from "next/image";

interface AvatarProps extends HTMLAttributes<HTMLDivElement> {
  src?: string;
  alt?: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl" | "2xl";
  fallback?: string;
  status?: "online" | "offline" | "away" | "busy";
  variant?: "circle" | "square" | "rounded";
}

const Avatar = forwardRef<HTMLDivElement, AvatarProps>(
  (
    {
      className = "",
      src,
      alt = "Avatar",
      size = "md",
      fallback,
      status,
      variant = "circle",
      ...props
    },
    ref,
  ) => {
    const sizes = {
      xs: "h-6 w-6 text-xs",
      sm: "h-8 w-8 text-sm",
      md: "h-10 w-10 text-base",
      lg: "h-12 w-12 text-lg",
      xl: "h-16 w-16 text-xl",
      "2xl": "h-20 w-20 text-2xl",
    };

    const statusColors = {
      online: "bg-success",
      offline: "bg-neutral-400",
      away: "bg-warning",
      busy: "bg-error",
    };

    const statusSizes = {
      xs: "h-1.5 w-1.5",
      sm: "h-2 w-2",
      md: "h-2.5 w-2.5",
      lg: "h-3 w-3",
      xl: "h-4 w-4",
      "2xl": "h-5 w-5",
    };

    const borderRadius = {
      circle: "rounded-full",
      square: "rounded-none",
      rounded: "rounded-lg",
    };

    return (
      <div className="relative inline-block">
        <div
          ref={ref}
          className={cn(
            "relative flex items-center justify-center bg-neutral-100 text-neutral-600 overflow-hidden",
            sizes[size as keyof typeof sizes],
            borderRadius[variant],
            className,
          )}
          {...props}
        >
          {src ? (
            <Image
              src={src}
              alt={alt || "Avatar"}
              width={40}
              height={40}
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="font-medium">
              {fallback || <Icon name="user" size="sm" />}
            </span>
          )}
        </div>

        {status && (
          <div
            className={cn(
              "absolute bottom-0 right-0 rounded-full border-2 border-white",
              statusColors[status],
              statusSizes[size as keyof typeof statusSizes],
            )}
          />
        )}
      </div>
    );
  },
);

Avatar.displayName = "Avatar";

export default Avatar;
