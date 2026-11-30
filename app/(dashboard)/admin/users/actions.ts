"use server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

// Only admins can change roles, and nobody can demote themselves (so there is always an admin).
export async function updateUserRoleAction(id: string, role: "user" | "admin") {
  const me = await requireAdmin();
  if (role !== "user" && role !== "admin") throw new Error("Unknown role");
  if (id === me.id && role !== "admin") throw new Error("You can't remove your own admin access.");
  const { data, error } = await supabaseAdmin.from("users").update({ role }).eq("id", id).select().single();
  if (error) throw new Error(error.message);
  revalidatePath("/admin/users");
  return data;
}

export async function listUsersAction() {
  await requireAdmin();
  const { data } = await supabaseAdmin.from("users").select("*").order("created_at", { ascending: false });
  return data ?? [];
}
