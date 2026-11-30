"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";

export type UserRole = "user" | "admin";
type Me = { id: string; email: string; full_name: string | null; phone: string | null; role: UserRole };
type Ctx = { user: { id: string; email: string } | null; profile: Me | null; role: UserRole | null; isAdmin: boolean; isLoading: boolean; refresh: () => Promise<void> };

const SessionContext = createContext<Ctx>({ user: null, profile: null, role: null, isAdmin: false, isLoading: true, refresh: async () => {} });

// Who is signed in, read from the server session; refreshed whenever someone signs in or out.
export function UserRoleProvider({ children }: { children: React.ReactNode }) {
  const [me, setMe] = useState<Me | null>(null);
  const [isLoading, setLoading] = useState(true);
  const refresh = useCallback(async () => {
    try {
      const r = await fetch("/api/me", { cache: "no-store" });
      setMe((await r.json()).user ?? null);
    } catch {
      setMe(null);
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    refresh();
    const on = () => refresh();
    window.addEventListener("ls-auth", on);
    return () => window.removeEventListener("ls-auth", on);
  }, [refresh]);
  return (
    <SessionContext.Provider value={{ user: me ? { id: me.id, email: me.email } : null, profile: me, role: me?.role ?? null, isAdmin: me?.role === "admin", isLoading, refresh }}>
      {children}
    </SessionContext.Provider>
  );
}

export const useUserRole = () => useContext(SessionContext);
export const useSession = useUserRole;
