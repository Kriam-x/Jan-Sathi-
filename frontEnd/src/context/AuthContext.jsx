import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { TOKEN_KEY } from "@/lib/api";
import { getDeviceId } from "@/lib/deviceId";

const USER_KEY = "ct_user";
const EXPIRES_KEY = "ct_expires_at";
const SESSION_DURATION_MS = 15 * 60 * 1000; // 15 minutes

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [jwt, setJwt] = useState(null);
  const [user, setUser] = useState(null);
  const [deviceId, setDeviceId] = useState("");
  const [ready, setReady] = useState(false);

  const signOut = useCallback(() => {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(TOKEN_KEY);
      window.localStorage.removeItem(USER_KEY);
      window.localStorage.removeItem(EXPIRES_KEY);
    }
    setJwt(null);
    setUser(null);
  }, []);

  // localStorage is browser-only: hydrate after mount and verify 15-min expiry
  useEffect(() => {
    try {
      const storedJwt = window.localStorage.getItem(TOKEN_KEY);
      const storedUser = window.localStorage.getItem(USER_KEY);
      const storedExpires = window.localStorage.getItem(EXPIRES_KEY);

      if (storedExpires && Date.now() > Number(storedExpires)) {
        signOut();
      } else {
        if (storedJwt) setJwt(storedJwt);
        if (storedUser) setUser(JSON.parse(storedUser));
      }
    } catch {
      /* ignore corrupt storage */
    }
    setDeviceId(getDeviceId());
    setReady(true);

    // Periodic check every 15 seconds to automatically expire when the 15m window passes
    const timer = setInterval(() => {
      const expiresAt = window.localStorage.getItem(EXPIRES_KEY);
      if (expiresAt && Date.now() > Number(expiresAt)) {
        signOut();
      }
    }, 15000);

    return () => clearInterval(timer);
  }, [signOut]);

  const signIn = useCallback((nextJwt, nextUser) => {
    const expiresAt = Date.now() + SESSION_DURATION_MS;
    window.localStorage.setItem(TOKEN_KEY, nextJwt);
    window.localStorage.setItem(USER_KEY, JSON.stringify(nextUser ?? null));
    window.localStorage.setItem(EXPIRES_KEY, String(expiresAt));
    setJwt(nextJwt);
    setUser(nextUser ?? null);
  }, []);

  const updateUser = useCallback((patch) => {
    setUser((prev) => {
      const next = { ...(prev ?? {}), ...patch };
      window.localStorage.setItem(USER_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      jwt,
      user,
      deviceId,
      ready,
      isAuthenticated: Boolean(jwt),
      isVerified: Boolean(jwt),
      isAdmin: user?.role === "admin",
      district: user?.district ?? null,
      signIn,
      signOut,
      updateUser,
    }),
    [jwt, user, deviceId, ready, signIn, signOut, updateUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
