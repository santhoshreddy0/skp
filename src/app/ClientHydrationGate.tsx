"use client";

import { useEffect, useState, type ReactNode } from "react";

/** Renders children only after mount to avoid SSR/client markup mismatches. */
export function ClientHydrationGate({ children }: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return children;
}
