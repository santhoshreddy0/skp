import type { DirectionRoleOption } from "../types";
import { composeMultiSelectInlineDraft } from "./compose-inline-prompt-draft";

export function buildDirectionRoleSummary(
  selectedIds: string[],
  options: DirectionRoleOption[],
  freeText: string,
): string {
  return composeMultiSelectInlineDraft(selectedIds, options, freeText);
}

export function directionJobMatchPillLabel(
  selectedRoleIds: string[],
  options: DirectionRoleOption[],
  roleSummary: string,
  yearVision: string,
): string {
  if (selectedRoleIds.length > 0) {
    const t = options.find((o) => o.id === selectedRoleIds[0])?.title;
    if (t) return t;
  }
  const s = roleSummary.trim();
  if (s) return s.length > 48 ? `${s.slice(0, 45)}…` : s;
  const y = yearVision.trim();
  return y.length > 48 ? `${y.slice(0, 45)}…` : y || "Your direction";
}
