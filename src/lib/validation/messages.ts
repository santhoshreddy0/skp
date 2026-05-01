// src/lib/validation/messages.ts
// Shared validation messages for consistent copy across forms

export const MESSAGES = {
  required: (field: string) => `${field} is required`,
  email: (field: string) => `${field} must be a valid email address`,
  minLength: (min: number) => `Must be at least ${min} characters`,
  maxLength: (max: number) => `Must be at most ${max} characters`,
  genericError: "Something went wrong. Please try again.",
  networkError: "Network error. Please check your connection and try again.",
} as const;
