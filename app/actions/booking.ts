"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { after } from "next/server";
import { db } from "@/lib/firebase/admin";
import { getProfile, getUser, requireAdmin } from "@/lib/session";
import { HOLD_MINUTES, addDays, isISODate, nightsBetween, priceFor } from "@/lib/booking";
import { sendBookingEmail } from "@/lib/mailer";
import { toStay } from "@/lib/stays";

type Result = { error: string } | { ok: true };

const nairobiToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Nairobi" }).format(new Date());
const nowIso = () => new Date().toISOString();

async function siteUrl() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

// One document per room per night: the transaction that claims them is what makes double booking impossible.
const nightId = (roomId: string, date: string) => `${roomId}_${date}`;
function nightsOf(checkIn: string, checkOut: string) {
  const out: string[] = [];
  for (let n = checkIn; n < checkOut; n = addDays(n, 1)) out.push(n);
  return out;
}
const lockIsLive = (l: FirebaseFirestore.DocumentData | undefined, now: number) =>
  Boolean(l && (l.status === "confirmed" || (l.status === "pending" && Number(l.expires_at) > now)));

async function releaseNights(bookingId: string) {
  const snap = await db().collection("nights").where("booking_id", "==", bookingId).get();
  const batch = db().batch();
  snap.docs.forEach((d) => batch.delete(d.ref));
  await batch.commit();
}

const mailOn = () => Boolean(process.env.EMAIL_HOST && process.env.EMAIL_USER && process.env.EMAIL_PASSWORD);

async function mailFor(id: string) {
  if (!mailOn()) return null;
  const d = await db().collection("bookings").doc(id).get();
  if (!d.exists) return null;
  const s = toStay(d.id, d.data()!);
  return { ...s, room_name: s.rooms?.name ?? "Room", package_name: s.packages?.name ?? null };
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
  if (typeof roomId !== "string" || !/^[A-Za-z0-9_-]{4,64}$/.test(roomId)) return { error: "That room is no longer available." };

  const store = db();
  const [roomSnap, pkgSnap] = await Promise.all([
    store.collection("rooms").doc(roomId).get(),
    packageId ? store.collection("packages").doc(packageId).get() : Promise.resolve(null),
  ]);
  if (!roomSnap.exists) return { error: "That room is no longer available." };
  const room = roomSnap.data()!;
  if (adults + children > Number(room.capacity)) return { error: `This room sleeps up to ${room.capacity}. Please choose a larger room or fewer guests.` };

  let pkg: FirebaseFirestore.DocumentData | null = null;
  if (packageId) {
    if (!pkgSnap?.exists) return { error: "That package is no longer offered." };
    pkg = pkgSnap.data()!;
  }

  const { total } = priceFor(Number(room.price), Number(pkg?.price_addon ?? 0), nights);
  const ref = store.collection("bookings").doc();
  const expires = Date.now() + HOLD_MINUTES * 60_000;
  const dates = nightsOf(checkIn, checkOut);

  try {
    await store.runTransaction(async (tx) => {
      const locks = await tx.getAll(...dates.map((n) => store.collection("nights").doc(nightId(roomId, n))));
      const now = Date.now();
      if (locks.some((l) => lockIsLive(l.data(), now))) throw new Error("TAKEN");
      dates.forEach((n) =>
        tx.set(store.collection("nights").doc(nightId(roomId, n)), { booking_id: ref.id, room_id: roomId, date: n, status: "pending", expires_at: expires })
      );
      tx.set(ref, {
        user_id: user.uid,
        room_id: roomId,
        room_name: room.name,
        room_image: room.image_url ?? null,
        package_id: packageId || null,
        package_name: pkg?.name ?? null,
        guest_name: guestName,
        guest_email: user.email,
        guest_phone: guestPhone || null,
        check_in_date: checkIn,
        check_out_date: checkOut,
        nights,
        adults,
        children,
        total_price: total,
        special_requests: requests || null,
        status: "pending",
        payment_status: "unpaid",
        payment_method: null,
        payment_id: null,
        paid_at: null,
        hold_expires_at: new Date(expires).toISOString(),
        created_at: nowIso(),
        updated_at: nowIso(),
      });
    });
  } catch (e) {
    if (e instanceof Error && e.message === "TAKEN") return { error: "Someone has just booked some of those nights. Please pick different dates." };
    console.error("createBooking", e);
    return { error: "We couldn't place your reservation. Please try again." };
  }

  // keep the guest's details for next time
  await store.collection("users").doc(user.uid).set({ full_name: guestName, ...(guestPhone ? { phone: guestPhone } : {}) }, { merge: true });

  revalidatePath("/reservations");
  redirect(`/reservations/${ref.id}/pay`);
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

  let paymentId: string;
  if (payment.method === "mpesa") {
    const phone = payment.phone.replace(/[\s-]/g, "");
    if (!/^(?:\+?254|0)(?:7|1)\d{8}$/.test(phone)) return { error: "Enter a valid Safaricom number, for example 0712 345 678." };
    paymentId = `S${code(9)}`; // shaped like an M-Pesa receipt
  } else {
    const num = payment.number.replace(/\s/g, "");
    if (!/^\d{13,19}$/.test(num) || !luhn(num)) return { error: "That card number doesn't look right." };
    const m = payment.expiry.match(/^(\d{2})\s*\/\s*(\d{2})$/);
    if (!m) return { error: "Use MM/YY for the expiry date." };
    const month = Number(m[1]);
    if (month < 1 || month > 12 || new Date(2000 + Number(m[2]), month, 1) <= new Date()) return { error: "That card has expired." };
    if (!/^\d{3,4}$/.test(payment.cvc)) return { error: "Check the 3-digit security code on the back of your card." };
    if (payment.name.trim().length < 2) return { error: "Add the name shown on the card." };
    // test card that always declines, like a real payment sandbox
    if (num === "4000000000000002") return { error: "Your bank declined this card. Try another card or pay with M-Pesa." };
    paymentId = `CARD-${num.slice(-4)}-${code(6)}`;
  }

  const store = db();
  const ref = store.collection("bookings").doc(bookingId);
  try {
    await store.runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      const b = snap.data();
      if (!b || b.user_id !== user.uid) throw new Error("NOT_FOUND");
      if (b.payment_status === "paid") return;
      if (b.status !== "pending") throw new Error("INACTIVE");
      if (new Date(b.hold_expires_at).getTime() < Date.now()) throw new Error("EXPIRED");
      const nights = nightsOf(b.check_in_date, b.check_out_date).map((n) => store.collection("nights").doc(nightId(b.room_id, n)));
      const locks = await tx.getAll(...nights);
      if (locks.some((l) => l.data()?.booking_id !== ref.id)) throw new Error("EXPIRED");
      nights.forEach((r) => tx.update(r, { status: "confirmed", expires_at: null }));
      tx.update(ref, { payment_status: "paid", status: "confirmed", payment_method: payment.method, payment_id: paymentId, paid_at: nowIso(), updated_at: nowIso() });
    });
  } catch (e) {
    const m = e instanceof Error ? e.message : "";
    if (m === "NOT_FOUND") return { error: "We couldn't find that booking." };
    if (m === "INACTIVE") return { error: "This reservation is no longer active. Please make a new one." };
    if (m === "EXPIRED") {
      await ref.update({ status: "cancelled", updated_at: nowIso() }).catch(() => {});
      revalidatePath("/reservations");
      return { error: `Your ${HOLD_MINUTES}-minute hold has expired and the room was released. Please reserve again.` };
    }
    console.error("payBooking", e);
    return { error: "Payment didn't go through. You have not been charged; please try again." };
  }

  const url = await siteUrl();
  after(async () => {
    const mail = await mailFor(bookingId);
    if (mail) await sendBookingEmail("confirmed", mail, url);
  });
  revalidatePath("/reservations");
  revalidatePath(`/reservations/${bookingId}`);
  return { ok: true };
}

