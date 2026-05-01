# Test Structure

**Only applied to job updates page for now. Please update this file when centralizing test files for every page.**
This directory contains **only test setup and utilities** as per `architecture.md`.

## Test Organization Principle

**Unit tests should sit next to the code they test** (co-located).

## Structure Examples

### UI Components

```
src/components/ui/
├── JobUpdateCards.tsx
└── JobUpdateCards.test.tsx  ← Co-located test
```

### Feature Components

```
src/app/features/webapp/components/
├── job-updates.tsx
└── job-updates.test.tsx  ← Co-located test
```

### Utilities

```
src/lib/
├── utils.ts
└── utils.test.ts  ← Co-located test
```

### Hooks

```
src/lib/hooks/
├── useAuth.ts
└── useAuth.test.ts  ← Co-located test
```

### Services

```
src/services/
├── analytics.ts
└── analytics.test.ts  ← Co-located test
```

## What Goes in `src/tests/`

- `setupTests.ts` - Global test setup and mocks
- Test utilities and helpers shared across tests
- Mock factories and test fixtures

## What Does NOT Go in `src/tests/`

- ❌ Actual test files (they go next to the code)
- ❌ Feature-specific test utilities (co-locate with feature)
- ❌ Component-specific mocks (co-locate with component)

## Test File Naming

- Component tests: `ComponentName.test.tsx`
- Utility tests: `utilityName.test.ts`
- Hook tests: `useHookName.test.ts`
- Service tests: `serviceName.test.ts`

## Two Types of "Test" Files

### 1. Jest Unit/Component Tests (`.test.tsx`)

**Location:** Co-located with code (next to the component/file)
**Purpose:** Automated unit and component tests
**Example:**

```
src/app/features/webapp/components/
├── job-updates.tsx
└── job-updates.test.tsx  ← Jest test (co-located)
```

### 2. Design System Test Pages (`/design-system/*/test/page.tsx`)

**Location:** `src/app/design-system/{screen}/test/page.tsx`
**Purpose:** Visual/manual testing pages for browser verification
**Example:**

```
src/app/design-system/job-updates/
├── page.tsx              ← Index page
├── cards/
│   └── page.tsx          ← Component showcase
└── test/
    └── page.tsx          ← Visual test page (NOT a Jest test)
```

**Key Difference:**

- `.test.tsx` files = Automated Jest tests (run with `npm test`)
- `/design-system/*/test/page.tsx` = Visual test pages (view in browser at `/design-system/job-updates/test`) # Only applied to job updates page for now

## Example Test Structure

### Actual Test Files in Project

**UI Component Test:**

```typescript
// src/components/ui/JobUpdateCards.test.tsx
import { render, screen, fireEvent } from "@testing-library/react";
import { JobUpdateCard } from "./JobUpdateCards";

describe("JobUpdateCard Component", () => {
  it("renders match card with correct title", () => {
    render(<JobUpdateCard variant="match" updateTitle="Test Job" />);
    expect(screen.getByText("Test Job")).toBeInTheDocument();
  });
});
```

**Feature Component Test:**

```typescript
// src/app/features/webapp/components/job-updates.test.tsx
import { render, screen, fireEvent } from "@testing-library/react";
import JobUpdates from "./job-updates";

describe("JobUpdates Component", () => {
  it("renders the zero state title", () => {
    render(<JobUpdates />);
    expect(screen.getByText("Job Updates")).toBeInTheDocument();
  });
});
```

**Utility Test:**

```typescript
// src/lib/utils.test.ts
import { cn, formatDate, formatCurrency } from "./utils";

describe("cn utility", () => {
  it("merges class names correctly", () => {
    expect(cn("class1", "class2")).toBe("class1 class2");
  });
});
```

## Current Test Files

- ✅ `src/components/ui/JobUpdateCards.test.tsx` - JobUpdateCard component tests
- ✅ `src/app/features/webapp/components/job-updates.test.tsx` - JobUpdates feature tests
- ✅ `src/lib/utils.test.ts` - Utility function tests
