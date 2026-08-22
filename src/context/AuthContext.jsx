import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { TOKEN_KEY } from "@/lib/api";
import { getDeviceId } from "@/lib/deviceId";

const USER_KEY = "ct_user";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [jwt, setJwt] = useState(null);
  const [user, setUser] = useState(null);
  const [deviceId, setDeviceId] = useState("");
  const [ready, setReady] = useState(false);

  // localStorage is browser-only: hydrate after mount to avoid SSR mismatches.
  useEffect(() => {
    try {
      const storedJwt = window.localStorage.getItem(TOKEN_KEY);
      const storedUser = window.localStorage.getItem(USER_KEY);
      if (storedJwt) setJwt(storedJwt);
      if (storedUser) setUser(JSON.parse(storedUser));
    } catch {
      /* ignore corrupt storage */
    }
    setDeviceId(getDeviceId());
    setReady(true);
  }, []);

  const signIn = useCallback((nextJwt, nextUser) => {
    window.localStorage.setItem(TOKEN_KEY, nextJwt);
    window.localStorage.setItem(USER_KEY, JSON.stringify(nextUser ?? null));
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

  const signOut = useCallback(() => {
    window.localStorage.removeItem(TOKEN_KEY);
    window.localStorage.removeItem(USER_KEY);
    setJwt(null);
    setUser(null);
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
