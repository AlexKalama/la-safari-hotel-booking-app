// @ts-nocheck
import { createClient } from "@supabase/supabase-js";

// Admin Supabase client. It uses the service-role key, which bypasses
// row-level security, so it must never reach the browser. Import it only
// from server code ("use server" actions, API routes, server components).
if (typeof window !== "undefined") {
  throw new Error("lib/supabase-admin.ts was imported in the browser. Use it only in server code.");
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});
