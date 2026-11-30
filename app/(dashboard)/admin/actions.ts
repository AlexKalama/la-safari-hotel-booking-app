"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/firebase/admin";
import { requireAdmin } from "@/lib/session";

type R = { error: string } | { ok: true; id?: string };
const guard = async () => {
  try {
    return await requireAdmin();
  } catch {
    return null;
  }
};
const str = (v: unknown, n = 500) => String(v ?? "").trim().slice(0, n);
const money = (v: unknown) => Math.max(0, Math.round(Number(v) || 0));

// ───── Rooms ─────
export async function saveRoom(input: { id?: string; name: string; description: string; price: number; capacity: number; amenities: string; image_url: string }): Promise<R> {
  if (!(await guard())) return { error: "Only admins can do that." };
  const name = str(input.name, 80);
  if (name.length < 2) return { error: "Give the room a name." };
  const price = money(input.price);
  if (!price) return { error: "Set a nightly price in KES." };
  const capacity = Math.min(12, Math.max(1, Math.floor(Number(input.capacity) || 0)));
  const image = str(input.image_url, 600);
  if (image && !/^(\/images\/[\w.-]+|https:\/\/[^\s]+)$/.test(image)) return { error: "Use a photo from the library or an https:// image link." };
  const data = {
    name,
    description: str(input.description, 600) || null,
    price,
    capacity,
    amenities: str(input.amenities, 600).split(",").map((s) => s.trim()).filter(Boolean).slice(0, 12),
    image_url: image || "/images/room-placeholder.jpg",
    updated_at: new Date().toISOString(),
  };
  const col = db().collection("rooms");
  let id = input.id;
  if (id) await col.doc(id).set(data, { merge: true });
  else id = (await col.add({ ...data, created_at: new Date().toISOString() })).id;
  revalidatePath("/admin/rooms");
  revalidatePath("/rooms");
  return { ok: true, id };
}

export async function deleteRoom(id: string): Promise<R> {
  if (!(await guard())) return { error: "Only admins can do that." };
  const live = await db().collection("bookings").where("room_id", "==", id).where("status", "in", ["pending", "confirmed"]).limit(1).get();
  if (!live.empty) return { error: "This room has active bookings. Cancel or complete them first." };
  await db().collection("rooms").doc(id).delete();
  revalidatePath("/admin/rooms");
  revalidatePath("/rooms");
  return { ok: true };
}

// ───── Packages ─────
export async function savePackage(input: { id?: string; name: string; description: string; price_addon: number }): Promise<R> {
  if (!(await guard())) return { error: "Only admins can do that." };
  const name = str(input.name, 60);
  if (name.length < 2) return { error: "Give the package a name." };
  const data = { name, description: str(input.description, 300) || null, price_addon: money(input.price_addon), updated_at: new Date().toISOString() };
  const col = db().collection("packages");
  if (input.id) await col.doc(input.id).set(data, { merge: true });
  else await col.add({ ...data, created_at: new Date().toISOString() });
  revalidatePath("/admin/packages");
  return { ok: true };
}

export async function deletePackage(id: string): Promise<R> {
  if (!(await guard())) return { error: "Only admins can do that." };
  await db().collection("packages").doc(id).delete();
  revalidatePath("/admin/packages");
  return { ok: true };
}

// ───── Users ─────
export async function setUserRole(id: string, role: "user" | "admin"): Promise<R> {
  const me = await guard();
  if (!me) return { error: "Only admins can do that." };
  if (role !== "user" && role !== "admin") return { error: "Unknown role." };
  if (id === me.id && role !== "admin") return { error: "You can't remove your own admin access." };
  await db().collection("users").doc(id).set({ role }, { merge: true });
  revalidatePath("/admin/users");
  return { ok: true };
}
