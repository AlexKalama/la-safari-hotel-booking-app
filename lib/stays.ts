import "server-only";
import { db } from "@/lib/firebase/admin";
import { getProfile } from "@/lib/session";

export type Stay = {
  id: string; user_id: string; room_id: string; package_id: string | null; guest_name: string; guest_email: string; guest_phone: string | null;
  check_in_date: string; check_out_date: string; nights: number; adults: number; children: number; total_price: number;
  special_requests: string | null; status: "pending" | "confirmed" | "cancelled" | "completed";
  payment_status: "unpaid" | "paid" | "refunded"; payment_method: "mpesa" | "card" | null; payment_id: string | null;
  paid_at: string | null; hold_expires_at: string; created_at: string; updated_at: string;
  rooms: { name: string; image_url: string | null } | null; packages: { name: string } | null;
};

// Booking documents carry a snapshot of the room and package names, so a stay reads
// correctly even if the room is renamed later.
export function toStay(id: string, b: FirebaseFirestore.DocumentData): Stay {
  return {
    id,
    user_id: b.user_id, room_id: b.room_id, package_id: b.package_id ?? null,
    guest_name: b.guest_name, guest_email: b.guest_email, guest_phone: b.guest_phone ?? null,
    check_in_date: b.check_in_date, check_out_date: b.check_out_date, nights: Number(b.nights),
    adults: Number(b.adults), children: Number(b.children || 0), total_price: Number(b.total_price),
    special_requests: b.special_requests ?? null, status: b.status, payment_status: b.payment_status,
    payment_method: b.payment_method ?? null, payment_id: b.payment_id ?? null, paid_at: b.paid_at ?? null,
    hold_expires_at: b.hold_expires_at, created_at: b.created_at, updated_at: b.updated_at ?? b.created_at,
    rooms: { name: b.room_name ?? "Room", image_url: b.room_image ?? null },
    packages: b.package_name ? { name: b.package_name } : null,
  };
}

// A hold past its 30 minutes counts as cancelled (and is tidied up when touched).
export function effective(s: Stay): Stay {
  if (s.status === "pending" && new Date(s.hold_expires_at).getTime() < Date.now()) return { ...s, status: "cancelled" };
  return s;
}

export async function getMyStays(): Promise<Stay[]> {
  const me = await getProfile();
  if (!me) return [];
  const snap = await db().collection("bookings").where("user_id", "==", me.id).get();
  return snap.docs.map((d) => effective(toStay(d.id, d.data()))).sort((a, b) => a.check_in_date.localeCompare(b.check_in_date));
}

// The booking, if it belongs to the visitor (or the visitor is an admin).
export async function getStay(id: string): Promise<Stay | null> {
  if (!/^[A-Za-z0-9_-]{4,64}$/.test(id)) return null;
  const me = await getProfile();
  if (!me) return null;
  const d = await db().collection("bookings").doc(id).get();
  if (!d.exists) return null;
  const s = effective(toStay(d.id, d.data()!));
  if (s.user_id !== me.id && me.role !== "admin") return null;
  return s;
}
