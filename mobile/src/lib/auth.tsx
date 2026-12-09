import * as SecureStore from "expo-secure-store";
import { useQueryClient } from "@tanstack/react-query";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api, ApiError, setToken, setUnauthorizedHandler } from "./api";
import type { User } from "./types";

const TOKEN_KEY = "impexsphere.session";

type AuthState = {
  user: User | null;
  /** False until the saved session has been checked on launch. */
  ready: boolean;
  signIn: (email: string, password: string) => Promise<User>;
  signUp: (fields: Record<string, unknown>) => Promise<User>;
  signOut: () => Promise<void>;
  /** Re-reads the signed-in user (after a profile change, for example). */
  reload: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const qc = useQueryClient();

  const clear = useCallback(async () => {
    setToken(null);
    setUser(null);
    await SecureStore.deleteItemAsync(TOKEN_KEY).catch(() => {});
    qc.clear();
  }, [qc]);

  useEffect(() => {
    setUnauthorizedHandler(() => void clear());
    (async () => {
      const saved = await SecureStore.getItemAsync(TOKEN_KEY).catch(() => null);
      if (saved) {
        setToken(saved);
        try {
          const r = await api<{ user: User }>("/api/m/me");
          setUser(r.user);
        } catch (e) {
          // Keep the session if we're just offline; drop it if the server rejected it.
          if (e instanceof ApiError && e.status === 401) await clear();
        }
      }
      setReady(true);
    })();
    return () => setUnauthorizedHandler(null);
  }, [clear]);

  const start = useCallback(
    async (r: { token: string; user: User }) => {
      setToken(r.token);
      await SecureStore.setItemAsync(TOKEN_KEY, r.token);
      qc.clear();
      setUser(r.user);
      return r.user;
    },
    [qc],
  );

  const value = useMemo<AuthState>(
    () => ({
      user,
      ready,
      signIn: async (email, password) => start(await api("/api/m/auth/login", { body: { email, password } })),
      signUp: async (fields) => start(await api("/api/m/auth/signup", { body: fields })),
      signOut: async () => {
        await api("/api/m/auth/logout", { method: "POST" }).catch(() => {});
        await clear();
      },
      reload: async () => {
        const r = await api<{ user: User }>("/api/m/me");
        setUser(r.user);
      },
    }),
    [user, ready, start, clear],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
