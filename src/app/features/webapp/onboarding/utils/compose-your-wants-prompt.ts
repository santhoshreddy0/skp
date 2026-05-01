import type { WhereAtOption } from "../types";
import {
  composeMultiSelectInlineDraft,
  extractManualFromMultiSelectInlineDraft,
} from "./compose-inline-prompt-draft";

export function composeYourWantsSkillsSummary(
  selectedIds: string[],
  options: readonly WhereAtOption[],
  freeText: string,
): string {
  return composeMultiSelectInlineDraft(selectedIds, options, freeText);
}

export function composeYourWantsSkillsInsight(selectedIds: string[]): string {
  const first = selectedIds[0];
  switch (first) {
    case "communication":
      return "Communication from a clinical background is one of the most transferable skills out there.";
    case "data-detail":
      return "Strong attention to data and detail reads well across analytics-heavy roles.";
    case "relationship-building":
      return "Relationship-building is a strength employers consistently look for.";
    case "problem-solving":
      return "Problem-solving under pressure is one of the clearest signals of senior readiness.";
    case "organization-process":
      return "Organization and process skills scale well into operations and leadership tracks.";
    case "research-learning":
      return "Curiosity and research habits help you adapt when the work evolves.";
    case "teaching-mentoring":
      return "Teaching and mentoring experience translates directly into people leadership.";
    case "writing":
      return "Clear writing opens doors in policy, education, and cross-functional roles.";
    default:
      return "Those strengths give us a solid picture of how you show up at work.";
  }
}

export function composeYourWantsNotWantsSummary(
  selectedIds: string[],
  options: readonly WhereAtOption[],
  freeText: string,
): string {
  return composeMultiSelectInlineDraft(selectedIds, options, freeText);
}

export function extractYourWantsNotWantsManualDraft(
  draft: string,
  selectedIds: string[],
  options: readonly WhereAtOption[],
): string {
  return extractManualFromMultiSelectInlineDraft(draft, selectedIds, options);
}
