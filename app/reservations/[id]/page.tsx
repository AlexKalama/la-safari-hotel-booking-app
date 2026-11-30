import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { getStay } from "@/lib/stays";
import { StatusPill } from "@/components/stays/status";
import { CancelStayButton, PrintButton } from "@/components/stays/stay-bits";
import { formatKES, formatStayDate } from "@/lib/booking";

export const metadata: Metadata = { title: "Your booking · La Safari Hotel" };
export const dynamic = "force-dynamic";

const label = "text-[10px] font-semibold uppercase tracking-[0.38em]";

export default async function StayPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ paid?: string }> }) {
  const { id } = await params;
  const { paid } = await searchParams;
  const s = await getStay(id);
  if (!s) notFound();
  const justPaid = paid === "1" && s.payment_status === "paid";
  const ref = s.id.slice(0, 8).toUpperCase();
  const rows: [string, string][] = [
    ["Check-in", formatStayDate(s.check_in_date)],
    ["Check-out", formatStayDate(s.check_out_date)],
    ["Nights", String(s.nights)],
    ["Guests", `${s.adults} adult${s.adults > 1 ? "s" : ""}${s.children ? ` · ${s.children} child${s.children > 1 ? "ren" : ""}` : ""}`],
    ["Package", s.packages?.name ?? "Room only"],
    ["Booked under", `${s.guest_name}${s.guest_phone ? ` · ${s.guest_phone}` : ""}`],
  ];
  if (s.special_requests) rows.push(["Requests", s.special_requests]);
  if (s.payment_status !== "unpaid") rows.push([s.payment_method === "mpesa" ? "M-Pesa receipt" : "Card payment", s.payment_id ?? "—"]);

  return (
    <div className="paper min-h-[70svh] text-navy-900">
      <div className="mx-auto max-w-5xl px-5 py-14 sm:px-8 md:py-20">
        <Link href="/reservations" className={`${label} text-navy-700/60 hover:text-navy-900 print:hidden`}>
          ← My stays
        </Link>

        {justPaid && (
          <div className="mt-6 flex items-start gap-4 rounded-[24px] bg-navy-900 p-6 text-sand-50">
            <CheckCircle2 className="mt-1 shrink-0 text-emerald-400" />
            <div>
              <p className="font-serif text-3xl">Payment received. You&apos;re going to Mombasa.</p>
              <p className="mt-1 text-sm text-sand-100/70">A confirmation has been sent to {s.guest_email}.</p>
            </div>
          </div>
        )}

        <article className="mt-8 overflow-hidden rounded-[30px] bg-sand-50 shadow-[0_40px_90px_-45px_rgba(10,26,41,0.55)] ring-1 ring-navy-900/5">
          <div className="relative h-56 sm:h-72">
            <Image src={s.rooms?.image_url || "/images/room-placeholder.jpg"} alt={s.rooms?.name ?? "Room"} fill priority sizes="(min-width:1024px) 1000px, 100vw" quality={72} className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-navy-950/85 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-4 p-7 text-sand-50">
              <div>
                <p className={`${label} text-yellow-300`}>Booking {ref}</p>
                <h1 className="mt-2 font-serif text-[clamp(2.4rem,5vw,4rem)] leading-[0.92]">{s.rooms?.name ?? "Your room"}</h1>
              </div>
              <StatusPill stay={s} />
            </div>
          </div>

          <div className="grid gap-10 p-7 sm:p-10 md:grid-cols-[1fr_280px]">
            <dl className="divide-y divide-navy-900/10">
              {rows.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-6 py-3.5 text-[15px]">
                  <dt className="text-navy-700/65">{k}</dt>
                  <dd className="text-right font-medium">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="flex flex-col justify-between gap-6 rounded-[22px] bg-navy-900 p-6 text-sand-50">
              <div>
                <p className={`${label} text-yellow-300`}>{s.payment_status === "paid" ? "Paid" : s.payment_status === "refunded" ? "Refunded" : "To pay"}</p>
                <p className="mt-2 font-serif text-5xl leading-none">{formatKES(s.total_price)}</p>
                {s.paid_at && <p className="mt-3 text-[12px] text-sand-100/60">on {new Date(s.paid_at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Nairobi" })}</p>}
              </div>
              {s.status === "pending" && (
                <Link href={`/reservations/${s.id}/pay`} className="flex items-center justify-between rounded-full bg-yellow-500 py-3 pl-5 pr-2 font-semibold text-navy-950 print:hidden">
                  Pay now
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-navy-950 text-sand-50">
                    <ArrowRight size={16} />
                  </span>
                </Link>
              )}
            </div>
          </div>
        </article>

        <div className="mt-8 flex flex-wrap items-center gap-3 print:hidden">
          {s.payment_status === "paid" && <PrintButton />}
          {(s.status === "pending" || s.status === "confirmed") && <CancelStayButton id={s.id} paid={s.payment_status === "paid"} />}
          <Link href="/rooms" className="ml-auto text-sm font-semibold underline-offset-4 hover:underline">
            Book another stay →
          </Link>
        </div>
      </div>
    </div>
  );
}
