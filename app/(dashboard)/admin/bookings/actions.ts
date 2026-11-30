"use server";

import { db } from "@/lib/firebase/admin";
import { requireAdmin } from "@/lib/session";
import { effective, toStay } from "@/lib/stays";

// Define Booking type
export interface Booking {
  id: string;
  guest_name: string;
  guest_email: string;
  room_id: string;
  package_id?: string;
  check_in_date: string;
  check_out_date: string;
  total_price: number;
  status: string;
  payment_status: string;
  created_at: string;
  updated_at: string;
  rooms: {
    name: string;
  };
  packages?: {
    name: string;
  };
}

export async function getBookings(): Promise<Booking[]> {
  await requireAdmin();
  const snap = await db().collection("bookings").orderBy("created_at", "desc").limit(500).get();
  return snap.docs.map((d) => {
    const s = effective(toStay(d.id, d.data()));
    return { ...s, rooms: { name: s.rooms?.name ?? "Room" }, packages: s.packages ?? undefined } as unknown as Booking;
  });
}
