import type { WhereAtOption } from "../types";
import { composeMultiSelectInlineDraft } from "./compose-inline-prompt-draft";

export function composeDrivingReasonsAck(
  selectedIds: string[],
  options: readonly WhereAtOption[],
  freeText: string,
): string {
  return composeMultiSelectInlineDraft(selectedIds, options, freeText);
}
