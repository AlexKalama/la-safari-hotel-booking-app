// @ts-nocheck
import { createClient } from "@supabase/supabase-js";

// Public Supabase client (safe for the browser: uses the anon key only).
// Keys come from the environment; never hardcode them here.
// The service-role (admin) client lives in lib/supabase-admin.ts and must
// only be imported from server code (server actions, API routes).
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabaseClient = createClient(supabaseUrl, supabaseAnonKey);
