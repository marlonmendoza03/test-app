import { useCallback, useState, useEffect, type ReactNode } from "react";
import type {
  AuthStatus,
  User,
} from "../common/types";
import { AuthContext } from "./authContext";
import { API_BASE, apiFetch } from "../api";

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<AuthStatus>("idle");
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setStatus("loading");
    setError(null);
    try {
      const userData = await apiFetch<User>("/auth/me");
      setUser(userData);
      setStatus("authenticated");
    } catch (err) {
      setUser(null);
      setStatus("unauthenticated");
      if (
        !(err instanceof Error && "status" in err && err.status === 401)
      ) {
        setError("Failed to refresh auth status");
      }
    }
  }, []);

  const login = useCallback(async () => {
    // Only Google is wired up today; this is a Google-only redirect.
    setStatus("loading");
    setError(null);
    try {
      window.location.assign(`${API_BASE}/auth/login`);
    } catch {
      setError("Failed to start login");
      setStatus("error");
    }
  }, []);

  const logout = useCallback(async () => {
    setStatus("loading");
    setError(null);
    try {
      await apiFetch<void>("/auth/logout", {
        method: "POST",
      });
      setUser(null);
      setStatus("unauthenticated");
    } catch {
      setUser(null);
      setStatus("unauthenticated");
      setError("Logout failed, but you are logged out");
    }
  }, []);

  // Check auth status on mount
  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (active) {
        void refresh();
      }
    });
    return () => {
      active = false;
    };
  }, [refresh]);

  return (
    <AuthContext.Provider
      value={{ user, status, error, login, logout, refresh }}
    >
      {children}
    </AuthContext.Provider>
  );
}
