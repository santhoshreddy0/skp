#!/usr/bin/env bash
set -euo pipefail

echo "▶ Scaffolding centralized features with placeholders…"

# ---------- core folders (zsh-safe: no brace expansion inside quotes) ----------
mkdir -p public/fonts public/images
mkdir -p src/components/ui src/components/layout src/context src/hooks src/lib src/styles src/tests src/types src/utils
mkdir -p src/services/http src/services/mocks
mkdir -p 'src/app/(unauth)' 'src/app/(auth)' 'src/app/profile'
mkdir -p 'src/app/(unauth)/landing' 'src/app/(unauth)/campaign' 'src/app/(unauth)/login' 'src/app/(unauth)/signup'
mkdir -p 'src/app/(auth)/webapp' 'src/app/(auth)/webapp/dashboard' 'src/app/(auth)/webapp/settings'
# features (no parentheses, brace expansion OK)
mkdir -p src/features/{landing,campaign,auth,dashboard,settings}/{components,hooks,server,services,types}

# ---------- ensure globals.css exists ----------
if [ ! -f "src/app/globals.css" ]; then
  mkdir -p src/app
  cat > src/app/globals.css <<'CSS'
@tailwind base;
@tailwind components;
@tailwind utilities;
CSS
fi

# ---------- shared UI ----------
cat > src/components/ui/Button.tsx <<'TSX'
"use client";
import * as React from "react";
export function Button(props: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={["px-4 py-2 rounded border", props.className].filter(Boolean).join(" ")}
    />
  );
}
TSX

cat > src/components/ui/Input.tsx <<'TSX'
"use client";
import * as React from "react";
type Props = React.InputHTMLAttributes<HTMLInputElement> & { label?: string };
export function Input({ label, ...rest }: Props) {
  return (
    <label className="block space-y-1">
      {label && <span className="text-sm opacity-70">{label}</span>}
      <input
        {...rest}
        className={["w-full rounded border px-3 py-2", rest.className].filter(Boolean).join(" ")}
      />
    </label>
  );
}
TSX

cat > src/components/ui/Card.tsx <<'TSX'
"use client";
import * as React from "react";
export function Card({ children }: { children: React.ReactNode }) {
  return <div className="rounded-xl border p-4">{children}</div>;
}
TSX

cat > src/components/ui/Tag.tsx <<'TSX'
"use client";
export function Tag({ children }: { children: React.ReactNode }) {
  return <span className="inline-block rounded bg-black/5 px-2 py-0.5 text-xs">{children}</span>;
}
TSX

# ---------- layout ----------
cat > src/components/layout/Header.tsx <<'TSX'
import Link from "next/link";
export default function Header() {
  return (
    <header className="border-b">
      <nav className="mx-auto flex max-w-5xl items-center justify-between p-4">
        <Link href="/landing" className="font-bold">Talentix</Link>
        <div className="flex gap-4 text-sm">
          <Link href="/landing">Landing</Link>
          <Link href="/campaign">Campaigns</Link>
          <Link href="/webapp/dashboard">Dashboard</Link>
          <Link href="/login">Login</Link>
        </div>
      </nav>
    </header>
  );
}
TSX

cat > src/components/layout/Footer.tsx <<'TSX'
export default function Footer() {
  return (
    <footer className="border-t">
      <div className="mx-auto max-w-5xl p-4 text-xs opacity-60">
        © {new Date().getFullYear()} Talentix
      </div>
    </footer>
  );
}
TSX

# ---------- global providers/hooks/lib ----------
cat > src/context/AuthProvider.tsx <<'TSX'
"use client";
import * as React from "react";
export const AuthContext = React.createContext<{ user?: { id: string } | null }>({ user: null });
export default function AuthProvider({ children }: { children: React.ReactNode }) {
  return <AuthContext.Provider value={{ user: null }}>{children}</AuthContext.Provider>;
}
TSX

