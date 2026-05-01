"use client";
import { useState } from "react";
import { cn } from "@lib/utils";
import { Icon } from "@components/ui/Icon";
import Button from "@components/ui/Button";
import { Animated } from "@components/ui/Animated";

interface NavigationItem {
  label: string;
  href: string;
  icon?: string;
  badge?: string;
  children?: NavigationItem[];
}

interface NavigationProps {
  items: NavigationItem[];
  className?: string;
  variant?: "horizontal" | "vertical" | "sidebar";
  size?: "sm" | "md" | "lg";
}

export function Navigation({
  items,
  className,
  variant = "horizontal",
  size = "md",
}: NavigationProps) {
  const [activeItem, setActiveItem] = useState<string>("");
  const [openDropdowns, setOpenDropdowns] = useState<Set<string>>(new Set());

  const toggleDropdown = (itemLabel: string) => {
    const newOpenDropdowns = new Set(openDropdowns);
    if (newOpenDropdowns.has(itemLabel)) {
      newOpenDropdowns.delete(itemLabel);
    } else {
      newOpenDropdowns.add(itemLabel);
    }
    setOpenDropdowns(newOpenDropdowns);
  };

  const baseClasses = "flex items-center space-x-1";

  const variants = {
    horizontal: "flex-row",
    vertical: "flex-col space-x-0 space-y-1",
    sidebar: "flex-col space-x-0 space-y-2",
  };

  const sizes = {
    sm: "text-sm",
    md: "text-base",
    lg: "text-lg",
  };

  const renderNavigationItem = (item: NavigationItem, level = 0) => {
    const hasChildren = item.children && item.children.length > 0;
    const isActive = activeItem === item.href;
    const isDropdownOpen = openDropdowns.has(item.label);

    return (
      <div key={item.label} className="relative">
        <button
          onClick={() => {
            if (hasChildren) {
              toggleDropdown(item.label);
            } else {
              setActiveItem(item.href);
            }
          }}
          className={cn(
            "flex items-center justify-between w-full px-3 py-2 rounded-lg transition-all duration-200",
            "hover:bg-neutral-100 focus:outline-none focus:ring-2 focus:ring-primary-teal focus:ring-offset-2",
            isActive && "bg-primary-teal text-white",
            !isActive && "text-text-primary hover:text-primary-teal",
            level > 0 && "ml-4",
            sizes[size],
          )}
        >
          <div className="flex items-center space-x-2">
            {item.icon && (
              <Icon
                name={item.icon}
                size="sm"
                className={isActive ? "text-white" : "text-neutral-500"}
              />
            )}
            <span>{item.label}</span>
            {item.badge && (
              <span
                className={cn(
                  "px-2 py-0.5 text-xs rounded-full",
                  isActive
                    ? "bg-white/20 text-white"
                    : "bg-primary-teal text-white",
                )}
              >
                {item.badge}
              </span>
            )}
          </div>
          {hasChildren && (
            <Icon
              name="chevron-down"
              size="sm"
              className={cn(
                "transition-transform duration-200",
                isDropdownOpen && "rotate-180",
                isActive ? "text-white" : "text-neutral-500",
              )}
            />
          )}
        </button>

        {hasChildren && isDropdownOpen && (
          <Animated animation="fadeIn" className="mt-1 ml-4 space-y-1">
            {item.children?.map((child) =>
              renderNavigationItem(child, level + 1),
            )}
          </Animated>
        )}
      </div>
    );
  };

  return (
    <nav className={cn(baseClasses, variants[variant], className)}>
      {items.map((item) => renderNavigationItem(item))}
    </nav>
  );
}

// Breadcrumb component
interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  className?: string;
}

export function Breadcrumb({ items, className }: BreadcrumbProps) {
  return (
    <nav className={cn("flex items-center space-x-2 text-sm", className)}>
      {items.map((item, index) => (
        <div key={index} className="flex items-center">
          {index > 0 && (
            <Icon
              name="chevron-right"
              size="xs"
              className="mx-2 text-neutral-400"
            />
          )}
          {item.href ? (
            <a
              href={item.href}
              className="text-primary-teal hover:text-primary-teal/80 transition-colors"
            >
              {item.label}
            </a>
          ) : (
            <span className="text-text-tertiary">{item.label}</span>
          )}
        </div>
      ))}
    </nav>
  );
}

// Pagination component
interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
  showFirstLast?: boolean;
  maxVisiblePages?: number;
}

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  className,
  showFirstLast = true,
  maxVisiblePages = 5,
}: PaginationProps) {
  const getVisiblePages = () => {
    const pages: (number | string)[] = [];
    const half = Math.floor(maxVisiblePages / 2);

    let start = Math.max(1, currentPage - half);
    let end = Math.min(totalPages, currentPage + half);

    if (end - start + 1 < maxVisiblePages) {
      if (start === 1) {
        end = Math.min(totalPages, start + maxVisiblePages - 1);
      } else {
        start = Math.max(1, end - maxVisiblePages + 1);
      }
    }

    if (start > 1) {
      pages.push(1);
      if (start > 2) {
        pages.push("...");
      }
    }

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    if (end < totalPages) {
      if (end < totalPages - 1) {
        pages.push("...");
      }
      pages.push(totalPages);
    }

    return pages;
  };

  return (
    <div
      className={cn("flex items-center justify-center space-x-2", className)}
    >
      {showFirstLast && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(1)}
          disabled={currentPage === 1}
          icon="chevron-left"
          iconPosition="left"
        >
          First
        </Button>
      )}

      <Button
        variant="outline"
        size="sm"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        icon="chevron-left"
      />

      {getVisiblePages().map((page, index) => (
        <div key={index}>
          {typeof page === "number" ? (
            <Button
              variant={currentPage === page ? "primary" : "outline"}
              size="sm"
              onClick={() => onPageChange(page)}
            >
              {page}
            </Button>
          ) : (
            <span className="px-3 py-2 text-sm text-text-tertiary">...</span>
          )}
        </div>
      ))}

      <Button
        variant="outline"
        size="sm"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        icon="chevron-right"
      />

      {showFirstLast && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(totalPages)}
          disabled={currentPage === totalPages}
          icon="chevron-right"
          iconPosition="right"
        >
          Last
        </Button>
      )}
    </div>
  );
}
