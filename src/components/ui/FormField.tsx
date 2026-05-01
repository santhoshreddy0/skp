// src/components/ui/FormField.tsx
"use client";

import * as React from "react";

// ─── Error message display ─────────────────────────────────────────────────

interface FormErrorProps {
  id?: string;
  error?: string;
  touched?: boolean;
  className?: string;
}

export const FormError = ({
  id,
  error,
  touched,
  className = "",
}: FormErrorProps) => {
  if (!touched || !error) return null;

  return (
    <p
      id={id}
      role="alert"
      className={`mt-1 text-[12px] font-medium font-[family-name:var(--font-be-vietnam-pro)] ${className || "text-red-500"}`.trim()}
    >
      {error}
    </p>
  );
};

// ─── Global form-level error (e.g. API / network) ───────────────────────────

interface FormGlobalErrorProps {
  message: string | null;
  className?: string;
}

export const FormGlobalError = ({
  message,
  className = "",
}: FormGlobalErrorProps) => {
  if (!message) return null;

  return (
    <p
      role="alert"
      className={`text-[13px] font-medium text-red-500 font-[family-name:var(--font-be-vietnam-pro)] ${className}`}
    >
      {message}
    </p>
  );
};

// ─── Generic field wrapper ─────────────────────────────────────────────────

interface FormFieldProps {
  label?: string;
  name: string;
  error?: string;
  touched?: boolean;
  required?: boolean;
  className?: string;
  errorClassName?: string;
  children: React.ReactNode;
}

export const FormField = ({
  label,
  name,
  error,
  touched,
  required,
  className = "",
  errorClassName = "",
  children,
}: FormFieldProps) => {
  const hasError = touched && !!error;

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label
          htmlFor={name}
          className="text-[14px] font-medium text-[#001A32] font-[family-name:var(--font-be-vietnam-pro)]"
        >
          {label}
          {required && (
            <span className="ml-1 text-red-500" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}

      {/* Wrap children to inject error state */}
      <div className={hasError ? "form-field-error" : ""}>{children}</div>

      <FormError
        id={`${name}-error`}
        error={error}
        touched={touched}
        className={errorClassName}
      />
    </div>
  );
};

// ─── Generic Input ─────────────────────────────────────────────────────────

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ hasError, className = "", ...props }, ref) => (
    <input
      ref={ref}
      className={`
        w-full h-[44px] px-4
        bg-white border rounded-[8px]
        text-[14px] font-medium text-[#001A32]
        font-[family-name:var(--font-be-vietnam-pro)]
        placeholder:text-[#363538]/40
        focus:outline-none focus:ring-0
        transition-colors
        ${
          hasError
            ? "border-red-400 bg-red-50/30"
            : "border-[#CBCBCB] hover:border-[#8A96A1]"
        }
        ${className}
      `}
      aria-invalid={hasError}
      aria-describedby={props.name ? `${props.name}-error` : undefined}
      {...props}
    />
  ),
);
Input.displayName = "Input";

// ─── Generic Textarea ──────────────────────────────────────────────────────

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  hasError?: boolean;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ hasError, className = "", ...props }, ref) => (
    <textarea
      ref={ref}
      className={`
      w-full px-4 py-3
      bg-white border rounded-[8px]
      text-[14px] font-medium text-[#001A32]
      font-[family-name:var(--font-be-vietnam-pro)]
      placeholder:text-[#363538]/40
      focus:outline-none focus:ring-0
      resize-none transition-colors
      ${
        hasError
          ? "border-red-400 bg-red-50/30"
          : "border-[#CBCBCB] hover:border-[#8A96A1]"
      }
      ${className}
    `}
      aria-invalid={hasError}
      aria-describedby={props.name ? `${props.name}-error` : undefined}
      {...props}
    />
  ),
);
Textarea.displayName = "Textarea";

// ─── Generic Select ────────────────────────────────────────────────────────

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  hasError?: boolean;
  options: { value: string; label: string }[];
  placeholder?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ hasError, options, placeholder, className = "", ...props }, ref) => (
    <select
      ref={ref}
      className={`
        w-full h-[44px] px-4
        bg-white border rounded-[8px]
        text-[14px] font-medium text-[#001A32]
        font-[family-name:var(--font-be-vietnam-pro)]
        focus:outline-none focus:ring-0
        transition-colors appearance-none cursor-pointer
        ${
          hasError
            ? "border-red-400 bg-red-50/30"
            : "border-[#CBCBCB] hover:border-[#8A96A1]"
        }
        ${className}
      `}
      aria-invalid={hasError}
      aria-describedby={props.name ? `${props.name}-error` : undefined}
      {...props}
    >
      {placeholder && (
        <option value="" disabled>
          {placeholder}
        </option>
      )}
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  ),
);
Select.displayName = "Select";
