export function getDirectionAppliedMainSuggestions(
  query: string,
  all: readonly string[],
  exclude: string[],
  minVisible = 3,
  maxVisible = 3,
): string[] {
  const ex = new Set(exclude.map((x) => x.toLowerCase()));
  const pool = all.filter((t) => !ex.has(t.toLowerCase()));
  const q = query.trim().toLowerCase();

  if (pool.length === 0) return [];

  if (q.length >= 2) {
    const matches = pool.filter((t) => t.toLowerCase().includes(q));
    if (matches.length >= minVisible) {
      return matches.slice(0, maxVisible);
    }
    const out = [...matches];
    for (const t of pool) {
      if (out.length >= minVisible) break;
      if (out.some((x) => x.toLowerCase() === t.toLowerCase())) continue;
      out.push(t);
    }
    return out.slice(0, maxVisible);
  }

  return pool.slice(0, Math.min(maxVisible, Math.max(minVisible, pool.length)));
}
