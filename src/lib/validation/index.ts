// src/lib/validation/index.ts
// Barrel for validation: rules, validator, and messages

export {
  required,
  minLength,
  maxLength,
  email,
  phone,
  url,
  numeric,
  minValue,
  maxValue,
  pattern,
  matches,
  custom,
  PRESETS,
} from "./rules";
export type { ValidationRule, FieldRules } from "./rules";

export {
  validateField,
  validateForm,
  hasErrors,
  mergeErrors,
  humanize,
  normalizeApiErrors,
} from "./validator";
export type { FieldErrors, FormSchema, NormalizedApiErrors } from "./validator";

export { MESSAGES } from "./messages";