cat > src/context/ThemeProvider.tsx <<'TSX'
"use client";
import * as React from "react";
export default function ThemeProvider({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
TSX

cat > src/hooks/useMediaQuery.ts <<'TS'
"use client";
import { useEffect, useState } from "react";
export function useMediaQuery(query: string) {
  const [matches, set] = useState(false);
  useEffect(() => {
    const m = window.matchMedia(query);
    const h = () => set(m.matches);
    h(); m.addEventListener("change", h);
    return () => m.removeEventListener("change", h);
  }, [query]);
  return matches;
}
TS

cat > src/hooks/useLocalStorage.ts <<'TS'
"use client";
import { useEffect, useState } from "react";
export function useLocalStorage<T>(key: string, initial: T) {
  const [val, setVal] = useState<T>(() => {
    try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : initial; } catch { return initial; }
  });
  useEffect(() => { localStorage.setItem(key, JSON.stringify(val)); }, [key, val]);
  return [val, setVal] as const;
}
TS

cat > src/lib/env.ts <<'TS'
import { z } from "zod";
export const env = z.object({
  NEXT_PUBLIC_API_BASE: z.string().url().optional(),
  NODE_ENV: z.string().optional(),
}).parse({
  NEXT_PUBLIC_API_BASE: process.env.NEXT_PUBLIC_API_BASE,
  NODE_ENV: process.env.NODE_ENV,
});
export const isMock = !env.NEXT_PUBLIC_API_BASE;
TS

cat > src/lib/logger.ts <<'TS'
export const log = {
  info: (...a: unknown[]) => console.log("[info]", ...a),
  warn: (...a: unknown[]) => console.warn("[warn]", ...a),
  error: (...a: unknown[]) => console.error("[error]", ...a),
};
TS

cat > src/lib/queryClient.ts <<'TS'
import { QueryClient } from "@tanstack/react-query";
export const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30_000 } }
});
TS

cat > src/types/global.ts <<'TS'
export type ApiError = { status: number; message: string; details?: unknown };
export type ApiResult<T> = { ok: true; data: T } | { ok: false; error: ApiError };
export type Paginated<T> = { items: T[]; page: number; pageSize: number; total: number };
TS

cat > src/utils/helpers.ts <<'TS'
export const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));
TS

