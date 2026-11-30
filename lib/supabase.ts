// @ts-nocheck
import { createClient } from "@supabase/supabase-js";
import { createBrowserClient } from "@supabase/ssr";

// Public Supabase client (anon key only, safe for the browser).
// In the browser it carries the signed-in guest's session cookie, so row-level
// security sees who they are. On the server it is a plain, session-less client;
// server code that needs the user should use createSupabaseServer() from
// lib/supabase/server.ts. The service-role client lives in lib/supabase-admin.ts.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabaseClient =
  typeof window === "undefined"
    ? createClient(supabaseUrl, supabaseAnonKey, { auth: { persistSession: false, autoRefreshToken: false } })
    : createBrowserClient(supabaseUrl, supabaseAnonKey);
