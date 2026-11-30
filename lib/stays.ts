import "server-only";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { getProfile } from "@/lib/supabase/server";

export type Stay = {
  id: string; user_id: string; room_id: string; guest_name: string; guest_email: string; guest_phone: string | null;
  check_in_date: string; check_out_date: string; nights: number; adults: number; children: number; total_price: number;
  special_requests: string | null; status: "pending" | "confirmed" | "cancelled" | "completed";
  payment_status: "unpaid" | "paid" | "refunded"; payment_method: "mpesa" | "card" | null; payment_id: string | null;
  paid_at: string | null; hold_expires_at: string; created_at: string;
  rooms: { name: string; image_url: string | null } | null; packages: { name: string } | null;
};

const SELECT = "*, rooms(name, image_url), packages(name)";

// Holds past their time are released before anyone looks at a booking.
async function tidy() {
  await supabaseAdmin.rpc("release_expired_holds");
}

export async function getMyStays(): Promise<Stay[]> {
  const me = await getProfile();
  if (!me) return [];
  await tidy();
  const { data } = await supabaseAdmin.from("bookings").select(SELECT).eq("user_id", me.id).order("check_in_date", { ascending: true });
  return (data ?? []) as Stay[];
}

// The booking, if it belongs to the visitor (or the visitor is an admin).
export async function getStay(id: string): Promise<Stay | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const me = await getProfile();
  if (!me) return null;
  await tidy();
  const { data } = await supabaseAdmin.from("bookings").select(SELECT).eq("id", id).maybeSingle();
  if (!data || (data.user_id !== me.id && me.role !== "admin")) return null;
  return data as Stay;
}