# ---------- shared services ----------
cat > src/services/http/client.ts <<'TS'
import { env } from "@lib/env";
import type { ApiError, ApiResult } from "@types/global";
const BASE = env.NEXT_PUBLIC_API_BASE;
function err(status: number, message: string, details?: unknown): ApiError { return { status, message, details }; }
async function request<T>(url: string, init?: RequestInit): Promise<ApiResult<T>> {
  if (!BASE) return { ok: false, error: err(503, "Mock mode: no API base set") };
  const res = await fetch(`${BASE}${url}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
    cache: init?.cache ?? "no-store",
  });
  if (!res.ok) {
    let msg = res.statusText; try { const j = await res.json(); msg = j?.message ?? msg; } catch {}
    return { ok: false, error: err(res.status, msg) };
  }
  try { return { ok: true, data: await res.json() as T }; }
  catch (e) { return { ok: false, error: err(500, "Invalid JSON response", e) }; }
}
export const http = {
  get: <T>(u: string) => request<T>(u, { method: "GET" }),
  post: <T>(u: string, b?: unknown) => request<T>(u, { method: "POST", body: b ? JSON.stringify(b) : undefined })
};
TS

cat > src/services/endpoints.ts <<'TS'
export const endpoints = {
  landing: () => `/landing`,
  campaigns: (q?: { page?: number; pageSize?: number }) =>
    `/campaigns${q ? `?page=${q.page ?? 1}&pageSize=${q.pageSize ?? 20}` : ""}`,
  login: () => `/auth/login`,
  signup: () => `/auth/signup`,
  dashboard: () => `/dashboard`,
} as const;
TS

cat > src/services/analytics.ts <<'TS'
export const analytics = {
  track: (name: string, payload: Record<string, unknown> = {}) => {
    if (typeof window !== "undefined") console.debug("[analytics]", name, payload);
  }
};
TS

cat > src/services/featureFlags.ts <<'TS'
export const flags = { newNav: false, betaDashboard: false };
TS

# ---------- features: LANDING ----------
cat > src/features/landing/types/index.ts <<'TS'
export type LandingData = { hero: string };
TS

cat > src/features/landing/services/landingApi.ts <<'TS'
import type { ApiResult } from "@types/global";
import type { LandingData } from "../types";
import { http } from "@services/http/client";
import { endpoints } from "@services/endpoints";
import { isMock } from "@lib/env";
export async function getLanding(): Promise<ApiResult<LandingData>> {
  if (isMock) return { ok: true, data: { hero: "Talentix — Land faster with great campaigns" } };
  return http.get<LandingData>(endpoints.landing());
}
TS

cat > src/features/landing/server/loaders.ts <<'TS'
import "server-only";
import { getLanding } from "../services/landingApi";
export async function getLandingData() {
  const res = await getLanding();
  return res.ok ? res.data : { hero: "Welcome" };
}
TS

cat > src/features/landing/components/Landing.tsx <<'TSX'
"use client";
import { Button } from "@components/ui/Button";
import type { LandingData } from "../types";
export default function Landing({ initial }: { initial: LandingData }) {
  return (
    <section className="space-y-4">
      <h1 className="text-4xl font-bold">{initial.hero}</h1>
      <Button>Get started</Button>
    </section>
  );
}
TSX

# ---------- features: CAMPAIGN ----------
cat > src/features/campaign/types/index.ts <<'TS'
export type Campaign = {
  id: string;
  title: string;
  heroImage?: string;
  kpi: { impressions: number; ctr: number; conversions: number };
};
TS

cat > src/features/campaign/services/campaignApi.ts <<'TS'
import type { ApiResult } from "@types/global";
import type { Campaign } from "../types";
import { http } from "@services/http/client";
import { endpoints } from "@services/endpoints";
import { isMock } from "@lib/env";
const MOCK: Campaign[] = [
  { id: "c1", title: "Back-to-school", kpi: { impressions: 120000, ctr: 2.3, conversions: 57 } },
  { id: "c2", title: "Holiday Prelaunch", kpi: { impressions: 82000, ctr: 1.9, conversions: 34 } },
  { id: "c3", title: "Brand Awareness", kpi: { impressions: 250000, ctr: 0.9, conversions: 12 } },
];
export async function listCampaigns(): Promise<ApiResult<Campaign[]>> {
  if (isMock) return { ok: true, data: MOCK };
  return http.get<Campaign[]>(endpoints.campaigns());
}
TS

cat > src/features/campaign/server/loaders.ts <<'TS'
import "server-only";
import { listCampaigns } from "../services/campaignApi";
export async function getCampaigns() {
  const res = await listCampaigns();
  return res.ok ? res.data : [];
}
TS

cat > src/features/campaign/components/CampaignCard.tsx <<'TSX'
import type { Campaign } from "../types";
export default function CampaignCard({ c }: { c: Campaign }) {
  return (
    <article className="rounded-xl border p-4">
      <h3 className="text-lg font-semibold">{c.title}</h3>
      <p className="text-sm opacity-70">
        Impr: {c.kpi.impressions.toLocaleString()} · CTR: {c.kpi.ctr}% · Conv: {c.kpi.conversions}
      </p>
    </article>
  );
}
TSX

cat > src/features/campaign/components/CampaignList.tsx <<'TSX'
"use client";
import type { Campaign } from "../types";
import CampaignCard from "./CampaignCard";
export default function CampaignList({ items }: { items: Campaign[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((c) => <CampaignCard key={c.id} c={c} />)}
    </div>
  );
}
TSX

cat > src/features/campaign/components/StatsBanner.tsx <<'TSX'
export default function StatsBanner({ total, ctr, conv }: { total: number; ctr: number; conv: number }) {
  return (
    <div className="grid grid-cols-3 rounded-xl border p-4 text-center">
      <div><div className="text-2xl font-bold">{total.toLocaleString()}</div><div className="text-xs opacity-70">Impressions</div></div>
      <div><div className="text-2xl font-bold">{ctr}%</div><div className="text-xs opacity-70">CTR</div></div>
      <div><div className="text-2xl font-bold">{conv}</div><div className="text-xs opacity-70">Conversions</div></div>
    </div>
  );
}
TSX

# ---------- features: AUTH (placeholders) ----------
cat > src/features/auth/types/index.ts <<'TS'
export type LoginPayload = { email: string; password: string };
export type SignupPayload = { email: string; password: string };
TS

cat > src/features/auth/services/loginApi.ts <<'TS'
import type { ApiResult } from "@types/global";
import type { LoginPayload } from "../types";
export async function login(_p: LoginPayload): Promise<ApiResult<{ token: string }>> {
  return { ok: true, data: { token: "mock-token" } };
}
TS

cat > src/features/auth/services/signupApi.ts <<'TS'
import type { ApiResult } from "@types/global";
import type { SignupPayload } from "../types";
export async function signup(_p: SignupPayload): Promise<ApiResult<{ userId: string }>> {
  return { ok: true, data: { userId: "mock-user" } };
}
TS

cat > src/features/auth/components/LoginForm.tsx <<'TSX'
"use client";
import { useState } from "react";
import { Input } from "@components/ui/Input";
import { Button } from "@components/ui/Button";
export default function LoginForm() {
  const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  return (
    <form className="max-w-sm space-y-3" onSubmit={(e)=>e.preventDefault()}>
      <Input label="Email" value={email} onChange={e=>setEmail(e.target.value)} />
      <Input label="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
      <Button type="submit">Login</Button>
    </form>
  );
}
TSX

cat > src/features/auth/components/SignupForm.tsx <<'TSX'
"use client";
import { useState } from "react";
import { Input } from "@components/ui/Input";
import { Button } from "@components/ui/Button";
export default function SignupForm() {
  const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  return (
    <form className="max-w-sm space-y-3" onSubmit={(e)=>e.preventDefault()}>
      <Input label="Email" value={email} onChange={e=>setEmail(e.target.value)} />
      <Input label="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
      <Button type="submit">Create account</Button>
    </form>
  );
}
TSX

# ---------- features: DASHBOARD & SETTINGS ----------
cat > src/features/dashboard/types/index.ts <<'TS'
export type Dashboard = { metrics: { today: number; errors: number } };
TS

cat > src/features/dashboard/components/DashboardCard.tsx <<'TSX'
export default function DashboardCard({ title, value, subtitle }:{ title:string; value:string|number; subtitle?:string }) {
  return (
    <div className="rounded-xl border p-4">
      <div className="text-sm opacity-70">{title}</div>
      <div className="text-2xl font-bold">{value}</div>
      {subtitle && <div className="text-xs opacity-60">{subtitle}</div>}
    </div>
  );
}
TSX

cat > src/features/dashboard/components/Dashboard.tsx <<'TSX'
import DashboardCard from "./DashboardCard";
export default function Dashboard(){
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <DashboardCard title="Today" value="42" subtitle="Events" />
      <DashboardCard title="Errors" value="0" subtitle="Last 24h" />
    </div>
  );
}
TSX

cat > src/features/settings/components/SettingsForm.tsx <<'TSX'
"use client";
import { Input } from "@components/ui/Input";
import { Button } from "@components/ui/Button";
export default function SettingsForm(){
  return (
    <form className="max-w-md space-y-3" onSubmit={(e)=>e.preventDefault()}>
      <Input label="Workspace Name" placeholder="Talentix" />
      <Button type="submit">Save</Button>
    </form>
  );
}
TSX

# ---------- THIN ROUTES ----------
cat > src/app/layout.tsx <<'TSX'
import "./globals.css";
import Header from "@components/layout/Header";
import Footer from "@components/layout/Footer";
export const metadata = { title: "Talentix UI" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en"><body><Header /><main className="mx-auto max-w-5xl p-6">{children}</main><Footer /></body></html>
  );
}
TSX

cat > src/app/page.tsx <<'TSX'
import { redirect } from "next/navigation";
export default function Page(){ redirect("/landing"); }
TSX

cat > 'src/app/(unauth)/layout.tsx' <<'TSX'
export default function UnauthLayout({ children }: { children: React.ReactNode }) { return <>{children}</>; }
TSX

cat > 'src/app/(unauth)/landing/page.tsx' <<'TSX'
import { getLandingData } from "@features/landing/server/loaders";
import Landing from "@features/landing/components/Landing";
export const revalidate = 3600;
export default async function Page(){ const data = await getLandingData(); return <Landing initial={data} />; }
TSX

cat > 'src/app/(unauth)/campaign/page.tsx' <<'TSX'
import { getCampaigns } from "@features/campaign/server/loaders";
import CampaignList from "@features/campaign/components/CampaignList";
export const revalidate = 60;
export default async function Page(){ const items = await getCampaigns(); return <CampaignList items={items} />; }
TSX

cat > 'src/app/(unauth)/login/page.tsx' <<'TSX'
import LoginForm from "@features/auth/components/LoginForm";
export default function Page(){ return <LoginForm />; }
TSX

cat > 'src/app/(unauth)/signup/page.tsx' <<'TSX'
import SignupForm from "@features/auth/components/SignupForm";
export default function Page(){ return <SignupForm />; }
TSX

cat > 'src/app/(auth)/layout.tsx' <<'TSX'
export default function AuthLayout({ children }: { children: React.ReactNode }) { return <>{children}</>; }
TSX

cat > 'src/app/(auth)/webapp/layout.tsx' <<'TSX'
export default function WebappLayout({ children }: { children: React.ReactNode }) {
  return (
    <section className="grid gap-6 md:grid-cols-[220px_1fr]">
      <aside className="rounded-xl border p-4">Sidebar</aside>
      <div>{children}</div>
    </section>
  );
}
TSX

cat > 'src/app/(auth)/webapp/page.tsx' <<'TSX'
export default function Page(){ return <div>Webapp home</div>; }
TSX

cat > 'src/app/(auth)/webapp/dashboard/page.tsx' <<'TSX'
import Dashboard from "@features/dashboard/components/Dashboard";
export default function Page(){ return <Dashboard />; }
TSX

cat > 'src/app/(auth)/webapp/settings/page.tsx' <<'TSX'
import SettingsForm from "@features/settings/components/SettingsForm";
export default function Page(){ return <SettingsForm />; }
TSX

cat > 'src/app/profile/page.tsx' <<'TSX'
export default function Page(){ return <div>Profile page</div>; }
TSX

cat > src/app/robots.ts <<'TS'
export default function robots(){ return { rules: [{ userAgent: "*", allow: "/" }], sitemap: "/sitemap.xml" }; }
TS

cat > src/app/sitemap.ts <<'TS'
export default function sitemap(){ return [{ url: "/", lastModified: new Date() }]; }
TS

# ---------- tsconfig path aliases (patch if missing) ----------
if [ -f tsconfig.json ]; then
node <<'NODE'
const fs=require('fs');
const p='tsconfig.json';
const j=JSON.parse(fs.readFileSync(p,'utf8'));
j.compilerOptions=j.compilerOptions||{};
j.compilerOptions.baseUrl='.';
j.compilerOptions.paths={
  "@app/*":["src/app/*"],
  "@features/*":["src/features/*"],
  "@components/*":["src/components/*"],
  "@services/*":["src/services/*"],
  "@lib/*":["src/lib/*"],
  "@context/*":["src/context/*"],
  "@types/*":["src/types/*"]
};
fs.writeFileSync(p,JSON.stringify(j,null,2));
console.log("✔ Patched tsconfig paths");
NODE
fi

echo "✅ Scaffold complete."
echo "Pages ready: /landing, /campaign, /login, /signup, /webapp/dashboard, /webapp/settings, /profile"
