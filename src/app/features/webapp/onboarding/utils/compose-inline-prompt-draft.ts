export type TitledOption = { id: string; title: string };

function splitCommaSegments(raw: string): string[] {
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

function splitInlineDraftSegments(
  raw: string,
  dictionary: readonly string[],
): string[] {
  const dict = uniqueStringsPreserveOrder([...dictionary]).sort(
    (a, b) => b.length - a.length,
  );
  if (dict.length === 0) return splitCommaSegments(raw);

  const out: string[] = [];
  let s = raw.trim();
  while (s.length > 0) {
    let matched = false;
    for (const t of dict) {
      if (s.startsWith(t)) {
        const rest = s.slice(t.length);
        if (rest.length === 0 || rest.startsWith(", ")) {
          out.push(t);
          s = rest.replace(/^,\s*/, "").trim();
          matched = true;
          break;
        }
      }
    }
    if (!matched) {
      const idx = s.indexOf(", ");
      if (idx === -1) {
        const last = s.trim();
        if (last) out.push(last);
        break;
      }
      out.push(s.slice(0, idx).trim());
      s = s.slice(idx + 2).trim();
    }
  }
  return out.filter((seg) => seg.length > 0);
}

function uniqueIdsPreserveOrder(ids: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const id of ids) {
    if (seen.has(id)) continue;
    seen.add(id);
    out.push(id);
  }
  return out;
}

function uniqueStringsPreserveOrder(values: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const v of values) {
    if (!v || seen.has(v)) continue;
    seen.add(v);
    out.push(v);
  }
  return out;
}

function dropSegmentsInSet(
  raw: string,
  forbidden: Set<string>,
  segmentDictionary: readonly string[],
): string {
  if (forbidden.size === 0) return raw.trim();
  const segments = splitInlineDraftSegments(raw, segmentDictionary);
  return segments
    .filter((seg) => !forbidden.has(seg))
    .join(", ")
    .trim();
}

export function composeMultiSelectInlineDraft(
  selectedIds: string[],
  options: readonly TitledOption[],
  freeText: string,
): string {
  const uniqueIds = uniqueIdsPreserveOrder(selectedIds);
  const titles = uniqueIds
    .map((id) => options.find((o) => o.id === id)?.title)
    .filter(Boolean) as string[];
  const titleSet = new Set(titles);
  const dict = options.map((o) => o.title);
  const extra = dropSegmentsInSet(freeText, titleSet, dict);
  const parts = [...titles];
  if (extra) parts.push(extra);
  return parts.join(", ");
}

export function extractManualFromMultiSelectInlineDraft(
  draft: string,
  selectedIds: string[],
  options: readonly TitledOption[],
): string {
  const uniqueIds = uniqueIdsPreserveOrder(selectedIds);
  const titles = uniqueIds
    .map((id) => options.find((o) => o.id === id)?.title)
    .filter(Boolean) as string[];
  if (titles.length === 0) return draft.trim();

  const titleSet = new Set(titles);
  const dict = options.map((o) => o.title);
  const segments = splitInlineDraftSegments(draft, dict);
  let ti = 0;
  let si = 0;
  while (
    ti < titles.length &&
    si < segments.length &&
    segments[si] === titles[ti]
  ) {
    ti += 1;
    si += 1;
  }

  const tail =
    ti === titles.length || ti > 0
      ? segments.slice(si).join(", ").trim()
      : draft.trim();

  return dropSegmentsInSet(tail, titleSet, dict);
}

export function composeSingleSelectInlineDraft(
  selectedId: string | null,
  options: readonly TitledOption[],
  freeText: string,
): string {
  const title = selectedId
    ? (options.find((o) => o.id === selectedId)?.title ?? "")
    : "";
  const forbidden = title ? new Set([title]) : new Set<string>();
  const dict = options.map((o) => o.title);
  const extra = dropSegmentsInSet(freeText.trim(), forbidden, dict);
  const parts: string[] = [];
  if (title) parts.push(title);
  if (extra) parts.push(extra);
  return parts.join(", ");
}

export function extractManualFromSingleSelectInlineDraft(
  draft: string,
  selectedId: string | null,
  options: readonly TitledOption[],
): string {
  if (!selectedId) return draft.trim();
  const title = options.find((o) => o.id === selectedId)?.title ?? "";
  if (!title) return draft.trim();
  const dict = options.map((o) => o.title);
  const segments = splitInlineDraftSegments(draft, dict);
  if (segments.length > 0 && segments[0] === title) {
    return segments.slice(1).join(", ").trim();
  }
  return draft.trim();
}

export function composeChipsInlineDraft(
  chips: string[],
  freeText: string,
): string {
  const cleaned = uniqueStringsPreserveOrder(
    chips.map((c) => c.trim()).filter(Boolean),
  );
  const chipSet = new Set(cleaned);
  const extra = dropSegmentsInSet(freeText.trim(), chipSet, cleaned);
  const parts = [...cleaned];
  if (extra) parts.push(extra);
  return parts.join(", ");
}

export function extractManualFromChipsInlineDraft(
  draft: string,
  chips: string[],
): string {
  const cleaned = uniqueStringsPreserveOrder(
    chips.map((c) => c.trim()).filter(Boolean),
  );
  if (cleaned.length === 0) return draft.trim();

  const segments = splitInlineDraftSegments(draft, cleaned);
  let ci = 0;
  let si = 0;
  while (
    ci < cleaned.length &&
    si < segments.length &&
    segments[si] === cleaned[ci]
  ) {
    ci += 1;
    si += 1;
  }

  const chipSet = new Set(cleaned);
  const tail =
    ci === cleaned.length || ci > 0
      ? segments.slice(si).join(", ").trim()
      : draft.trim();

  return dropSegmentsInSet(tail, chipSet, cleaned);
}
