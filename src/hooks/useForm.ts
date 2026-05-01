// src/hooks/useForm.ts
"use client";

import { useState, useCallback, useRef } from "react";
import {
  validateForm,
  validateField,
  hasErrors,
  mergeErrors,
  normalizeApiErrors,
  type FieldErrors,
  type FormSchema,
} from "../lib/validation/validator";

type UseFormOptions<T extends Record<string, unknown>> = {
  initialValues: T;
  schema: FormSchema<T>;
  onSubmit: (values: T) => Promise<void> | void;
  validateOnChange?: boolean; // validate field on every keystroke
  validateOnBlur?: boolean; // validate field when it loses focus (default)
};

type UseFormReturn<T extends Record<string, unknown>> = {
  values: T;
  errors: FieldErrors;
  touched: Record<string, boolean>;
  isSubmitting: boolean;
  isDirty: boolean;
  formError: string | null;

  // Field handlers
  handleChange: (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => void;
  handleBlur: (
    e: React.FocusEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => void;
  setFieldValue: (field: keyof T, value: unknown) => void;
  setFieldError: (field: keyof T, error: string) => void;
  setErrors: (errors: FieldErrors) => void;
  setFormError: (message: string | null) => void;

  // Form handlers
  handleSubmit: (e: React.FormEvent) => Promise<void>;
  reset: () => void;

  // Helpers
  getFieldProps: (field: keyof T) => {
    name: string;
    value: unknown;
    onChange: (
      e: React.ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >,
    ) => void;
    onBlur: (
      e: React.FocusEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >,
    ) => void;
    "aria-invalid": boolean;
    "aria-describedby": string;
  };
  getErrorProps: (field: keyof T) => {
    id: string;
    role: "alert";
    children: string | undefined;
  };
};

export function useForm<T extends Record<string, unknown>>({
  initialValues,
  schema,
  onSubmit,
  validateOnChange = false,
  validateOnBlur = true,
}: UseFormOptions<T>): UseFormReturn<T> {
  const [values, setValues] = useState<T>(initialValues);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const initialValuesRef = useRef(initialValues);

  const isDirty =
    JSON.stringify(values) !== JSON.stringify(initialValuesRef.current);

  // ─── Validate single field ───────────────────────────────────────────────

  const validateSingleField = useCallback(
    (field: string, value: unknown) => {
      const rules = schema[field as keyof T];
      if (!rules) return;

      const error = validateField(field, value, rules);
      setErrors((prev) => {
        if (!error) {
          const { [field]: _, ...rest } = prev;
          return rest;
        }
        return { ...prev, [field]: error };
      });
    },
    [schema],
  );

  // ─── Handle input change ─────────────────────────────────────────────────

  const handleChange = useCallback(
    (
      e: React.ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >,
    ) => {
      const { name, value, type } = e.target;
      const newValue =
        type === "checkbox" ? (e.target as HTMLInputElement).checked : value;

      setValues((prev) => ({ ...prev, [name]: newValue }));

      if (validateOnChange || touched[name]) {
        validateSingleField(name, newValue);
      }
    },
    [validateOnChange, touched, validateSingleField],
  );

  // ─── Handle blur ─────────────────────────────────────────────────────────

  const handleBlur = useCallback(
    (
      e: React.FocusEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >,
    ) => {
      const { name, value } = e.target;

      // Only mark as touched on blur when we validate on blur; otherwise
      // errors are shown only after submit (when handleSubmit sets touched).
      if (validateOnBlur) {
        setTouched((prev) => ({ ...prev, [name]: true }));
        validateSingleField(name, value);
      }
    },
    [validateOnBlur, validateSingleField],
  );

  // ─── Programmatic field value setter ────────────────────────────────────

  const setFieldValue = useCallback(
    (field: keyof T, value: unknown) => {
      setValues((prev) => ({ ...prev, [field]: value }));
      if (touched[field as string]) {
        validateSingleField(field as string, value);
      }
    },
    [touched, validateSingleField],
  );

  // ─── Programmatic field error setter ────────────────────────────────────

  const setFieldError = useCallback((field: keyof T, error: string) => {
    setErrors((prev) => ({ ...prev, [field as string]: error }));
  }, []);

  // ─── Handle form submit ──────────────────────────────────────────────────

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      // Mark all fields as touched
      const allTouched = Object.keys(schema).reduce(
        (acc, key) => ({ ...acc, [key]: true }),
        {} as Record<string, boolean>,
      );
      setTouched(allTouched);

      // Validate all fields
      const formErrors = validateForm(values, schema);
      setErrors(formErrors);

      if (hasErrors(formErrors)) return;

      setFormError(null);
      setIsSubmitting(true);
      try {
        await onSubmit(values);
      } catch (err) {
        const apiErrors = normalizeApiErrors(err);
        const fieldErrors: FieldErrors = {};
        let globalMessage: string | null = null;
        for (const key of Object.keys(apiErrors)) {
          const v = apiErrors[key];
          if (key === "_form") {
            globalMessage = Array.isArray(v) ? (v[0] ?? null) : (v ?? null);
          } else {
            fieldErrors[key] = Array.isArray(v) ? (v[0] ?? "") : (v ?? "");
          }
        }
        setFormError(globalMessage);
        setErrors((prev) => mergeErrors(prev, fieldErrors));
      } finally {
        setIsSubmitting(false);
      }
    },
    [values, schema, onSubmit],
  );

  // ─── Reset form ──────────────────────────────────────────────────────────

  const reset = useCallback(() => {
    setValues(initialValuesRef.current);
    setErrors({});
    setFormError(null);
    setTouched({});
    setIsSubmitting(false);
  }, []);

  // ─── Convenience: spread directly onto <input> ───────────────────────────

  const getFieldProps = useCallback(
    (field: keyof T) => ({
      name: field as string,
      value: values[field] as string,
      onChange: handleChange,
      onBlur: handleBlur,
      "aria-invalid": !!(touched[field as string] && errors[field as string]),
      "aria-describedby": `${field as string}-error`,
    }),
    [values, handleChange, handleBlur, touched, errors],
  );

  // ─── Convenience: spread directly onto error element ────────────────────

  const getErrorProps = useCallback(
    (field: keyof T) => ({
      id: `${field as string}-error`,
      role: "alert" as const,
      children: touched[field as string] ? errors[field as string] : undefined,
    }),
    [touched, errors],
  );

  return {
    values,
    errors,
    touched,
    isSubmitting,
    isDirty,
    formError,
    handleChange,
    handleBlur,
    setFieldValue,
    setFieldError,
    setErrors,
    setFormError,
    handleSubmit,
    reset,
    getFieldProps,
    getErrorProps,
  };
}
