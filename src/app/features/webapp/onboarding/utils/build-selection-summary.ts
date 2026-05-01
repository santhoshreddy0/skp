import type { CardOption } from "../types";
import { composeMultiSelectInlineDraft } from "./compose-inline-prompt-draft";

export function buildCardSelectionSummary(
  selectedIds: string[],
  options: CardOption[],
  freeText: string,
): string {
  return composeMultiSelectInlineDraft(selectedIds, options, freeText);
}

export const buildWorkSettingSummary = buildCardSelectionSummary;
export const buildSentimentSummary = buildCardSelectionSummary;