// ───────────────────────── Cancel ─────────────────────────
// Guests can drop an unpaid hold any time, or cancel a paid stay (refunded, simulated) up to 48 hours before check-in.
export async function cancelMyBooking(bookingId: string): Promise<Result> {
  const user = await getUser();
  if (!user) return { error: "Please sign in." };
  const ref = db().collection("bookings").doc(bookingId);
  const snap = await ref.get();
  const b = snap.data();
  if (!b || b.user_id !== user.uid) return { error: "We couldn't find that booking." };
  if (b.status === "cancelled" || b.status === "completed") return { error: "This booking can't be cancelled." };
  if (b.payment_status === "paid" && b.check_in_date < addDays(nairobiToday(), 2))
    return { error: "Paid stays can be cancelled online up to 48 hours before check-in. Please contact us." };

  await ref.update({ status: "cancelled", ...(b.payment_status === "paid" ? { payment_status: "refunded" } : {}), updated_at: nowIso() });
  await releaseNights(bookingId);
  if (b.payment_status === "paid") {
    const url = await siteUrl();
    after(async () => {
      const mail = await mailFor(bookingId);
      if (mail) await sendBookingEmail("cancelled", mail, url);
    });
  }
  revalidatePath("/reservations");
  revalidatePath(`/reservations/${bookingId}`);
  return { ok: true };
}

// ───────────────────────── Admin ─────────────────────────
export async function adminSetBookingStatus(bookingId: string, status: "cancelled" | "completed"): Promise<Result> {
  try {
    await requireAdmin();
  } catch {
    return { error: "Only admins can do that." };
  }
  const ref = db().collection("bookings").doc(bookingId);
  const b = (await ref.get()).data();
  if (!b) return { error: "Booking not found." };
  if (status === "completed" && b.status !== "confirmed") return { error: "Only confirmed stays can be completed." };
  await ref.update({ status, ...(status === "cancelled" && b.payment_status === "paid" ? { payment_status: "refunded" } : {}), updated_at: nowIso() });
  if (status === "cancelled") {
    await releaseNights(bookingId);
    if (b.payment_status === "paid") {
      const url = await siteUrl();
      after(async () => {
        const mail = await mailFor(bookingId);
        if (mail) await sendBookingEmail("cancelled", mail, url);
      });
    }
  }
  revalidatePath("/admin/bookings");
  revalidatePath("/admin");
  return { ok: true };
}

export async function adminResendConfirmation(bookingId: string): Promise<Result> {
  try {
    await requireAdmin();
  } catch {
    return { error: "Only admins can do that." };
  }
  const mail = await mailFor(bookingId);
  if (!mail) return { error: "Booking not found." };
  if (mail.payment_status !== "paid") return { error: "Receipts are sent once a booking is paid." };
  const r = await sendBookingEmail("confirmed", mail, await siteUrl());
  return r.sent ? { ok: true } : { error: "Email isn't set up yet (add the EMAIL_* settings)." };
}

export async function whoAmI() {
  return getProfile();
}
