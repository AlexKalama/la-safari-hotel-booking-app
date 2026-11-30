import "server-only";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { parseAmenities, overlaps } from "@/lib/booking";

export type Room = { id: string; name: string; description: string | null; price: number; capacity: number; amenities: string[]; image_url: string | null };
export type Package = { id: string; name: string; description: string | null; price_addon: number };
export type Busy = { check_in_date: string; check_out_date: string };

const norm = (r: Record<string, unknown>): Room => ({
  id: String(r.id),
  name: String(r.name),
  description: (r.description as string) ?? null,
  price: Number(r.price),
  capacity: Number(r.capacity) || 2,
  amenities: parseAmenities(r.amenities),
  image_url: (r.image_url as string) || "/images/room-placeholder.jpg",
});

export async function getRooms(): Promise<Room[]> {
  const { data, error } = await supabaseAdmin.from("rooms").select("*").order("price", { ascending: true });
  if (error) {
    console.error("getRooms", error.message);
    return [];
  }
  return (data ?? []).map(norm);
}

export async function getRoom(id: string): Promise<Room | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { data } = await supabaseAdmin.from("rooms").select("*").eq("id", id).maybeSingle();
  return data ? norm(data) : null;
}

export async function getPackages(): Promise<Package[]> {
  const { data } = await supabaseAdmin.from("packages").select("id, name, description, price_addon").order("price_addon", { ascending: true });
  return (data ?? []).map((p) => ({ ...p, price_addon: Number(p.price_addon) }));
}

// Nights already taken (paid stays and live 30-minute holds). Dates only, no guest details.
export async function getBusy(roomId?: string): Promise<(Busy & { room_id: string })[]> {
  let q = supabaseAdmin.from("room_busy_dates").select("room_id, check_in_date, check_out_date");
  if (roomId) q = q.eq("room_id", roomId);
  const { data } = await q;
  return data ?? [];
}

export function isFree(busy: Busy[], checkIn: string, checkOut: string) {
  return !busy.some((b) => overlaps(checkIn, checkOut, b.check_in_date, b.check_out_date));
}
