"use client";

import Link from "next/link";
import { Icon } from "@components/ui/Icon";

/**
 * Job Updates Design System Index
 *
 * Central hub for all Job Updates related design system pages.
 * Organized by screen/feature as per architecture guidelines.
 */
export default function JobUpdatesDesignSystemPage() {
  return (
    <div className="min-h-screen bg-background-primary p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-display-2 text-text-primary mb-4">
            Job Updates Design System
          </h1>
          <p className="text-body-lg text-text-secondary">
            Design system pages for the Job Updates screen and related
            components
          </p>
        </div>

        <div className="grid laptop:grid-cols-2 desktop:grid-cols-3 gap-6">
          <Link
            href="/design-system/job-updates/cards"
            className="p-6 bg-white border border-neutral-200 rounded-lg hover:shadow-md transition-shadow"
          >
            <div className="flex items-center gap-3 mb-3">
              <Icon name="layout-grid" size="md" />
              <h2 className="text-h5 text-text-primary">Job Update Cards</h2>
            </div>
            <p className="text-body-sm text-text-secondary">
              JobUpdateCard component variants (match and saved)
            </p>
          </Link>

          <Link
            href="/design-system/job-updates/test"
            className="p-6 bg-white border border-neutral-200 rounded-lg hover:shadow-md transition-shadow"
          >
            <div className="flex items-center gap-3 mb-3">
              <Icon name="test-tube" size="md" />
              <h2 className="text-h5 text-text-primary">Component Test</h2>
            </div>
            <p className="text-body-sm text-text-secondary">
              Test JobUpdates feature component in isolation
            </p>
          </Link>
        </div>
      </div>
    </div>
  );
}
