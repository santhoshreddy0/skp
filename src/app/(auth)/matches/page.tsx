"use client";
import * as React from "react";
import { useSearchParams } from "next/navigation";
import { NavigationBar } from "../../features/webapp/components/nav-bar";
import { PromptFlow } from "../../features/webapp/components/prompt-flow";
import JobMatches from "../../features/webapp/components/job-matches";
import { InternalMobilityToggle } from "../../features/webapp/components/internal-mobility-toggle";
import { useLaptopDesktop } from "@app/lib/hooks/useResponsive";

export default function MatchesPage() {
  const searchParams = useSearchParams();
  const roleId = searchParams.get("role_id");
  const { isDesktop } = useLaptopDesktop();

  return (
    <div className="min-h-screen bg-[#FCFCFC] overflow-x-hidden">
      <NavigationBar />
      <main
        className={[
          "pr-8 pb-10 overflow-y-auto overflow-x-hidden",
          isDesktop ? "pl-[182px] pt-16" : "pl-[136px] pt-9",
        ].join(" ")}
      >
        {/* Title section */}
        <div
          className="flex flex-col gap-1"
          style={{ marginBottom: isDesktop ? 72 : 24 }}
        >
          <div className="flex items-center justify-between">
            <h1 className="font-[family-name:var(--font-lexend)] text-[24px] font-bold text-[#001A32] leading-normal">
              Job Matches
            </h1>
            <InternalMobilityToggle />
          </div>
          <p className="font-[family-name:var(--font-be-vietnam-pro)] text-[16px] font-medium text-[#001A32] leading-normal">
            Matched to your experience, skills, and trajectory.
          </p>
        </div>

        {/* Job matches — full card grid on top */}
        <section className="w-full">
          <JobMatches roleId={roleId} />
        </section>

        {/* 12px gap between job cards and text area */}
        <div style={{ height: 12 }} aria-hidden />

        {/* Text area (prompt) centered below job cards */}
        <div className="z-30 mt-0 pb-9 mx-auto" style={{ maxWidth: 880 }}>
          <PromptFlow size="compact" />
        </div>
      </main>
    </div>
  );
}
