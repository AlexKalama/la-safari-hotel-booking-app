import "server-only";
import { db } from "@/lib/firebase/admin";
import { parseAmenities, overlaps } from "@/lib/booking";

export type Room = { id: string; name: string; description: string | null; price: number; capacity: number; amenities: string[]; image_url: string | null };
export type Package = { id: string; name: string; description: string | null; price_addon: number };
export type Busy = { check_in_date: string; check_out_date: string };

const norm = (id: string, r: FirebaseFirestore.DocumentData): Room => ({
  id,
  name: String(r.name ?? "Room"),
  description: r.description ?? null,
  price: Number(r.price) || 0,
  capacity: Number(r.capacity) || 2,
  amenities: parseAmenities(r.amenities),
  image_url: r.image_url || "/images/room-placeholder.jpg",
});

export async function getRooms(): Promise<Room[]> {
  try {
    const snap = await db().collection("rooms").get();
    return snap.docs.map((d) => norm(d.id, d.data())).sort((a, b) => a.price - b.price);
  } catch (e) {
    console.error("getRooms", e);
    return [];
  }
}

export async function getRoom(id: string): Promise<Room | null> {
  if (!/^[A-Za-z0-9_-]{4,64}$/.test(id)) return null;
  const d = await db().collection("rooms").doc(id).get();
  return d.exists ? norm(d.id, d.data()!) : null;
}

export async function getPackages(): Promise<Package[]> {
  const snap = await db().collection("packages").get();
  return snap.docs
    .map((d) => ({ id: d.id, name: String(d.data().name), description: d.data().description ?? null, price_addon: Number(d.data().price_addon) || 0 }))
    .sort((a, b) => a.price_addon - b.price_addon);
}

// Nights already taken: paid stays and live 30-minute holds. Dates only, no guest details.
export async function getBusy(roomId?: string): Promise<(Busy & { room_id: string })[]> {
  let q: FirebaseFirestore.Query = db().collection("bookings").where("status", "in", ["pending", "confirmed"]);
  if (roomId) q = q.where("room_id", "==", roomId);
  const snap = await q.get();
  const now = Date.now();
  return snap.docs
    .map((d) => d.data())
    .filter((b) => b.status === "confirmed" || new Date(b.hold_expires_at).getTime() > now)
    .map((b) => ({ room_id: b.room_id, check_in_date: b.check_in_date, check_out_date: b.check_out_date }));
}

export function isFree(busy: Busy[], checkIn: string, checkOut: string) {
  return !busy.some((b) => overlaps(checkIn, checkOut, b.check_in_date, b.check_out_date));
}
