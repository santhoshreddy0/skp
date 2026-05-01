"use client";
import { ReactNode } from "react";
import { cn } from "@lib/utils";
import { Icon } from "./Icon";
import { Animated } from "./Animated";

// Table component
interface TableColumn<T = Record<string, unknown>> {
  key: string;
  label: string;
  render?: (value: unknown, item: T) => ReactNode;
  sortable?: boolean;
  width?: string;
}

interface TableProps<T = Record<string, unknown>> {
  data: T[];
  columns: TableColumn<T>[];
  className?: string;
  striped?: boolean;
  hover?: boolean;
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  emptyMessage?: string;
}

export function Table<T = Record<string, unknown>>({
  data,
  columns,
  className,
  striped = true,
  hover = true,
  size = "md",
  loading = false,
  emptyMessage = "No data available",
}: TableProps<T>) {
  const sizes = {
    sm: "text-sm",
    md: "text-base",
    lg: "text-lg",
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-teal"></div>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="text-center py-8">
        <Icon
          name="inbox"
          size="lg"
          className="mx-auto text-neutral-400 mb-4"
        />
        <p className="text-text-tertiary">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className={cn("overflow-x-auto", className)}>
      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b border-neutral-200">
            {columns.map((column) => (
              <th
                key={column.key}
                className={cn(
                  "px-4 py-3 text-left font-semibold text-text-primary",
                  sizes[size],
                  column.width && `w-${column.width}`,
                )}
              >
                {column.label}
                {column.sortable && (
                  <Icon name="chevron-up" size="xs" className="ml-1 inline" />
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((item, index) => (
            <tr
              key={index}
              className={cn(
                "border-b border-neutral-100",
                striped && index % 2 === 0 && "bg-neutral-50",
                hover && "hover:bg-neutral-100",
              )}
            >
              {columns.map((column) => (
                <td key={column.key} className={cn("px-4 py-3", sizes[size])}>
                  {column.render
                    ? column.render(
                        (item as Record<string, unknown>)[column.key],
                        item,
                      )
                    : String(
                        (item as Record<string, unknown>)[column.key] || "",
                      )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Stats component
interface StatItem {
  label: string;
  value: string | number;
  change?: {
    value: number;
    type: "increase" | "decrease" | "neutral";
  };
  icon?: string;
}

interface StatsProps {
  stats: StatItem[];
  className?: string;
  columns?: 1 | 2 | 3 | 4;
}

export function Stats({ stats, className, columns = 4 }: StatsProps) {
  const gridCols = {
    1: "grid-cols-1",
    2: "grid-cols-2",
    3: "grid-cols-3",
    4: "grid-cols-4",
  };

  return (
    <div className={cn("grid gap-6", gridCols[columns], className)}>
      {stats.map((stat, index) => (
        <Animated key={index} animation="fadeIn" delay={index * 0.1}>
          <div className="bg-white rounded-lg border border-neutral-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-text-tertiary">
                  {stat.label}
                </p>
                <p className="text-2xl font-bold text-text-primary">
                  {stat.value}
                </p>
              </div>
              {stat.icon && (
                <div className="h-12 w-12 bg-primary-teal/10 rounded-lg flex items-center justify-center">
                  <Icon
                    name={stat.icon}
                    size="md"
                    className="text-primary-teal"
                  />
                </div>
              )}
            </div>
            {stat.change && (
              <div className="mt-4 flex items-center">
                <Icon
                  name={
                    stat.change.type === "increase"
                      ? "trending-up"
                      : "trending-down"
                  }
                  size="sm"
                  className={cn(
                    "mr-1",
                    stat.change.type === "increase"
                      ? "text-success"
                      : "text-error",
                  )}
                />
                <span
                  className={cn(
                    "text-sm font-medium",
                    stat.change.type === "increase"
                      ? "text-success"
                      : "text-error",
                  )}
                >
                  {stat.change.value > 0 ? "+" : ""}
                  {stat.change.value}%
                </span>
                <span className="text-sm text-text-tertiary ml-1">
                  vs last period
                </span>
              </div>
            )}
          </div>
        </Animated>
      ))}
    </div>
  );
}

// Progress component
interface ProgressProps {
  value: number;
  max?: number;
  size?: "sm" | "md" | "lg";
  variant?: "default" | "success" | "warning" | "error";
  showLabel?: boolean;
  className?: string;
}

export function Progress({
  value,
  max = 100,
  size = "md",
  variant = "default",
  showLabel = true,
  className,
}: ProgressProps) {
  const percentage = Math.min((value / max) * 100, 100);

  const sizes = {
    sm: "h-2",
    md: "h-3",
    lg: "h-4",
  };

  const variants = {
    default: "bg-primary-teal",
    success: "bg-success",
    warning: "bg-warning",
    error: "bg-error",
  };

  return (
    <div className={cn("space-y-2", className)}>
      {showLabel && (
        <div className="flex justify-between text-sm">
          <span className="text-text-primary">Progress</span>
          <span className="text-text-secondary">{Math.round(percentage)}%</span>
        </div>
      )}
      <div
        className={cn(
          "w-full bg-neutral-200 rounded-full overflow-hidden",
          sizes[size],
        )}
      >
        <div
          className={cn(
            "h-full transition-all duration-500 ease-out",
            variants[variant],
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

// Timeline component
interface TimelineItem {
  title: string;
  description?: string;
  date: string;
  status?: "completed" | "current" | "upcoming";
  icon?: string;
}

interface TimelineProps {
  items: TimelineItem[];
  className?: string;
}

export function Timeline({ items, className }: TimelineProps) {
  const statusColors = {
    completed: "bg-success",
    current: "bg-primary-teal",
    upcoming: "bg-neutral-300",
  };

  return (
    <div className={cn("space-y-6", className)}>
      {items.map((item, index) => (
        <Animated
          key={index}
          animation="slideIn"
          direction="left"
          delay={index * 0.1}
        >
          <div className="flex items-start space-x-4">
            <div className="flex-shrink-0">
              <div
                className={cn(
                  "h-8 w-8 rounded-full flex items-center justify-center",
                  statusColors[item.status || "upcoming"],
                )}
              >
                {item.icon ? (
                  <Icon name={item.icon} size="sm" className="text-white" />
                ) : (
                  <span className="text-white text-sm font-bold">
                    {index + 1}
                  </span>
                )}
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-medium text-text-primary">
                  {item.title}
                </h4>
                <span className="text-sm text-text-tertiary">{item.date}</span>
              </div>
              {item.description && (
                <p className="text-sm text-text-secondary mt-1">
                  {item.description}
                </p>
              )}
            </div>
          </div>
        </Animated>
      ))}
    </div>
  );
}

// Alert component
interface AlertProps {
  title?: string;
  description?: string;
  variant?: "default" | "success" | "warning" | "error" | "info";
  icon?: string;
  className?: string;
  onClose?: () => void;
}

export function Alert({
  title,
  description,
  variant = "default",
  icon,
  className,
  onClose,
}: AlertProps) {
  const variants = {
    default: "bg-neutral-50 border-neutral-200 text-text-primary",
    success: "bg-success/10 border-success/20 text-success",
    warning: "bg-warning/10 border-warning/20 text-warning",
    error: "bg-error/10 border-error/20 text-error",
    info: "bg-info/10 border-info/20 text-info",
  };

  const defaultIcons = {
    default: "info",
    success: "check-circle",
    warning: "alert-triangle",
    error: "x-circle",
    info: "info",
  };

  return (
    <div className={cn("rounded-lg border p-4", variants[variant], className)}>
      <div className="flex items-start">
        <div className="flex-shrink-0">
          <Icon
            name={icon || defaultIcons[variant]}
            size="md"
            className="text-current"
          />
        </div>
        <div className="ml-3 flex-1">
          {title && <h4 className="text-sm font-medium">{title}</h4>}
          {description && (
            <p className={cn("text-sm", title && "mt-1")}>{description}</p>
          )}
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="ml-3 flex-shrink-0 text-current hover:opacity-75"
          >
            <Icon name="x" size="sm" />
          </button>
        )}
      </div>
    </div>
  );
}
