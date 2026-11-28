// @ts-nocheck
"use server";

import { auth } from "@clerk/nextjs/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

// Server-side room writes that need the service-role key.
// They run on the server, so the key never reaches the browser.
// Same access rule as the dashboard layout: the user must be signed in.
async function requireUser() {
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Not signed in");
  }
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
