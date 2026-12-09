import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { apiRequest, tokenStore, type Admin } from "./api";

type AuthState = {
  token: string | null;
  admin: Admin | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => tokenStore.get());
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [loading, setLoading] = useState(Boolean(token));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      setAdmin(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    apiRequest<Admin>("/api/admin/auth/me", { token })
      .then((me) => {
        if (!cancelled) setAdmin(me);
      })
      .catch(() => {
        if (cancelled) return;
        tokenStore.clear();
        setToken(null);
        setAdmin(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  const value = useMemo<AuthState>(
    () => ({
      token,
      admin,
      loading,
      error,
      async login(email, password) {
        setError(null);
        const data = await apiRequest<{ token: string; admin: Admin }>("/api/admin/auth/login", {
          method: "POST",
          body: { email, password },
        });
        tokenStore.set(data.token);
        setToken(data.token);
        setAdmin(data.admin);
      },
      logout() {
        tokenStore.clear();
        setToken(null);
        setAdmin(null);
      },
    }),
    [token, admin, loading, error],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
}
