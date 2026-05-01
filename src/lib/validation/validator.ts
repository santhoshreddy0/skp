// src/lib/validation/validator.ts

import type { FieldRules, ValidationRule } from "./rules";

export type FieldErrors = Record<string, string>;

// export type FormSchema<T extends Record<string, unknown>> = {
//   [K in keyof T]?: FieldRules;
// };
export type FormSchema<T extends Record<string, unknown>> = {
  [K in keyof T]?: readonly ValidationRule[];
};

// ─── Humanize field name (camelCase → "Camel Case") ───────────────────────

export const humanize = (field: string): string =>
  field
    .replace(/([A-Z])/g, " $1")
    .replace(/_/g, " ")
    .replace(/^\s/, "")
    .split(" ")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");

// ─── Resolve message string ────────────────────────────────────────────────

const resolveMessage = (rule: ValidationRule, fieldName: string): string => {
  const label = humanize(fieldName);
  return typeof rule.message === "function"
    ? rule.message(label)
    : rule.message;
};

// ─── Validate a single field ───────────────────────────────────────────────

export const validateField = (
  fieldName: string,
  value: unknown,
  rules: readonly ValidationRule[],
): string | null => {
  for (const rule of rules) {
    if (!rule.validate(value)) {
      return resolveMessage(rule, fieldName);
    }
  }
  return null;
};

// ─── Validate an entire form ───────────────────────────────────────────────

export const validateForm = <T extends Record<string, unknown>>(
  values: T,
  schema: FormSchema<T>,
): FieldErrors => {
  const errors: FieldErrors = {};

  for (const field in schema) {
    const rules = schema[field];
    if (!rules) continue;

    const error = validateField(field, values[field], rules);
    if (error) {
      errors[field] = error;
    }
  }

  return errors;
};

// ─── Check if form has errors ──────────────────────────────────────────────

export const hasErrors = (errors: FieldErrors): boolean =>
  Object.keys(errors).length > 0;

// ─── Merge server errors with client errors ────────────────────────────────

export const mergeErrors = (
  clientErrors: FieldErrors,
  serverErrors: Record<string, string | string[]>,
): FieldErrors => {
  const merged = { ...clientErrors };

  for (const field in serverErrors) {
    const serverError = serverErrors[field];
    if (Array.isArray(serverError)) {
      merged[field] = typeof serverError[0] === "string" ? serverError[0] : "";
    } else {
      merged[field] = typeof serverError === "string" ? serverError : "";
    }
  }

  return merged;
};

// ─── Normalize API/backend error into field errors ──────────────────────────
// Handles common shapes: { errors: { field: string | string[] } },
// { response: { data: { errors } } }, { message: string } (as _form).

export type NormalizedApiErrors = Record<string, string | string[]>;

export function normalizeApiErrors(err: unknown): NormalizedApiErrors {
  const out: NormalizedApiErrors = {};

  if (err === null || err === undefined) return out;

  const obj = typeof err === "object" ? (err as Record<string, unknown>) : null;
  if (!obj) return out;

  // Axios-style: error.response.data.errors or error.response.data
  const data =
    (obj.response as Record<string, unknown> | undefined)?.data ?? obj;
  const dataObj =
    data && typeof data === "object" ? (data as Record<string, unknown>) : null;

  if (
    dataObj?.errors &&
    typeof dataObj.errors === "object" &&
    !Array.isArray(dataObj.errors)
  ) {
    const errors = dataObj.errors as Record<string, string | string[]>;
    for (const key of Object.keys(errors)) {
      const v = errors[key];
      if (typeof v === "string") out[key] = v;
      else if (Array.isArray(v)) out[key] = v;
    }
  }

  // Single message (e.g. 500 or network): expose as _form for global display
  if (
    Object.keys(out).length === 0 &&
    dataObj?.message &&
    typeof dataObj.message === "string"
  ) {
    out._form = dataObj.message;
  }
  if (
    Object.keys(out).length === 0 &&
    obj.message &&
    typeof obj.message === "string"
  ) {
    out._form = obj.message;
  }

  return out;
}
