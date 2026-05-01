# Form validation & error handling

Use this stack for **generalized error handling** across all forms:

- **`rules.ts`** – Reusable validation rules and `PRESETS` (name, email, password, phone, url, required).
- **`validator.ts`** – `validateField`, `validateForm`, `mergeErrors`, `normalizeApiErrors` (API → field errors).
- **`useForm`** (from `@/hooks/useForm`) – One hook per form: values, errors, touched, `formError`, `handleSubmit`, `getFieldProps`, `getErrorProps`.
- **`FormField.tsx`** – `FormField`, `FormError`, `FormGlobalError`, `Input`, `Textarea`, `Select` with `hasError` and aria.

## Pattern for every form

1. Define **initial values** and a **schema** (field → rules).
2. Use **`useForm({ initialValues, schema, onSubmit })`**.
3. Render **`<FormField>`** + **`Input` / `Textarea` / `Select`** with `error`, `touched` from the hook.
4. Show **`FormGlobalError`** when `formError` is set (e.g. after API returns a generic message).
5. On submit, **API errors** are normalized and merged into `errors` (and `_form` → `formError`) automatically.

## API error shape

Backend can return:

- **Field errors:** `{ errors: { email: "Invalid email", password: "Too short" } }` or `{ response: { data: { errors: { ... } } } }`.
- **Global message:** `{ message: "Something went wrong" }` → shown via `formError` / `FormGlobalError`.

## Imports

```ts
import { useForm } from "@/hooks/useForm";
import {
  FormField,
  FormError,
  FormGlobalError,
  Input,
  Textarea,
  Select,
} from "@/components/ui/FormField";
import { PRESETS, validateForm, type FormSchema } from "@/lib/validation";
```
