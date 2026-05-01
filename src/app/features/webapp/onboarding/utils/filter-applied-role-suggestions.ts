export function filterAppliedRoleSuggestions(
  query: string,
  all: readonly string[],
  exclude: string[],
  limit = 8,
): string[] {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  const ex = new Set(exclude.map((x) => x.toLowerCase()));
  return all
    .filter((t) => !ex.has(t.toLowerCase()) && t.toLowerCase().includes(q))
    .slice(0, limit);
}
