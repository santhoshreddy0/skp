/**
 * Test Setup File
 *
 * This file is run before each test file.
 * Use it to configure test environment, mocks, and global test utilities.
 *
 * Location: src/tests/setupTests.ts (as per architecture.md)
 *
 * Note: Actual test files should be co-located with the code they test:
 * - src/components/ui/Button.tsx → src/components/ui/Button.test.tsx
 * - src/app/features/webapp/components/job-updates.tsx → src/app/features/webapp/components/job-updates.test.tsx
 * - src/lib/utils.ts → src/lib/utils.test.ts
 */

// Import testing library matchers
import "@testing-library/jest-dom";

// Mock Next.js router
jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    prefetch: jest.fn(),
    back: jest.fn(),
    forward: jest.fn(),
    refresh: jest.fn(),
  }),
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams(),
}));

// Mock window.matchMedia
Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: jest.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

// Mock IntersectionObserver
global.IntersectionObserver = class IntersectionObserver {
  constructor() {}
  disconnect() {}
  observe() {}
  takeRecords() {
    return [];
  }
  unobserve() {}
} as unknown as typeof IntersectionObserver;

// Add any other global test setup here
