import type { WhereAtOption } from "../types";
import { composeSingleSelectInlineDraft } from "./compose-inline-prompt-draft";

export function composeWhereAtPrompt(
  options: readonly WhereAtOption[],
  selectedId: string | null,
  freeText: string,
): string {
  return composeSingleSelectInlineDraft(selectedId, options, freeText);
}
