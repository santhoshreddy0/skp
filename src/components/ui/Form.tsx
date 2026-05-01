"use client";
import {
  HTMLAttributes,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
  InputHTMLAttributes,
  forwardRef,
  ReactNode,
} from "react";
import { cn } from "@lib/utils";
import { Icon } from "./Icon";

interface FormProps {
  children: ReactNode;
  onSubmit?: (data: FormData) => void;
  className?: string;
}

export function Form({ children, onSubmit, className, ...props }: FormProps) {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (onSubmit) {
      const formData = new FormData(e.currentTarget);
      onSubmit(formData);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={cn("space-y-6", className)}
      {...props}
    >
      {children}
    </form>
  );
}

// Form Field wrapper
interface FormFieldProps {
  label?: string;
  error?: string;
  helperText?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}

export function FormField({
  label,
  error,
  helperText,
  required,
  children,
  className,
}: FormFieldProps) {
  return (
    <div className={cn("space-y-2", className)}>
      {label && (
        <label className="block text-sm font-medium text-text-primary">
          {label}
          {required && <span className="text-error ml-1">*</span>}
        </label>
      )}
      {children}
      {error && (
        <p className="text-sm text-error flex items-center">
          <Icon name="alert-circle" size="xs" className="mr-1" />
          {error}
        </p>
      )}
      {helperText && !error && (
        <p className="text-sm text-text-tertiary">{helperText}</p>
      )}
    </div>
  );
}

// Select component
interface SelectProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "size"> {
  options: { value: string; label: string; disabled?: boolean }[];
  placeholder?: string;
  size?: "sm" | "md" | "lg";
  variant?: "default" | "filled" | "outlined";
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      className = "",
      options,
      placeholder,
      size = "md",
      variant = "default",
      ...props
    },
    ref,
  ) => {
    const baseClasses =
      "w-full rounded-lg transition-all duration-200 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed appearance-none";

    const variants = {
      default:
        "border border-neutral-300 bg-white focus:border-primary-teal focus:ring-2 focus:ring-primary-teal/20",
      filled:
        "border-0 bg-neutral-100 focus:bg-white focus:ring-2 focus:ring-primary-teal/20",
      outlined:
        "border-2 border-neutral-300 bg-transparent focus:border-primary-teal focus:ring-2 focus:ring-primary-teal/20",
    };

    const sizes = {
      sm: "h-8 px-3 text-sm",
      md: "h-10 px-4 text-sm",
      lg: "h-12 px-4 text-base",
    };

    return (
      <div className="relative">
        <select
          ref={ref}
          className={cn(
            baseClasses,
            variants[variant],
            sizes[size],
            "pr-10",
            className,
          )}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((option) => (
            <option
              key={option.value}
              value={option.value}
              disabled={option.disabled}
            >
              {option.label}
            </option>
          ))}
        </select>
        <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
          <Icon name="chevron-down" size="sm" className="text-neutral-500" />
        </div>
      </div>
    );
  },
);

Select.displayName = "Select";

