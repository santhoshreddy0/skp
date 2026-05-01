// lib/api.ts
const BASE = process.env.NEXT_PUBLIC_API_BASE!;

export async function fetchZ0() {
  const r = await fetch(`${BASE}/map/z0`, { cache: "no-store" });
  if (!r.ok) throw new Error("z0 failed");
  return r.json();
}

export async function postExplore(body: Record<string, unknown>) {
  const r = await fetch(`${BASE}/map/explore`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    // credentials: 'include',   // <-- uncomment if using cookies
  });
  if (!r.ok) throw new Error("explore failed");
  const json = await r.json();
  return json.next;
}
