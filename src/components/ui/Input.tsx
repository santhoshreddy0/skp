"use client";
import { InputHTMLAttributes, forwardRef, useId } from "react";
import { cn } from "@lib/utils";
import { Icon, IconProps } from "./Icon";

interface InputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  label?: string;
  error?: string;
  helperText?: string;
  icon?: IconProps["name"];
  iconPosition?: "left" | "right";
  variant?: "default" | "filled" | "outlined";
  size?: "sm" | "md" | "lg";
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className = "",
      label,
      error,
      helperText,
      icon,
      iconPosition = "left",
      variant = "default",
      size = "md",
      id,
      ...props
    },
    ref,
  ) => {
    const generatedId = useId();
    const inputId = id || generatedId;

    const baseClasses =
      "w-full transition-all duration-200 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed";

    const variants = {
      default:
        "border border-neutral-300 bg-background-primary focus:border-primary-teal focus:ring-2 focus:ring-primary-teal/20",
      filled:
        "border-0 bg-neutral-100 focus:bg-background-primary focus:ring-2 focus:ring-primary-teal/20",
      outlined:
        "border-2 border-neutral-300 bg-transparent focus:border-primary-teal focus:ring-2 focus:ring-primary-teal/20",
    };

    const sizes = {
      sm: "h-8 px-3 text-sm",
      md: "h-10 px-4 text-sm",
      lg: "h-12 px-4 text-base",
    };

    const iconSizes = {
      sm: "sm" as const,
      md: "sm" as const,
      lg: "md" as const,
    };

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-text-primary mb-2"
          >
            {label}
          </label>
        )}

        <div className="relative">
          {icon && iconPosition === "left" && (
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-500">
              <Icon name={icon} size={iconSizes[size]} />
            </div>
          )}

          <input
            id={inputId}
            ref={ref}
            className={cn(
              baseClasses,
              variants[variant],
              sizes[size],
              icon && iconPosition === "left" && "pl-10",
              icon && iconPosition === "right" && "pr-10",
              error &&
                "border-semantic-error focus:border-semantic-error focus:ring-semantic-error/20",
              className,
            )}
            {...props}
          />

          {icon && iconPosition === "right" && (
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-neutral-500">
              <Icon name={icon} size={iconSizes[size]} />
            </div>
          )}
        </div>

        {error && <p className="mt-1 text-sm text-semantic-error">{error}</p>}

        {helperText && !error && (
          <p className="mt-1 text-sm text-text-tertiary">{helperText}</p>
        )}
      </div>
    );
  },
);

Input.displayName = "Input";

export default Input;
