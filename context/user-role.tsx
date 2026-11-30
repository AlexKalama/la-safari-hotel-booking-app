"use client";
import { createContext, useContext, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabaseClient } from "@/lib/supabase";

export type UserRole = "user" | "admin";
type Profile = { full_name: string | null; phone: string | null; role: UserRole };

type Ctx = { user: User | null; profile: Profile | null; role: UserRole | null; isAdmin: boolean; isLoading: boolean };

const SessionContext = createContext<Ctx>({ user: null, profile: null, role: null, isAdmin: false, isLoading: true });

// Who is signed in, kept in sync with Supabase Auth across tabs and sign-in/out.
export function UserRoleProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    const load = async (u: User | null) => {
      if (!alive) return;
      setUser(u);
      if (!u) {
        setProfile(null);
        setLoading(false);
        return;
      }
      const { data } = await supabaseClient.from("users").select("full_name, phone, role").eq("id", u.id).maybeSingle();
      if (!alive) return;
      setProfile((data as Profile) ?? { full_name: (u.user_metadata?.full_name as string) ?? null, phone: null, role: "user" });
      setLoading(false);
    };
    supabaseClient.auth.getUser().then(({ data }) => load(data.user));
    const { data: sub } = supabaseClient.auth.onAuthStateChange((_e, session) => load(session?.user ?? null));
    return () => {
      alive = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const role = profile?.role ?? null;
  return <SessionContext.Provider value={{ user, profile, role, isAdmin: role === "admin", isLoading }}>{children}</SessionContext.Provider>;
}

export const useUserRole = () => useContext(SessionContext);
export const useSession = useUserRole;
