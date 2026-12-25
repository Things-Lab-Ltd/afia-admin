"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, onSessionEnded, refreshAccessToken, setAccessToken, type AdminUser, type Session } from "./api";

interface AuthState {
  user: AdminUser | null;
  loading: boolean;
  signIn: (path: string, body: unknown) => Promise<AdminUser>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    refreshAccessToken()
      .then((d) => setUser(d?.user ?? null))
      .finally(() => setLoading(false));
  }, []);
  useEffect(() => onSessionEnded(() => setUser(null)), []);

  const signIn = useCallback(async (path: string, body: unknown) => {
    const data = await api<Session>(path, { method: "POST", body });
    setAccessToken(data.accessToken);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    await api("/api/auth/logout", { method: "POST" }).catch(() => {});
    setAccessToken(null);
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, loading, signIn, logout }), [user, loading, signIn, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};
