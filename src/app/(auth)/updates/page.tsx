"use client";

import * as React from "react";
import { NavigationBar } from "../../features/webapp/components/nav-bar";
import JobUpdates from "../../features/webapp/job-updates/JobUpdates";

/**
 * Job Updates Page (Authenticated)
 *
 * Displays job updates for the authenticated user with statistics and job listings.
 * Uses the JobUpdates feature component which handles all job updates functionality.
 */
export default function UpdatesPage() {
  return (
    <div className="min-h-screen bg-[#FCFCFC]">
      <NavigationBar />
      {/* Main container - responsive padding and max-width */}
      <main className="relative w-full py-6 2k:py-8">
        <JobUpdates />
      </main>
    </div>
  );
}
