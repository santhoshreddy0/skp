import { LITE_NOT_WANT_OPTIONS } from "../constants";

function titleForId(id: string): string | undefined {
  return LITE_NOT_WANT_OPTIONS.find((o) => o.id === id)?.title;
}

export function buildPrioritiesFieldDisplay(
  selectedIds: string[],
  manual: string,
): string {
  const orderedTitles = selectedIds
    .map((id) => titleForId(id))
    .filter((t): t is string => !!t);
  const pieces: string[] = [...orderedTitles];
  const m = manual.trim();
  if (m) pieces.push(m);
  return pieces.join(", ");
}

export function syncPrioritiesFieldInput(raw: string): {
  selectedIds: string[];
  manual: string;
} {
  const segments = raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const selectedIds: string[] = [];
  const usedIds = new Set<string>();
  const manualChunks: string[] = [];

  for (const seg of segments) {
    const opt = LITE_NOT_WANT_OPTIONS.find(
      (o) => o.title === seg && !usedIds.has(o.id),
    );
    if (opt) {
      selectedIds.push(opt.id);
      usedIds.add(opt.id);
    } else {
      manualChunks.push(seg);
    }
  }

  return {
    selectedIds,
    manual: manualChunks.join(", "),
  };
}

export function buildPrioritiesReviewText(
  selectedIds: string[],
  manual: string,
): string {
  return buildPrioritiesFieldDisplay(selectedIds, manual);
}
