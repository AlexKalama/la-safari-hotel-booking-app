import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabaseAdmin } from "@/lib/supabase-admin";

export type Role = "user" | "admin";
export type Profile = { id: string; email: string; full_name: string | null; phone: string | null; role: Role };

// Supabase client bound to the visitor's login cookie (server components, actions, route handlers).
export async function createSupabaseServer() {
  const store = await cookies();
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // called from a server component: the middleware refreshes the cookie instead
        }
      },
    },
  });
}

// The signed-in user, verified with Supabase (never trust a cookie on its own).
export async function getUser() {
  const supabase = await createSupabaseServer();
  const { data } = await supabase.auth.getUser();
  return data.user ?? null;
}

// The signed-in user's profile row (role, name, phone), or null when signed out.
export async function getProfile(): Promise<Profile | null> {
  const user = await getUser();
  if (!user) return null;
  const { data } = await supabaseAdmin.from("users").select("id, email, full_name, phone, role").eq("id", user.id).maybeSingle();
  return (data as Profile) ?? { id: user.id, email: user.email ?? "", full_name: null, phone: null, role: "user" };
}

export async function requireAdmin(): Promise<Profile> {
  const p = await getProfile();
  if (!p || p.role !== "admin") throw new Error("Not authorised");
  return p;
}
