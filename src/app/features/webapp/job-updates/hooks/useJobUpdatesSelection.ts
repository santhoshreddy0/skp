/**
 * Custom hook for managing job selection and hover state
 * Handles selected job IDs and hover state for different tabs
 */

import { useState } from "react";

export function useJobUpdatesSelection() {
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [hoveredJobId, setHoveredJobId] = useState<string | null>(null);
  const [expandedSavedJobId, setExpandedSavedJobId] = useState<string | null>(
    null,
  );
  const [expandedMatchJobId, setExpandedMatchJobId] = useState<string | null>(
    null,
  );

  return {
    selectedJobId,
    setSelectedJobId,
    hoveredJobId,
    setHoveredJobId,
    expandedSavedJobId,
    setExpandedSavedJobId,
    expandedMatchJobId,
    setExpandedMatchJobId,
  };
}
