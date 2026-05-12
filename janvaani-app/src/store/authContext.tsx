"use client";
import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from "react";

export interface AuthUser {
  userId: string;
  name: string;
  email: string;
  role: "citizen" | "officer" | "admin" | "superadmin";
  ward?: string;
  city?: string;
  state?: string;
  avatar?: string;
  points?: number;
  badge?: string;
  preferredLanguage?: string;
}

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (userData: AuthUser, token: string, remember?: boolean) => void;
  logout: () => Promise<void>;
  updateUser: (updates: Partial<AuthUser>) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

const STORAGE_KEY = "jv_auth_user";
const TOKEN_KEY   = "jv_access_token";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user,      setUser]      = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Hydrate from storage on mount, then verify with server
  useEffect(() => {
    let cancelled = false;

    async function hydrate() {
      // 1. Quick hydrate from localStorage for instant UI
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        const token  = localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
        if (stored && token) {
          setUser(JSON.parse(stored));
        }
      } catch { /* ignore */ }

      // 2. Verify with server (cookie-based) — this is the source of truth
      try {
        const res = await fetch("/api/auth/me", { credentials: "include" });
        if (res.ok) {
          const data = await res.json();
          if (!cancelled && data.user) {
            setUser(data.user);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data.user));
          }
        } else {
          // Token expired or invalid — clear everything
          if (!cancelled) {
            setUser(null);
            localStorage.removeItem(STORAGE_KEY);
            localStorage.removeItem(TOKEN_KEY);
            sessionStorage.removeItem(TOKEN_KEY);
          }
        }
      } catch {
        // Network error — keep the locally cached user (optimistic)
      }

      if (!cancelled) setIsLoading(false);
    }

    hydrate();
    return () => { cancelled = true; };
  }, []);

  const login = useCallback((userData: AuthUser, token: string, remember = false) => {
    setUser(userData);
    const storage = remember ? localStorage : sessionStorage;
    storage.setItem(TOKEN_KEY, token);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(userData));
  }, []);

  const logout = useCallback(async () => {
    // 1. Call backend to destroy server session + clear HTTP-only cookies
    try {
      await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    } catch { /* best-effort */ }

    // 2. Wipe all client-side storage
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(STORAGE_KEY);

    // 3. Hard redirect — prevents back-button access to cached pages
    window.location.replace("/login");
  }, []);

  const updateUser = useCallback((updates: Partial<AuthUser>) => {
    setUser(prev => {
      if (!prev) return prev;
      const updated = { ...prev, ...updates };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoading, isAuthenticated: !!user, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider>");
  return ctx;
}
