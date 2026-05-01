// src/lib/validation/rules.ts

export type ValidationRule = {
  validate: (value: unknown) => boolean;
  message: string | ((field: string) => string);
};

export type FieldRules = ValidationRule[];

// ─── Core Rules ────────────────────────────────────────────────────────────

export const required: ValidationRule = {
  validate: (value) => {
    if (value === null || value === undefined) return false;
    if (typeof value === "string") return value.trim().length > 0;
    if (Array.isArray(value)) return value.length > 0;
    return true;
  },
  message: (field) => `${field} is required`,
};

export const minLength = (min: number): ValidationRule => ({
  validate: (value) => typeof value === "string" && value.trim().length >= min,
  message: (field) => `${field} must be at least ${min} characters`,
});

export const maxLength = (max: number): ValidationRule => ({
  validate: (value) => typeof value === "string" && value.trim().length <= max,
  message: (field) => `${field} must be at most ${max} characters`,
});

export const email: ValidationRule = {
  validate: (value) =>
    typeof value === "string" &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()),
  message: (field) => `${field} must be a valid email address`,
};

export const phone: ValidationRule = {
  validate: (value) =>
    typeof value === "string" &&
    /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/.test(
      value.replace(/\s/g, ""),
    ),
  message: (field) => `${field} must be a valid phone number`,
};

export const url: ValidationRule = {
  validate: (value) => {
    if (typeof value !== "string") return false;
    try {
      new URL(value);
      return true;
    } catch {
      return false;
    }
  },
  message: (field) => `${field} must be a valid URL`,
};

export const numeric: ValidationRule = {
  validate: (value) => typeof value === "string" && /^\d+$/.test(value.trim()),
  message: (field) => `${field} must contain only numbers`,
};

export const minValue = (min: number): ValidationRule => ({
  validate: (value) => Number(value) >= min,
  message: (field) => `${field} must be at least ${min}`,
});

export const maxValue = (max: number): ValidationRule => ({
  validate: (value) => Number(value) <= max,
  message: (field) => `${field} must be at most ${max}`,
});

export const pattern = (regex: RegExp, msg: string): ValidationRule => ({
  validate: (value) => typeof value === "string" && regex.test(value.trim()),
  message: msg,
});

export const matches = (
  fieldToMatch: string,
  values: Record<string, unknown>,
): ValidationRule => ({
  validate: (value) => value === values[fieldToMatch],
  message: (field) => `${field} does not match`,
});

export const custom = (
  fn: (value: unknown) => boolean,
  msg: string | ((field: string) => string),
): ValidationRule => ({
  validate: fn,
  message: msg,
});

// ─── Rule Presets ──────────────────────────────────────────────────────────

/** Full name: letters (any language), spaces, hyphen, apostrophe, period only — no digits */
const fullNameLettersOnly = pattern(
  /^[\p{L}\s\-'.]+$/u,
  "Full name can only contain letters and spaces",
);

export const PRESETS = {
  name: [required, minLength(2), maxLength(50)],
  /** Full name for signup: letters and spaces only (no numbers) */
  fullName: [required, minLength(2), maxLength(50), fullNameLettersOnly],
  email: [required, email],
  password: [required, minLength(8)],
  phone: [required, phone],
  url: [required, url],
  required: [required],
} as const;
