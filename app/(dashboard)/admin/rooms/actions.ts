// @ts-nocheck
"use server";

import { requireAdmin } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

// Server-side room writes that need the service-role key.
// They run on the server, so the key never reaches the browser.
// Admins only, checked on the server.
async function requireUser() {
  await requireAdmin();
}

export async function adminInsertRoom(roomData) {
  await requireUser();
  const { data, error } = await supabaseAdmin.from("rooms").insert([roomData]).select();
  return { data, error: error ? { message: error.message } : null };
}

export async function adminDeleteRoom(id) {
  await requireUser();
  const { error } = await supabaseAdmin.from("rooms").delete().eq("id", id);
  return { error: error ? { message: error.message } : null };
}
