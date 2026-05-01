"use client";

import * as React from "react";
import CareerMapPreSignup from "./career-unauth-test";
import {
  pathTypeToColor,
  ROLE_ID_TO_DEFAULT_PATH_TYPE,
} from "./constants/pathMapping";

// Test version of career-unauth/page.tsx
// Simulates URL params via props instead of useSearchParams
export default function CareerPageTest({
  roleId,
  pathType,
  onOpenSignup,
}: {
  roleId?: string;
  pathType?: string;
  onOpenSignup?: () => void;
}) {
  // Determine pathType: from props, or derive from roleId, or default
  const resolvedPathType: "vertical" | "lateral" | "alternate" =
    pathType === "vertical" ||
    pathType === "lateral" ||
    pathType === "alternate"
      ? pathType
      : (roleId && ROLE_ID_TO_DEFAULT_PATH_TYPE[roleId]) || "vertical";

  // Map pathType to visiblePathway color
  const visiblePathway = pathTypeToColor(resolvedPathType);

  const resolvedRoleId = roleId || "registered-nurse";

  return (
    <div className="h-screen bg-[#FCFCFC] overflow-hidden">
      {/* Career Map container - centered */}
      <div className="h-full flex items-center justify-center">
        <CareerMapPreSignup
          maxFreeInteractions={4}
          onOpenSignup={onOpenSignup ?? (() => console.log("Signup requested"))}
          roleId={resolvedRoleId}
          visiblePathway={visiblePathway}
        />
      </div>
    </div>
  );
}
