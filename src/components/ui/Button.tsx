"use client";
import { ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@lib/utils";
import { Icon, IconProps } from "./Icon";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: // Small CTA Buttons
  | "save"
    | "apply"
    | "remove"
    | "upload"
    | "good-match"
    | "edit"
    | "add"
    | "build-skills"
    | "explore"
    | "active-now"
    | "start-applying"
    // Default CTA Buttons
    | "job-card-save"
    | "job-card-apply"
    | "job-match-updates"
    | "role-card-explore"
    | "role-card-goal"
    | "compare-tool"
    | "career-path-save"
    | "career-path-share"
    | "campaign-tab"
    | "try-video-resume"
    // Large CTA Buttons
    | "sign-up"
    | "media-pause"
    | "media-resume"
    | "record-audio"
    | "record-video"
    | "re-record-video"
    | "re-record-audio"
    | "re-record-text"
    | "explore-career-path"
    | "explore-job-matches"
    // Secondary Buttons
    | "node-inactive"
    | "node-hover"
    | "state-default"
    | "state-hover"
    | "state-selected"
    | "skill-acquired"
    | "skill-not-acquired"
    | "document-open"
    | "document-download"
    | "document-share"
    // Back Buttons
    | "back"
    | "back-circle"
    | "back-gray"
    | "back-gray-circle"
    | "back-gray-circle-glow"
    | "back-green-circle"
    | "back-blue-circle"
    | "back-yellow-circle"
    | "back-green-circle-glow"
    | "back-blue-circle-glow"
    | "back-yellow-circle-glow"
    // Pathway Buttons
    | "pathway-green"
    | "pathway-blue"
    | "pathway-yellow"
    // White Border Buttons
    | "white-border-green"
    | "white-border-blue"
    | "white-border-orange"
    // Pathway White Border Buttons
    | "pathway-green-white"
    | "pathway-blue-white"
    | "pathway-yellow-white"
    // Icon Buttons
    | "bookmark"
    | "share-linkedin"
    | "share-twitter"
    | "share-facebook"
    | "nav-home"
    | "nav-search"
    | "nav-settings"
    // Standard variants
    | "primary"
    | "secondary"
    | "outline"
    | "ghost"
    | "destructive";
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  color?: "green" | "blue" | "orange" | "gray" | "purple";
  icon?: IconProps["name"];
  iconPosition?: "left" | "right";
  loading?: boolean;
  fullWidth?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className = "",
      variant = "primary",
      size = "md",
      color = "green",
      icon,
      iconPosition = "left",
      loading = false,
      fullWidth = false,
      children,
      disabled,
      ...props
    },
    ref,
  ) => {
    const baseClasses =
      "inline-flex items-center justify-center font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50";

    // Color mappings
    const colorMap = {
      green: {
        bg: "bg-[#9CBB8F]",
        border: "border-[#9CBB8F]",
        text: "text-[#001A32]",
        hover: "hover:bg-[#9CBB8F]/90",
        outline:
          "border-[#9CBB8F] text-[#9CBB8F] hover:bg-[#9CBB8F] hover:text-[#001A32]",
      },
      blue: {
        bg: "bg-[#8CB5E1]",
        border: "border-[#8CB5E1]",
        text: "text-[#001A32]",
        hover: "hover:bg-[#8CB5E1]/90",
        outline:
          "border-[#8CB5E1] text-[#8CB5E1] hover:bg-[#8CB5E1] hover:text-[#001A32]",
      },
      orange: {
        bg: "bg-[#FFDD73]",
        border: "border-[#FFDD73]",
        text: "text-[#001A32]",
        hover: "hover:bg-[#FFDD73]/90",
        outline:
          "border-[#FFDD73] text-[#FFDD73] hover:bg-[#FFDD73] hover:text-[#001A32]",
      },
      gray: {
        bg: "bg-[#A3A3A3]",
        border: "border-[#A3A3A3]",
        text: "text-white",
        hover: "hover:bg-[#A3A3A3]/90",
        outline:
          "border-[#A3A3A3] text-[#A3A3A3] hover:bg-[#A3A3A3] hover:text-white",
      },
      purple: {
        bg: "bg-[#8C72FF]",
        border: "border-[#8C72FF]",
        text: "text-white",
        hover: "hover:bg-[#8C72FF]/90",
        outline:
          "border-[#8C72FF] text-[#8C72FF] hover:bg-[#8C72FF] hover:text-white",
      },
    };

    const currentColor = colorMap[color];

    const sizes = {
      xs: "h-6 px-2 text-xs rounded-full",
      sm: "h-7 px-3 text-xs rounded-full",
      md: "h-8 px-4 text-sm rounded-full",
      lg: "h-10 px-6 text-sm rounded-full",
      xl: "h-12 px-8 text-base rounded-full",
    };

    const iconSizes = {
      xs: "xs" as const,
      sm: "sm" as const,
      md: "sm" as const,
      lg: "md" as const,
      xl: "md" as const,
    };

    // Small CTA Button variants
    if (variant === "save") {
      return (
        <button
          className={cn(
            baseClasses,
            "bg-white border border-[#46E9D9] text-[#001A32] hover:bg-[#46E9D9] hover:text-[#001A32]",
            sizes[size],
            fullWidth && "w-full",
            className,
          )}
          ref={ref}
          disabled={disabled || loading}
          {...props}
        >
          {loading && (
            <Icon
              name="loader-2"
              size={iconSizes[size]}
              className="mr-2 animate-spin"
            />
          )}
          {!loading && icon && iconPosition === "left" && (
            <Icon name={icon} size={iconSizes[size]} className="mr-2" />
          )}
          {children || "Save"}
          {!loading && icon && iconPosition === "right" && (
            <Icon name={icon} size={iconSizes[size]} className="ml-2" />
          )}
        </button>
      );
    }

    if (variant === "apply") {
      return (
        <button
          className={cn(
            baseClasses,
            "bg-[#46E9D9] text-[#001A32] hover:bg-[#46E9D9]/90",
            sizes[size],
            fullWidth && "w-full",
            className,
          )}
          ref={ref}
          disabled={disabled || loading}
          {...props}
        >
          {loading && (
            <Icon
              name="loader-2"
              size={iconSizes[size]}
              className="mr-2 animate-spin"
            />
          )}
          {!loading && icon && iconPosition === "left" && (
            <Icon name={icon} size={iconSizes[size]} className="mr-2" />
          )}
          {children || "Apply"}
          {!loading && icon && iconPosition === "right" && (
            <Icon name={icon} size={iconSizes[size]} className="ml-2" />
          )}
        </button>
      );
    }

    if (variant === "remove") {
      return (
        <button
          className={cn(
            baseClasses,
            "bg-white border border-[#A3A3A3] text-[#A3A3A3] hover:bg-[#A3A3A3] hover:text-white",
            sizes[size],
            fullWidth && "w-full",
            className,
          )}
          ref={ref}
          disabled={disabled || loading}
          {...props}
        >
          {loading && (
            <Icon
              name="loader-2"
              size={iconSizes[size]}
              className="mr-2 animate-spin"
            />
          )}
          {!loading && icon && iconPosition === "left" && (
            <Icon name={icon} size={iconSizes[size]} className="mr-2" />
          )}
          {children || "Remove"}
          {!loading && icon && iconPosition === "right" && (
            <Icon name={icon} size={iconSizes[size]} className="ml-2" />
          )}
        </button>
      );
    }

    if (variant === "upload") {
      return (
        <button
          className={cn(
            baseClasses,
            "bg-white border border-[#8C72FF] text-[#8C72FF] hover:bg-[#8C72FF] hover:text-white",
            sizes[size],
            fullWidth && "w-full",
            className,
          )}
          ref={ref}
          disabled={disabled || loading}
          {...props}
        >
          {loading && (
            <Icon
              name="loader-2"
              size={iconSizes[size]}
              className="mr-2 animate-spin"
            />
          )}
          {!loading && icon && iconPosition === "left" && (
            <Icon name={icon} size={iconSizes[size]} className="mr-2" />
          )}
          {children || "Upload"}
          {!loading && icon && iconPosition === "right" && (
            <Icon name={icon} size={iconSizes[size]} className="ml-2" />
          )}
        </button>
      );
    }

    if (variant === "good-match") {
      return (
        <button
          className={cn(
            baseClasses,
            "bg-[#FFDD73] text-[#001A32] hover:bg-[#FFDD73]/90",
            sizes[size],
            fullWidth && "w-full",
            className,
          )}
          ref={ref}
          disabled={disabled || loading}
          {...props}
        >
          {loading && (
            <Icon
              name="loader-2"
              size={iconSizes[size]}
              className="mr-2 animate-spin"
            />
          )}
          {!loading && icon && iconPosition === "left" && (
            <Icon name={icon} size={iconSizes[size]} className="mr-2" />
          )}
          {children || "Good Match"}
          {!loading && icon && iconPosition === "right" && (
            <Icon name={icon} size={iconSizes[size]} className="ml-2" />
          )}
        </button>
      );
    }

    if (variant === "active-now") {
      return (
        <button
          className={cn(
            baseClasses,
            "bg-[#46E9D9] text-[#001A32] hover:bg-[#46E9D9]/90",
            sizes[size],
            fullWidth && "w-full",
            className,
          )}
          ref={ref}
          disabled={disabled || loading}
          {...props}
        >
          {loading && (
            <Icon
              name="loader-2"
              size={iconSizes[size]}
              className="mr-2 animate-spin"
            />
          )}
          {!loading && icon && iconPosition === "left" && (
            <Icon name={icon} size={iconSizes[size]} className="mr-2" />
          )}
          {children || "Active Now"}
          {!loading && icon && iconPosition === "right" && (
            <Icon name={icon} size={iconSizes[size]} className="ml-2" />
          )}
        </button>
      );
    }

    // Node Component buttons - exact Figma specifications
    if (variant === "node-inactive") {
      return (
        <button
          className={cn(
            baseClasses,
            "w-14 h-14 rounded-full bg-gray-300 text-gray-600 hover:scale-105",
            className,
          )}
          ref={ref}
          disabled={disabled || loading}
          {...props}
        >
          {icon && <Icon name={icon} size="md" />}
        </button>
      );
    }

    if (variant === "node-hover") {
      return (
        <button
          className={cn(
            baseClasses,
            `w-14 h-14 rounded-full ${currentColor.bg} ${currentColor.text} hover:scale-105`,
            className,
          )}
          ref={ref}
          disabled={disabled || loading}
          {...props}
        >
          {icon && <Icon name={icon} size="md" />}
        </button>
      );
    }

    // State change buttons
    if (variant === "state-default") {
      return (
        <button
          className={cn(
            baseClasses,
            "bg-white border border-gray-300 text-gray-700 hover:border-[#46E9D9] hover:text-[#46E9D9]",
            "h-16 px-8 text-base rounded-lg",
            fullWidth && "w-full",
            className,
          )}
          ref={ref}
          disabled={disabled || loading}
          {...props}
        >
          {children}
        </button>
      );
    }

    if (variant === "state-selected") {
      return (
        <button
          className={cn(
            baseClasses,
            "bg-[#46E9D9] text-[#001A32]",
            "h-16 px-8 text-base rounded-lg",
            fullWidth && "w-full",
            className,
          )}
          ref={ref}
          disabled={disabled || loading}
          {...props}
        >
          {children}
        </button>
      );
    }

    // Skill buttons
    if (variant === "skill-acquired") {
      return (
        <button
          className={cn(
            baseClasses,
            "bg-[#46E9D9] text-[#001A32] hover:bg-[#46E9D9]/90",
            "h-8 px-4 text-sm rounded-full",
            fullWidth && "w-full",
            className,
          )}
          ref={ref}
          disabled={disabled || loading}
          {...props}
        >
          {children}
        </button>
      );
    }

    if (variant === "skill-not-acquired") {
      return (
        <button
          className={cn(
            baseClasses,
            "bg-gray-200 text-gray-600 hover:bg-gray-300",
            "h-8 px-4 text-sm rounded-full",
            fullWidth && "w-full",
            className,
          )}
          ref={ref}
          disabled={disabled || loading}
          {...props}
        >
          {children}
        </button>
      );
    }

    // Back buttons
    if (variant === "back") {
      return (
        <button
          className={cn(
            baseClasses,
            "bg-white border border-gray-300 text-gray-700 hover:border-[#46E9D9] hover:text-[#46E9D9]",
            "h-10 px-4 text-sm rounded-lg",
            fullWidth && "w-full",
            className,
          )}
          ref={ref}
          disabled={disabled || loading}
          {...props}
        >
          <Icon name="chevron-left" size="sm" className="mr-2" />
          {children || "Back"}
        </button>
      );
    }

    if (variant === "back-circle") {
      return (
        <button
          className={cn(
            baseClasses,
            "w-12 h-12 rounded-full bg-white border-2 border-gray-300 text-gray-700 hover:border-[#46E9D9] hover:text-[#46E9D9]",
            className,
          )}
          ref={ref}
          disabled={disabled || loading}
          {...props}
        >
          <Icon name="chevron-left" size="md" />
        </button>
      );
    }

    if (variant === "back-gray") {
      return (
        <button
          className={cn(
            baseClasses,
            "bg-gray-500 text-white hover:bg-gray-600",
            "h-10 px-4 text-sm rounded-lg",
            fullWidth && "w-full",
            className,
          )}
          ref={ref}
          disabled={disabled || loading}
          {...props}
        >
          <Icon name="chevron-left" size="sm" className="mr-2" />
          {children || "Back"}
        </button>
      );
    }

    if (variant === "back-gray-circle") {
      return (
        <button
          className={cn(
            baseClasses,
            "w-12 h-12 rounded-full bg-[#CECECE] text-white hover:bg-[#BEBEBE] relative overflow-hidden",
            className,
          )}
          ref={ref}
          disabled={disabled || loading}
          {...props}
        >
          {/* Inner white ring */}
          <div className="absolute inset-1 rounded-full border-2 border-white"></div>
          <Icon name="chevron-left" size="md" />
        </button>
      );
    }

    if (variant === "back-gray-circle-glow") {
      return (
        <button
          className={cn(
            baseClasses,
            "w-12 h-12 rounded-full bg-[#CECECE] text-white relative",
            className,
          )}
          ref={ref}
          disabled={disabled || loading}
          {...props}
        >
          <Icon name="chevron-left" size="md" />
        </button>
      );
    }

    // Colored back circle buttons for career path dock
    if (variant === "back-green-circle") {
      return (
        <button
          className={cn(
            baseClasses,
            "w-12 h-12 rounded-full bg-[#9CBB8F] text-white hover:bg-[#8CAA7F] relative overflow-hidden",
            className,
          )}
          ref={ref}
          disabled={disabled || loading}
          {...props}
        >
          {/* Inner white ring */}
          <div className="absolute inset-1 rounded-full border-2 border-white"></div>
          <Icon name="chevron-left" size="md" />
        </button>
      );
    }

    if (variant === "back-blue-circle") {
      return (
        <button
          className={cn(
            baseClasses,
            "w-12 h-12 rounded-full bg-[#8CB5E1] text-white hover:bg-[#7CA5D1] relative overflow-hidden",
            className,
          )}
          ref={ref}
          disabled={disabled || loading}
          {...props}
        >
          {/* Inner white ring */}
          <div className="absolute inset-1 rounded-full border-2 border-white"></div>
          <Icon name="chevron-left" size="md" />
        </button>
      );
    }

    if (variant === "back-yellow-circle") {
      return (
        <button
          className={cn(
            baseClasses,
            "w-12 h-12 rounded-full bg-[#FFDD73] text-white hover:bg-[#EFCD63] relative overflow-hidden",
            className,
          )}
          ref={ref}
          disabled={disabled || loading}
          {...props}
        >
          {/* Inner white ring */}
          <div className="absolute inset-1 rounded-full border-2 border-white"></div>
          <Icon name="chevron-left" size="md" />
        </button>
      );
    }

    // Glow variants - no white border, with glow effect (for hover state)
    if (variant === "back-green-circle-glow") {
      return (
        <button
          className={cn(
            baseClasses,
            "w-12 h-12 rounded-full bg-[#9CBB8F] text-white relative",
            className,
          )}
          style={{ boxShadow: "0px 0px 8px 0px #9CBB8F" }}
          ref={ref}
          disabled={disabled || loading}
          {...props}
        >
          <Icon name="chevron-left" size="md" />
        </button>
      );
    }

    if (variant === "back-blue-circle-glow") {
      return (
        <button
          className={cn(
            baseClasses,
            "w-12 h-12 rounded-full bg-[#8CB5E1] text-white relative",
            className,
          )}
          style={{ boxShadow: "0px 0px 8px 0px #8CB5E1" }}
          ref={ref}
          disabled={disabled || loading}
          {...props}
        >
          <Icon name="chevron-left" size="md" />
        </button>
      );
    }

    if (variant === "back-yellow-circle-glow") {
      return (
        <button
          className={cn(
            baseClasses,
            "w-12 h-12 rounded-full bg-[#FFDD73] text-white relative",
            className,
          )}
          style={{ boxShadow: "0px 0px 8px 0px #FFDD73" }}
          ref={ref}
          disabled={disabled || loading}
          {...props}
        >
          <Icon name="chevron-left" size="md" />
        </button>
      );
    }

    // Pathway buttons - exact Figma specifications with white borders
    if (variant === "pathway-green") {
      return (
        <button
          className={cn(
            baseClasses,
            "w-14 h-14 rounded-full bg-[#9CBB8F] text-white hover:scale-105",
            className,
          )}
          ref={ref}
          disabled={disabled || loading}
          {...props}
        >
          <Icon name="arrow-up-right" size="md" />
        </button>
      );
    }

    if (variant === "pathway-blue") {
      return (
        <button
          className={cn(
            baseClasses,
            "w-14 h-14 rounded-full bg-[#8CB5E1] text-white hover:scale-105",
            className,
          )}
          ref={ref}
          disabled={disabled || loading}
          {...props}
        >
          <Icon name="arrow-left-right" size="md" />
        </button>
      );
    }

    if (variant === "pathway-yellow") {
      return (
        <button
          className={cn(
            baseClasses,
            "w-14 h-14 rounded-full bg-[#FFDD73] text-white hover:scale-105",
            className,
          )}
          ref={ref}
          disabled={disabled || loading}
          {...props}
        >
          <Icon name="shuffle" size="md" />
        </button>
      );
    }

    // White border pathway buttons with inner white ring
    if (variant === "pathway-green-white") {
      const sizeClasses = {
        xs: "w-8 h-8",
        sm: "w-10 h-10",
        md: "w-12 h-12",
        lg: "w-14 h-14",
        xl: "w-16 h-16",
      };

      return (
        <button
          className={cn(
            baseClasses,
            sizeClasses[size],
            "rounded-full bg-[#9CBB8F] text-white hover:scale-105 relative overflow-hidden",
            className,
          )}
          ref={ref}
          disabled={disabled || loading}
          {...props}
        >
          {/* Inner white ring */}
          <div className="absolute inset-1 rounded-full border-2 border-white"></div>
          <Icon name="arrow-up-right" size="md" />
        </button>
      );
    }

    if (variant === "pathway-blue-white") {
      const sizeClasses = {
        xs: "w-8 h-8",
        sm: "w-10 h-10",
        md: "w-12 h-12",
        lg: "w-14 h-14",
        xl: "w-16 h-16",
      };

      return (
        <button
          className={cn(
            baseClasses,
            sizeClasses[size],
            "rounded-full bg-[#8CB5E1] text-white hover:scale-105 relative overflow-hidden",
            className,
          )}
          ref={ref}
          disabled={disabled || loading}
          {...props}
        >
          {/* Inner white ring */}
          <div className="absolute inset-1 rounded-full border-2 border-white"></div>
          <Icon name="arrow-left-right" size="md" />
        </button>
      );
    }

    if (variant === "pathway-yellow-white") {
      const sizeClasses = {
        xs: "w-8 h-8",
        sm: "w-10 h-10",
        md: "w-12 h-12",
        lg: "w-14 h-14",
        xl: "w-16 h-16",
      };

      return (
        <button
          className={cn(
            baseClasses,
            sizeClasses[size],
            "rounded-full bg-[#FFDD73] text-white hover:scale-105 relative overflow-hidden",
            className,
          )}
          ref={ref}
          disabled={disabled || loading}
          {...props}
        >
          {/* Inner white ring */}
          <div className="absolute inset-1 rounded-full border-2 border-white"></div>
          <Icon name="shuffle" size="md" />
        </button>
      );
    }

    // White border regular buttons
    if (variant === "white-border-green") {
      return (
        <button
          className={cn(
            baseClasses,
            "bg-[#9CBB8F] text-[#001A32] hover:bg-[#9CBB8F]/90 border-2",
            sizes[size],
            fullWidth && "w-full",
            className,
          )}
          ref={ref}
          disabled={disabled || loading}
          {...props}
        >
          {loading && (
            <Icon
              name="loader-2"
              size={iconSizes[size]}
              className="mr-2 animate-spin"
            />
          )}
          {!loading && icon && iconPosition === "left" && (
            <Icon name={icon} size={iconSizes[size]} className="mr-2" />
          )}
          {children || "Button"}
          {!loading && icon && iconPosition === "right" && (
            <Icon name={icon} size={iconSizes[size]} className="ml-2" />
          )}
        </button>
      );
    }

    if (variant === "white-border-blue") {
      return (
        <button
          className={cn(
            baseClasses,
            "bg-[#8CB5E1] text-[#001A32] hover:bg-[#8CB5E1]/90",
            sizes[size],
            fullWidth && "w-full",
            className,
          )}
          ref={ref}
          disabled={disabled || loading}
          {...props}
        >
          {loading && (
            <Icon
              name="loader-2"
              size={iconSizes[size]}
              className="mr-2 animate-spin"
            />
          )}
          {!loading && icon && iconPosition === "left" && (
            <Icon name={icon} size={iconSizes[size]} className="mr-2" />
          )}
          {children || "Button"}
          {!loading && icon && iconPosition === "right" && (
            <Icon name={icon} size={iconSizes[size]} className="ml-2" />
          )}
        </button>
      );
    }

    if (variant === "white-border-orange") {
      return (
        <button
          className={cn(
            baseClasses,
            "bg-[#FFDD73] text-[#001A32] hover:bg-[#FFDD73]/90 ",
            sizes[size],
            fullWidth && "w-full",
            className,
          )}
          ref={ref}
          disabled={disabled || loading}
          {...props}
        >
          {loading && (
            <Icon
              name="loader-2"
              size={iconSizes[size]}
              className="mr-2 animate-spin"
            />
          )}
          {!loading && icon && iconPosition === "left" && (
            <Icon name={icon} size={iconSizes[size]} className="mr-2" />
          )}
          {children || "Button"}
          {!loading && icon && iconPosition === "right" && (
            <Icon name={icon} size={iconSizes[size]} className="ml-2" />
          )}
        </button>
      );
    }

    // Icon buttons
    if (variant === "bookmark") {
      return (
        <button
          className={cn(
            baseClasses,
            "w-8 h-8 rounded-full bg-gray-100 hover:bg-[#46E9D9] hover:text-[#001A32] text-gray-400",
            className,
          )}
          ref={ref}
          disabled={disabled || loading}
          {...props}
        >
          <Icon name="bookmark" size="sm" />
        </button>
      );
    }

    // Large CTA buttons
    if (variant === "sign-up") {
      return (
        <button
          className={cn(
            baseClasses,
            "bg-[#46E9D9] text-[#001A32] hover:bg-[#46E9D9]/90",
            "h-10 px-6 text-sm rounded-full",
            fullWidth && "w-full",
            className,
          )}
          ref={ref}
          disabled={disabled || loading}
          {...props}
        >
          {loading && (
            <Icon name="loader-2" size="sm" className="mr-2 animate-spin" />
          )}
          {!loading && icon && iconPosition === "left" && (
            <Icon name={icon} size="sm" className="mr-2" />
          )}
          {children || "Sign Up"}
          {!loading && icon && iconPosition === "right" && (
            <Icon name={icon} size="sm" className="ml-2" />
          )}
        </button>
      );
    }

    // Standard variants (fallback)
    const standardVariants = {
      primary:
        "bg-primary-teal text-white hover:bg-primary-teal/90 focus-visible:ring-primary-teal shadow-sm",
      secondary:
        "bg-primary-navy text-white hover:bg-primary-navy/90 focus-visible:ring-primary-navy shadow-sm",
      outline:
        "border-2 border-primary-teal text-primary-teal bg-transparent hover:bg-primary-teal hover:text-white focus-visible:ring-primary-teal",
      ghost:
        "text-primary-navy hover:bg-neutral-100 focus-visible:ring-primary-navy",
      destructive:
        "bg-semantic-error text-white hover:bg-semantic-error/90 focus-visible:ring-semantic-error shadow-sm",
    };

    return (
      <button
        className={cn(
          baseClasses,
          standardVariants[variant as keyof typeof standardVariants] ||
            standardVariants.primary,
          sizes[size],
          fullWidth && "w-full",
          className,
        )}
        ref={ref}
        disabled={disabled || loading}
        {...props}
      >
        {loading && (
          <Icon
            name="loader-2"
            size={iconSizes[size]}
            className="mr-2 animate-spin"
          />
        )}
        {!loading && icon && iconPosition === "left" && (
          <Icon name={icon} size={iconSizes[size]} className="mr-2" />
        )}
        {children}
        {!loading && icon && iconPosition === "right" && (
          <Icon name={icon} size={iconSizes[size]} className="ml-2" />
        )}
      </button>
    );
  },
);

Button.displayName = "Button";

export default Button;
