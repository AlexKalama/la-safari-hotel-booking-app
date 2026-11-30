"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { getUser, requireAdmin } from "@/lib/supabase/server";
import { HOLD_MINUTES, addDays, isISODate, nightsBetween, priceFor } from "@/lib/booking";
import { sendBookingEmail } from "@/lib/mailer";

type Result = { error: string } | { ok: true };

const nairobiToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Nairobi" }).format(new Date());

async function siteUrl() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

async function bookingForEmail(id: string) {
  const { data } = await supabaseAdmin
    .from("bookings")
    .select("*, rooms(name), packages(name)")
    .eq("id", id)
    .single();
  if (!data) return null;
  return { ...data, room_name: data.rooms?.name ?? "Room", package_name: data.packages?.name ?? null };
}

// ───────────────────────── Reserve ─────────────────────────
export async function createBooking(input: {
  roomId: string;
  packageId?: string | null;
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  guestName: string;
  guestPhone?: string;
  specialRequests?: string;
}): Promise<Result> {
  const user = await getUser();
  if (!user) return { error: "Please sign in to reserve." };

  const { roomId, packageId, checkIn, checkOut } = input;
  const adults = Math.floor(Number(input.adults));
  const children = Math.max(0, Math.floor(Number(input.children) || 0));
  const guestName = String(input.guestName || "").trim().slice(0, 120);
  const guestPhone = String(input.guestPhone || "").trim().slice(0, 30);
  const requests = String(input.specialRequests || "").trim().slice(0, 1000);

  if (!isISODate(checkIn) || !isISODate(checkOut)) return { error: "Please choose your check-in and check-out dates." };
  if (checkIn < nairobiToday()) return { error: "Check-in can't be in the past." };
  const nights = nightsBetween(checkIn, checkOut);
  if (nights < 1) return { error: "Check-out must be at least one night after check-in." };
  if (nights > 30) return { error: "For stays longer than 30 nights, please contact us directly." };
  if (checkIn > addDays(nairobiToday(), 540)) return { error: "We take bookings up to 18 months ahead." };
  if (!Number.isFinite(adults) || adults < 1) return { error: "At least one adult is needed." };
  if (guestName.length < 2) return { error: "Please add the name the booking is under." };

  const { data: room } = await supabaseAdmin.from("rooms").select("id, price, capacity").eq("id", roomId).maybeSingle();
  if (!room) return { error: "That room is no longer available." };
  if (adults + children > room.capacity) return { error: `This room sleeps up to ${room.capacity}. Please choose a larger room or fewer guests.` };

  let addon = 0;
  if (packageId) {
    const { data: pkg } = await supabaseAdmin.from("packages").select("id, price_addon").eq("id", packageId).maybeSingle();
    if (!pkg) return { error: "That package is no longer offered." };
    addon = Number(pkg.price_addon);
  }

  // free up any abandoned holds before checking these dates
  await supabaseAdmin.rpc("release_expired_holds");

  const { total } = priceFor(Number(room.price), addon, nights);
  const { data: booking, error } = await supabaseAdmin
    .from("bookings")
    .insert({
      user_id: user.id,
      room_id: room.id,
      package_id: packageId || null,
      guest_name: guestName,
      guest_email: user.email,
      guest_phone: guestPhone || null,
      check_in_date: checkIn,
      check_out_date: checkOut,
      adults,
      children,
      total_price: total,
      special_requests: requests || null,
      hold_expires_at: new Date(Date.now() + HOLD_MINUTES * 60_000).toISOString(),
    })
    .select("id")
    .single();

  if (error) {
    if (error.code === "23P01") return { error: "Someone has just booked some of those nights. Please pick different dates." };
    console.error("createBooking", error);
    return { error: "We couldn't place your reservation. Please try again." };
  }

  // keep the guest's profile details current for next time
  await supabaseAdmin.from("users").update({ full_name: guestName, ...(guestPhone ? { phone: guestPhone } : {}) }).eq("id", user.id);

  revalidatePath("/reservations");
  redirect(`/reservations/${booking.id}/pay`);
}

// ───────────────────────── Pay (simulated) ─────────────────────────
function luhn(num: string) {
  let sum = 0;
  let dbl = false;
  for (let i = num.length - 1; i >= 0; i--) {
    let d = Number(num[i]);
    if (dbl) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    dbl = !dbl;
  }
  return sum % 10 === 0;
}

const code = (n: number) => Array.from({ length: n }, () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(Math.random() * 32)]).join("");

