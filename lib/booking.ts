// Shared, dependency-free helpers for dates and money (safe on server and client).
// Dates travel as plain "YYYY-MM-DD" strings everywhere, so time zones can never shift a stay.

export const HOLD_MINUTES = 30;

export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function fromISODate(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function isISODate(s: unknown): s is string {
  return typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(fromISODate(s).getTime());
}

export function nightsBetween(checkIn: string, checkOut: string): number {
  const ms = fromISODate(checkOut).getTime() - fromISODate(checkIn).getTime();
  return Math.round(ms / 86_400_000);
}

export function addDays(s: string, n: number): string {
  const d = fromISODate(s);
  d.setDate(d.getDate() + n);
  return toISODate(d);
}

export function formatKES(n: number | string | null | undefined): string {
  const v = Number(n ?? 0);
  return `KES ${v.toLocaleString("en-KE", { maximumFractionDigits: 0 })}`;
}

export function formatStayDate(s: string, opts: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short", year: "numeric" }) {
  return fromISODate(s).toLocaleDateString("en-GB", opts);
}

export function priceFor(roomPrice: number, packageAddon: number, nights: number) {
  const perNight = Number(roomPrice) + Number(packageAddon || 0);
  return { perNight, total: perNight * nights };
}

// Do [aIn, aOut) and [bIn, bOut) share a night? Check-out day is free for the next guest.
export function overlaps(aIn: string, aOut: string, bIn: string, bOut: string) {
  return aIn < bOut && bIn < aOut;
}

export function parseAmenities(a: unknown): string[] {
  if (Array.isArray(a)) return a.map(String);
  if (typeof a === "string") {
    try {
      const v = JSON.parse(a);
      return Array.isArray(v) ? v.map(String) : [];
    } catch {
      return a.split(",").map((s) => s.trim()).filter(Boolean);
    }
  }
  return [];
}

export type BookingStatus = "pending" | "confirmed" | "cancelled" | "completed";
export type PaymentStatus = "unpaid" | "paid" | "refunded";
