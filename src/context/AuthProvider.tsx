"use client";
import * as React from "react";
export const AuthContext = React.createContext<{
  user?: { id: string } | null;
}>({ user: null });
export default function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthContext.Provider value={{ user: null }}>
      {children}
    </AuthContext.Provider>
  );
}