// Textarea component
interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
  resize?: "none" | "vertical" | "horizontal" | "both";
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      className = "",
      label,
      error,
      helperText,
      resize = "vertical",
      rows = 4,
      ...props
    },
    ref,
  ) => {
    const baseClasses =
      "w-full transition-all duration-200 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed border border-neutral-300 bg-white focus:border-primary-teal focus:ring-2 focus:ring-primary-teal/20 rounded-lg px-4 py-3";

    const resizeClasses = {
      none: "resize-none",
      vertical: "resize-y",
      horizontal: "resize-x",
      both: "resize",
    };

    return (
      <div className="space-y-2">
        {label && (
          <label className="block text-sm font-medium text-text-primary">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          rows={rows}
          className={cn(
            baseClasses,
            resizeClasses[resize],
            error && "border-error focus:border-error focus:ring-error/20",
            className,
          )}
          {...props}
        />
        {error && (
          <p className="text-sm text-error flex items-center">
            <Icon name="alert-circle" size="xs" className="mr-1" />
            {error}
          </p>
        )}
        {helperText && !error && (
          <p className="text-sm text-text-tertiary">{helperText}</p>
        )}
      </div>
    );
  },
);

Textarea.displayName = "Textarea";

// Checkbox component
interface CheckboxProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  label?: string;
  error?: string;
  helperText?: string;
  size?: "sm" | "md" | "lg";
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  (
    { className = "", label, error, helperText, size = "md", ...props },
    ref,
  ) => {
    const sizes = {
      sm: "h-4 w-4",
      md: "h-5 w-5",
      lg: "h-6 w-6",
    };

    return (
      <div className="space-y-2">
        <label className="flex items-center space-x-3 cursor-pointer">
          <input
            ref={ref}
            type="checkbox"
            className={cn(
              "rounded border-neutral-300 text-primary-teal focus:ring-primary-teal focus:ring-2",
              sizes[size],
              error && "border-error focus:ring-error",
              className,
            )}
            {...props}
          />
          {label && (
            <span className="text-sm font-medium text-text-primary">
              {label}
            </span>
          )}
        </label>
        {error && (
          <p className="text-sm text-error flex items-center">
            <Icon name="alert-circle" size="xs" className="mr-1" />
            {error}
          </p>
        )}
        {helperText && !error && (
          <p className="text-sm text-text-tertiary">{helperText}</p>
        )}
      </div>
    );
  },
);

Checkbox.displayName = "Checkbox";

// Radio component
interface RadioProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  label?: string;
  error?: string;
  helperText?: string;
  size?: "sm" | "md" | "lg";
}

export const Radio = forwardRef<HTMLInputElement, RadioProps>(
  (
    { className = "", label, error, helperText, size = "md", ...props },
    ref,
  ) => {
    const sizes = {
      sm: "h-4 w-4",
      md: "h-5 w-5",
      lg: "h-6 w-6",
    };

    return (
      <div className="space-y-2">
        <label className="flex items-center space-x-3 cursor-pointer">
          <input
            ref={ref}
            type="radio"
            className={cn(
              "border-neutral-300 text-primary-teal focus:ring-primary-teal focus:ring-2",
              sizes[size],
              error && "border-error focus:ring-error",
              className,
            )}
            {...props}
          />
          {label && (
            <span className="text-sm font-medium text-text-primary">
              {label}
            </span>
          )}
        </label>
        {error && (
          <p className="text-sm text-error flex items-center">
            <Icon name="alert-circle" size="xs" className="mr-1" />
            {error}
          </p>
        )}
        {helperText && !error && (
          <p className="text-sm text-text-tertiary">{helperText}</p>
        )}
      </div>
    );
  },
);

Radio.displayName = "Radio";

// Switch component
interface SwitchProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  label?: string;
  error?: string;
  helperText?: string;
  size?: "sm" | "md" | "lg";
}

export const Switch = forwardRef<HTMLInputElement, SwitchProps>(
  ({ label, error, helperText, size = "md", ...props }, ref) => {
    const sizes = {
      sm: "h-5 w-9",
      md: "h-6 w-11",
      lg: "h-7 w-12",
    };

    const thumbSizes = {
      sm: "h-4 w-4",
      md: "h-5 w-5",
      lg: "h-6 w-6",
    };

    return (
      <div className="space-y-2">
        <label className="flex items-center space-x-3 cursor-pointer">
          <div className="relative">
            <input ref={ref} type="checkbox" className="sr-only" {...props} />
            <div
              className={cn(
                "relative rounded-full transition-colors duration-200",
                sizes[size],
                "bg-neutral-300 peer-checked:bg-primary-teal",
              )}
            >
              <div
                className={cn(
                  "absolute top-0.5 left-0.5 bg-white rounded-full transition-transform duration-200",
                  thumbSizes[size],
                  "peer-checked:translate-x-5",
                )}
              />
            </div>
          </div>
          {label && (
            <span className="text-sm font-medium text-text-primary">
              {label}
            </span>
          )}
        </label>
        {error && (
          <p className="text-sm text-error flex items-center">
            <Icon name="alert-circle" size="xs" className="mr-1" />
            {error}
          </p>
        )}
        {helperText && !error && (
          <p className="text-sm text-text-tertiary">{helperText}</p>
        )}
      </div>
    );
  },
);

Switch.displayName = "Switch";
