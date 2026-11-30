import "server-only";
import nodemailer from "nodemailer";
import { formatKES, formatStayDate } from "@/lib/booking";

// Email is optional: with no EMAIL_* settings the booking flow still works and simply skips sending.
// Credentials come only from the environment, never from code.
function transport() {
  const { EMAIL_HOST, EMAIL_PORT, EMAIL_USER, EMAIL_PASSWORD, EMAIL_SECURE } = process.env;
  if (!EMAIL_HOST || !EMAIL_USER || !EMAIL_PASSWORD) return null;
  const port = Number(EMAIL_PORT) || 465;
  return nodemailer.createTransport({
    host: EMAIL_HOST,
    port,
    secure: EMAIL_SECURE ? EMAIL_SECURE === "true" : port === 465,
    auth: { user: EMAIL_USER, pass: EMAIL_PASSWORD },
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 12000,
  });
}

// Guest-typed text goes into HTML emails, so escape it first.
export const esc = (v: unknown) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

type MailBooking = {
  id: string;
  guest_name: string;
  guest_email: string;
  check_in_date: string;
  check_out_date: string;
  nights: number;
  adults: number;
  children: number;
  total_price: number;
  payment_method?: string | null;
  payment_id?: string | null;
  room_name: string;
  package_name?: string | null;
};

const row = (k: string, v: string) =>
  `<tr><td style="padding:8px 0;color:#7a6a58;font-size:13px">${k}</td><td style="padding:8px 0;text-align:right;font-size:14px;color:#13202c"><strong>${v}</strong></td></tr>`;

export async function sendBookingEmail(kind: "confirmed" | "cancelled", b: MailBooking, siteUrl: string) {
  const t = transport();
  if (!t) return { sent: false, reason: "email not configured" };
  const ref = b.id.slice(0, 8).toUpperCase();
  const confirmed = kind === "confirmed";
  const html = `
  <div style="background:#f4ede2;padding:32px 12px;font-family:Helvetica,Arial,sans-serif">
    <div style="max-width:560px;margin:0 auto;background:#fbf8f3;border-radius:18px;overflow:hidden">
      <div style="background:#0a1a29;padding:32px 32px 28px;color:#fbf8f3">
        <div style="font-size:11px;letter-spacing:4px;text-transform:uppercase;color:#d2b08c">La Safari Hotel · Mombasa</div>
        <div style="font-family:Georgia,serif;font-size:34px;line-height:1.1;margin-top:14px">${confirmed ? "Your stay is confirmed." : "Your booking was cancelled."}</div>
      </div>
      <div style="padding:28px 32px">
        <p style="font-size:15px;color:#13202c;line-height:1.6">Karibu, ${esc(b.guest_name)}. ${
          confirmed ? "Thank you, your payment was received and your room is ready for you." : "This booking has been cancelled. If this was unexpected, just reply to this email."
        }</p>
        <table style="width:100%;border-collapse:collapse;margin-top:12px;border-top:1px solid #e6ddd0">
          ${row("Booking reference", ref)}
          ${row("Room", esc(b.room_name))}
          ${b.package_name ? row("Package", esc(b.package_name)) : ""}
          ${row("Check-in", formatStayDate(b.check_in_date))}
          ${row("Check-out", formatStayDate(b.check_out_date))}
          ${row("Guests", `${b.adults} adult${b.adults > 1 ? "s" : ""}${b.children ? `, ${b.children} child${b.children > 1 ? "ren" : ""}` : ""}`)}
          ${row("Nights", String(b.nights))}
          ${confirmed && b.payment_id ? row(b.payment_method === "mpesa" ? "M-Pesa receipt" : "Card payment", b.payment_id) : ""}
          ${row(confirmed ? "Total paid" : "Total", formatKES(b.total_price))}
        </table>
        <a href="${siteUrl}/reservations/${b.id}" style="display:inline-block;margin-top:24px;background:#0f2539;color:#fbf8f3;text-decoration:none;padding:13px 22px;border-radius:999px;font-size:14px;font-weight:bold">View your booking</a>
        <p style="margin-top:28px;font-size:12px;color:#7a6a58">Questions about your stay? Just reply to this email.</p>
      </div>
    </div>
  </div>`;
  try {
    await t.sendMail({
      from: process.env.EMAIL_FROM || `La Safari Hotel <${process.env.EMAIL_USER}>`,
      to: b.guest_email,
      subject: confirmed ? `Booking confirmed · ${ref} · La Safari Hotel` : `Booking cancelled · ${ref} · La Safari Hotel`,
      html,
    });
    return { sent: true };
  } catch (e) {
    console.error("Email failed", e);
    return { sent: false, reason: "send failed" };
  }
}

export type ContactMessage = { name: string; email: string; phone: string; topic: string; message: string };

// A guest's message from the contact page, sent to the hotel inbox with Reply-To set to the guest.
export async function sendContactEmail(m: ContactMessage) {
  const t = transport();
  if (!t) return { sent: false, reason: "email not configured" };
  const html = `
  <div style="background:#f4ede2;padding:32px 12px;font-family:Helvetica,Arial,sans-serif">
    <div style="max-width:560px;margin:0 auto;background:#fbf8f3;border-radius:18px;overflow:hidden">
      <div style="background:#0a1a29;padding:28px 32px;color:#fbf8f3">
        <div style="font-size:11px;letter-spacing:4px;text-transform:uppercase;color:#d2b08c">Website message · ${esc(m.topic)}</div>
        <div style="font-family:Georgia,serif;font-size:30px;line-height:1.1;margin-top:12px">From ${esc(m.name)}</div>
      </div>
      <div style="padding:28px 32px;color:#13202c">
        <table style="width:100%;border-collapse:collapse;border-top:1px solid #e6ddd0">
          ${row("Email", esc(m.email))}
          ${row("Phone", esc(m.phone || "Not given"))}
        </table>
        <p style="margin-top:20px;font-size:15px;line-height:1.65;white-space:pre-wrap">${esc(m.message)}</p>
        <p style="margin-top:24px;font-size:12px;color:#7a6a58">Reply to this email to answer the guest directly.</p>
      </div>
    </div>
  </div>`;
  try {
    await t.sendMail({
      from: process.env.EMAIL_FROM || `La Safari Hotel <${process.env.EMAIL_USER}>`,
      to: process.env.CONTACT_INBOX || process.env.EMAIL_USER,
      replyTo: m.email,
      subject: `${m.topic} · ${m.name} · La Safari website`,
      html,
    });
    return { sent: true };
  } catch (e) {
    console.error("Contact email failed", e);
    return { sent: false, reason: "send failed" };
  }
}