export async function payBooking(
  bookingId: string,
  payment: { method: "mpesa"; phone: string } | { method: "card"; number: string; expiry: string; cvc: string; name: string }
): Promise<Result> {
  const user = await getUser();
  if (!user) return { error: "Please sign in again to finish paying." };

  const { data: b } = await supabaseAdmin.from("bookings").select("*").eq("id", bookingId).eq("user_id", user.id).maybeSingle();
  if (!b) return { error: "We couldn't find that booking." };
  if (b.payment_status === "paid") return { ok: true };
  if (b.status !== "pending") return { error: "This reservation is no longer active. Please make a new one." };
  if (new Date(b.hold_expires_at).getTime() < Date.now()) {
    await supabaseAdmin.from("bookings").update({ status: "cancelled" }).eq("id", b.id).eq("status", "pending");
    revalidatePath("/reservations");
    return { error: `Your ${HOLD_MINUTES}-minute hold has expired and the room was released. Please reserve again.` };
  }

  let paymentId: string;
  if (payment.method === "mpesa") {
    const phone = payment.phone.replace(/[\s-]/g, "");
    if (!/^(?:\+?254|0)(?:7|1)\d{8}$/.test(phone)) return { error: "Enter a valid Safaricom number, for example 0712 345 678." };
    paymentId = `S${code(9)}`; // looks like an M-Pesa receipt
  } else {
    const num = payment.number.replace(/\s/g, "");
    if (!/^\d{13,19}$/.test(num) || !luhn(num)) return { error: "That card number doesn't look right." };
    const m = payment.expiry.match(/^(\d{2})\s*\/\s*(\d{2})$/);
    if (!m) return { error: "Use MM/YY for the expiry date." };
    const exp = new Date(2000 + Number(m[2]), Number(m[1]), 1);
    if (Number(m[1]) < 1 || Number(m[1]) > 12 || exp <= new Date()) return { error: "That card has expired." };
    if (!/^\d{3,4}$/.test(payment.cvc)) return { error: "Check the 3-digit security code on the back of your card." };
    if (payment.name.trim().length < 2) return { error: "Add the name shown on the card." };
    // test card that always declines, like a real payment provider's sandbox
    if (num === "4000000000000002") return { error: "Your bank declined this card. Try another card or pay with M-Pesa." };
    paymentId = `CARD-${num.slice(-4)}-${code(6)}`;
  }

  const { data: paid, error } = await supabaseAdmin
    .from("bookings")
    .update({ payment_status: "paid", status: "confirmed", payment_method: payment.method, payment_id: paymentId, paid_at: new Date().toISOString() })
    .eq("id", b.id)
    .eq("status", "pending")
    .select("id")
    .maybeSingle();
  if (error || !paid) return { error: "Payment didn't go through. You have not been charged; please try again." };

  const mail = await bookingForEmail(b.id);
  if (mail) await sendBookingEmail("confirmed", mail, await siteUrl());

  revalidatePath("/reservations");
  revalidatePath(`/reservations/${b.id}`);
  return { ok: true };
}

// ───────────────────────── Cancel ─────────────────────────
// Guests can drop an unpaid hold any time, or cancel a paid stay (refunded, simulated) up to 48 hours before check-in.
export async function cancelMyBooking(bookingId: string): Promise<Result> {
  const user = await getUser();
  if (!user) return { error: "Please sign in." };
  const { data: b } = await supabaseAdmin.from("bookings").select("*").eq("id", bookingId).eq("user_id", user.id).maybeSingle();
  if (!b) return { error: "We couldn't find that booking." };
  if (b.status === "cancelled" || b.status === "completed") return { error: "This booking can't be cancelled." };
  if (b.payment_status === "paid" && b.check_in_date < addDays(nairobiToday(), 2))
    return { error: "Paid stays can be cancelled online up to 48 hours before check-in. Please contact us." };

  await supabaseAdmin
    .from("bookings")
    .update({ status: "cancelled", ...(b.payment_status === "paid" ? { payment_status: "refunded" } : {}) })
    .eq("id", b.id);
  if (b.payment_status === "paid") {
    const mail = await bookingForEmail(b.id);
    if (mail) await sendBookingEmail("cancelled", mail, await siteUrl());
  }
  revalidatePath("/reservations");
  revalidatePath(`/reservations/${b.id}`);
  return { ok: true };
}

// ───────────────────────── Admin ─────────────────────────
export async function adminSetBookingStatus(bookingId: string, status: "cancelled" | "completed" | "confirmed"): Promise<Result> {
  try {
    await requireAdmin();
  } catch {
    return { error: "Only admins can do that." };
  }
  const { data: b } = await supabaseAdmin.from("bookings").select("status, payment_status").eq("id", bookingId).maybeSingle();
  if (!b) return { error: "Booking not found." };
  const patch: Record<string, string> = { status };
  if (status === "cancelled" && b.payment_status === "paid") patch.payment_status = "refunded";
  const { error } = await supabaseAdmin.from("bookings").update(patch).eq("id", bookingId);
  if (error) {
    if (error.code === "23P01") return { error: "Those nights are now taken by another booking." };
    return { error: error.message };
  }
  if (status === "cancelled") {
    const mail = await bookingForEmail(bookingId);
    if (mail) await sendBookingEmail("cancelled", mail, await siteUrl());
  }
  revalidatePath("/admin/bookings");
  revalidatePath("/admin");
  return { ok: true };
}

export async function adminResendConfirmation(bookingId: string): Promise<Result & { sent?: boolean }> {
  try {
    await requireAdmin();
  } catch {
    return { error: "Only admins can do that." };
  }
  const mail = await bookingForEmail(bookingId);
  if (!mail) return { error: "Booking not found." };
  if (mail.payment_status !== "paid") return { error: "Receipts are sent once a booking is paid." };
  const r = await sendBookingEmail("confirmed", mail, await siteUrl());
  return r.sent ? { ok: true, sent: true } : { error: "Email isn't set up yet (add the EMAIL_* settings)." };
}

// ───────────────────────── Account ─────────────────────────
export async function signOutAction() {
  const { createSupabaseServer } = await import("@/lib/supabase/server");
  const supabase = await createSupabaseServer();
  await supabase.auth.signOut();
  redirect("/");
}
